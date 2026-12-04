"""Whole runs on a fake recording. Skipped when the model files or auto-editor are missing
(python tools/video/lexvid.py setup; pip install auto-editor)."""

import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

from tests.util import ROOT, recording
from lexvid import audio, models, script, studio

FIX = json.loads((ROOT / 'fixtures' / 'scripts.json').read_text(encoding='utf-8'))['cases'][0]['script']


def duration(p: Path) -> float:
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)], capture_output=True, text=True, check=True)
    return float(out.stdout)


def size(p: Path) -> tuple[int, int]:
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(p)], capture_output=True, text=True, check=True)
    w, h = out.stdout.strip().split(',')[:2]
    return int(w), int(h)


@unittest.skipIf(models.missing(), 'model giọng Anh chưa tải')
class Faceless(unittest.TestCase):
    def test_recording_plus_english(self):
        from lexvid import faceless, voices

        v = script.Video('Running late (video ngắn)', 'running-late', script.parse_script(FIX))
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            rec = d / 'giong.wav'
            audio.save(recording([[1.2], [0.8], [1.0]]), rec)  # 3 Vietnamese pieces
            r = faceless.build(v, rec, d / 'out', voices.English())
            self.assertEqual(len(r.cuts), 2)
            self.assertEqual(size(r.mp4), (1080, 1920))
            self.assertAlmostEqual(duration(r.mp4), r.seconds, delta=0.3)
            srt = r.srt.read_text(encoding='utf-8')
            self.assertIn('Running late, be there in 15.', srt)
            self.assertLess(srt.index('Kẹt xe'), srt.index("I'm so sorry"))

    def test_slides_read_by_kokoro(self):
        from lexvid import faceless, voices

        v = script.load(ROOT / 'samples' / 'push-back.md')
        with tempfile.TemporaryDirectory() as d:
            r = faceless.build(v, None, Path(d) / 'out', voices.English())
            self.assertEqual(size(r.mp4), (1920, 1080))
            self.assertAlmostEqual(duration(r.mp4), r.seconds, delta=0.3)
            cover = studio.cover_path(r.mp4)
            self.assertTrue(cover.exists(), 'ảnh bìa')
            self.assertEqual(size(cover), (1920, 1080))
            self.assertIn('Push back, delay.', r.srt.read_text(encoding='utf-8'))

    def test_wrong_number_of_pieces_is_an_error(self):
        from lexvid import faceless, voices

        v = script.Video('x', 'x', script.parse_script(FIX))
        with tempfile.TemporaryDirectory() as d:
            rec = Path(d) / 'giong.wav'
            audio.save(recording([[1.2]]), rec)
            with self.assertRaises(audio.SplitError):
                faceless.build(v, rec, Path(d) / 'out', voices.English())


@unittest.skipIf(not shutil.which('auto-editor'), 'chưa có auto-editor')
class Cam(unittest.TestCase):
    def test_filmed_clip(self):
        from lexvid import cam

        v = script.Video('x', 'clip', script.parse_script(FIX))
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            wav = d / 'a.wav'
            # Two scenes; a 1.5s pause inside the first that auto-editor should cut
            a = recording([[1.0, 1.0, 0.8], [1.5]], gap=1.2, inner=0.3)
            a = audio.np.concatenate([a[: int(1.6 * audio.SR)], audio.silence(1.5), a[int(1.6 * audio.SR) :]])
            audio.save(a, wav)
            dur = len(a) / audio.SR
            clip = d / 'clip.mp4'
            audio.ffmpeg('-f', 'lavfi', '-i', f'testsrc2=s=640x360:r=30:d={dur:.2f}', '-i', str(wav), '-shortest', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', str(clip))
            r = cam.build(v, clip, d / 'out')
            self.assertEqual(size(r.mp4), (1080, 1920))
            self.assertLess(duration(r.mp4), dur - 1.0)  # pauses were cut
            self.assertTrue(r.kdenlive and r.kdenlive.exists())
            self.assertEqual(len(r.cuts), 1)
            self.assertIn('Running late', r.srt.read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
