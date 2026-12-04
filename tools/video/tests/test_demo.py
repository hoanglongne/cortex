"""Feature video from a recorded flow (lexvid/demo.py)."""

import json
import tempfile
import unittest
from pathlib import Path

from lexvid import audio, demo, studio
from tests.test_e2e import duration, size


def fake_flow(d: Path, seconds: float = 3.0) -> Path:
    audio.ffmpeg('-f', 'lavfi', '-i', f'testsrc2=s=390x844:r=30:d={seconds}', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', str(d / 'thu.mp4'))
    p = d / 'thu.flow.json'
    p.write_text(json.dumps({'format': 'lexica-flow/1', 'title': 'Thử', 'video': 'thu.mp4', 'duration': seconds, 'width': 390, 'height': 844,
                             'steps': [{'at': 0.2, 'label': 'Bấm đây', 'x': 0.5, 'y': 0.7, 'zoom': 1.5}, {'at': 1.5, 'label': 'Rồi đây'}, {'at': 9, 'label': 'quá giờ'}]}), encoding='utf-8')
    return p


class Spec(unittest.TestCase):
    def test_shape(self):
        with tempfile.TemporaryDirectory() as d:
            f = demo.load(fake_flow(Path(d)))
        sp = demo.make_spec(f, sub='nhỏ', outro='Hết')
        self.assertEqual([s['type'] for s in sp['scenes']], ['title', 'phone', 'outro'])
        self.assertEqual(len(sp['scenes'][1]['steps']), 2)  # the step after the end is dropped
        self.assertAlmostEqual(sp['duration'], demo.INTRO + 3 + demo.OUTRO)

    def test_wrong_file(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'x.json'
            p.write_text('{"format": "lexica-video/2"}', encoding='utf-8')
            with self.assertRaises(ValueError):
                demo.load(p)


@unittest.skipIf(studio.problems(), 'chưa cài phần dựng hình (studio)')
class Render(unittest.TestCase):
    def test_render(self):
        with tempfile.TemporaryDirectory() as d:
            r = demo.build(fake_flow(Path(d)), Path(d) / 'out', size='16:9')
            self.assertEqual(size(r.mp4), (1920, 1080))
            self.assertAlmostEqual(duration(r.mp4), r.seconds, delta=0.3)


if __name__ == '__main__':
    unittest.main()
