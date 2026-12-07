import unittest

import numpy as np

from tests.util import recording
from lexvid import audio, cam, subs


class Split(unittest.TestCase):
    def test_finds_the_pieces_by_the_longest_pauses(self):
        # 3 pieces; the middle one has a pause inside (0.3s) that must not split it
        a = recording([[1.2], [0.8, 1.0], [1.5]])
        pieces, cuts, warnings = audio.split(a, 3)
        self.assertEqual(len(pieces), 3)
        self.assertEqual(warnings, [])
        lens = [len(p) / audio.SR for p in pieces]
        self.assertAlmostEqual(lens[0], 1.2, delta=0.25)
        self.assertAlmostEqual(lens[1], 2.1, delta=0.3)
        self.assertAlmostEqual(lens[2], 1.5, delta=0.25)

    def test_too_few_pauses_is_a_clear_error(self):
        a = recording([[1.0], [1.0]])
        with self.assertRaises(audio.SplitError) as e:
            audio.split(a, 4)
        self.assertIn('Thu được 2 đoạn, kịch bản cần 4', str(e.exception))

    def test_warns_when_a_break_is_no_longer_than_a_pause_in_a_sentence(self):
        a = recording([[1.0], [1.0, 1.0]], gap=0.45, inner=0.4)
        _, _, warnings = audio.split(a, 2)
        self.assertEqual(len(warnings), 1)

    def test_manual_cuts(self):
        a = recording([[1.0], [1.0], [1.0]])
        pieces, cuts, _ = audio.split(a, 3, [1.9, 3.9])
        self.assertEqual((len(pieces), cuts), (3, [1.9, 3.9]))
        with self.assertRaises(audio.SplitError):
            audio.split(a, 3, [1.9])

    def test_tighten_shortens_long_pauses_only(self):
        a = recording([[1.0, 1.0]], inner=1.2)
        b = audio.tighten(a)
        self.assertAlmostEqual((len(a) - len(b)) / audio.SR, 0.9, delta=0.1)
        c = recording([[1.0, 1.0]], inner=0.4)
        self.assertEqual(len(audio.tighten(c)), len(c))

    def test_normalize_levels(self):
        quiet = (np.random.default_rng(1).standard_normal(24000) * 0.01).astype('float32')
        loud = quiet * 30
        rms = lambda x: np.sqrt(np.mean(x**2))
        self.assertAlmostEqual(rms(audio.normalize(quiet)), rms(audio.normalize(loud)), delta=0.01)


class Timeline(unittest.TestCase):
    def test_reads_auto_editor_v3_and_maps_times(self):
        v3 = {'timebase': '30/1', 'v': [[{'start': 0, 'dur': 51, 'offset': 0}, {'start': 51, 'dur': 57, 'offset': 75}]]}
        clips = cam.read_timeline(v3)
        self.assertEqual([(c.out, c.src, round(c.dur, 3)) for c in clips], [(0.0, 0.0, 1.7), (1.7, 2.5, 1.9)])
        self.assertAlmostEqual(cam.map_time(1.0, clips), 1.0)
        self.assertAlmostEqual(cam.map_time(2.0, clips), 1.7)  # cut out → next kept clip
        self.assertAlmostEqual(cam.map_time(3.0, clips), 2.2)
        self.assertAlmostEqual(cam.map_time(9.0, clips), 3.6)


class Subtitles(unittest.TestCase):
    def test_chunk_matches_the_dashboard(self):
        self.assertEqual(subs.chunk('one two three four', 9), ['one two', 'three', 'four'])
        self.assertEqual(subs.chunk('Kẹt xe mà nhắn sếp cả đoạn là hơi thừa nha.'), ['Kẹt xe mà nhắn sếp cả đoạn', 'là hơi thừa nha.'])
        self.assertEqual(subs.chunk('Người ta nhắn gọn vầy thôi: Running late, be there in 15.'), ['Người ta nhắn gọn vầy thôi:', 'Running late, be there in 15.'])

    def test_srt(self):
        out = subs.srt(subs.spread(0, 2, 'a b'))
        self.assertEqual(out, '1\n00:00:00,000 --> 00:00:02,000\na b\n')
        self.assertEqual(subs.stamp(3661.5), '01:01:01,500')


if __name__ == '__main__':
    unittest.main()


class Music(unittest.TestCase):
    def test_music_is_mixed_under_the_voice_and_ducks_while_speaking(self):
        import subprocess
        import tempfile
        from pathlib import Path

        from lexvid import studio

        def volume(path, start, dur):
            r = subprocess.run(['ffmpeg', '-v', 'info', '-ss', str(start), '-t', str(dur), '-i', str(path), '-vn', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
            return float(r.stderr.split('mean_volume:')[1].split('dB')[0])

        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            # 4 s: a tone ("voice") in the first 2 s, silence after
            audio.ffmpeg('-f', 'lavfi', '-i', 'color=c=white:s=64x64:d=4', '-f', 'lavfi', '-i', 'sine=f=440:d=2', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono:d=2',
                         '-filter_complex', '[1:a][2:a]concat=n=2:v=0:a=1[a]', '-map', '0:v', '-map', '[a]', '-t', '4', '-pix_fmt', 'yuv420p', str(d / 'raw.mp4'))  # fmt: skip
            audio.ffmpeg('-f', 'lavfi', '-i', 'sine=f=220:d=1', str(d / 'music.wav'))  # shorter than the video: it must loop
            studio._finish(d / 'raw.mp4', d / 'out.mp4', d / 'music.wav', 'to')
            r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type:format=duration', '-of', 'csv=p=0', str(d / 'out.mp4')], capture_output=True, text=True).stdout
            self.assertIn('video', r)
            self.assertIn('audio', r)
            self.assertAlmostEqual(float(r.split()[-1]), 4.0, delta=0.3)
            # Music keeps playing after the voice stops (so it looped), and is audible there
            self.assertGreater(volume(d / 'out.mp4', 2.6, 1.2), -60)

    def test_levels(self):
        self.assertIn('volume=0.08', audio.music_filter('nho'))
        self.assertIn('volume=0.24', audio.music_filter('to'))
        self.assertIn('volume=0.14', audio.music_filter('zzz'))
