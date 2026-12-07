"""The whole queue path with the real build: job.py reads a job and its package from a stand-in Supabase,
builds the video (Kokoro, Remotion, ffmpeg) and writes the files back. Skipped when the model or the
studio is missing (python tools/video/lexvid.py setup; cd tools/video/studio && npm ci)."""

import json
import unittest

import job
from lexvid import models, studio
from tests.test_job import FakeSupabase

# English only, so no recording is needed
PKG = json.dumps(
    {
        'format': 'lexica-video/1',
        'title': 'Dry run',
        'scenes': [
            {'start': 0, 'end': 4, 'say': '{Running late, be there in 15.}', 'parts': [{'lang': 'en', 'text': 'Running late, be there in 15.'}], 'onScreen': 'Running late', 'screen': ['Running late'], 'shot': '', 'kind': 'card'},
            {'start': 4, 'end': 8, 'say': '{Sounds good.}', 'parts': [{'lang': 'en', 'text': 'Sounds good.'}], 'onScreen': 'Sounds good', 'screen': ['Sounds good'], 'shot': '', 'kind': 'card', 'transition': 'lat'},
            {'start': 8, 'end': 12, 'say': '{See you there.}', 'parts': [{'lang': 'en', 'text': 'See you there.'}], 'onScreen': 'canh.mp4 / Hẹn gặp', 'screen': ['canh.mp4', 'Hẹn gặp'], 'shot': '', 'kind': 'clip'},
        ],
        'options': {'quality': 'nhe', 'transition': 'tu-dong'},
    }
).encode()


@unittest.skipIf(models.missing() or studio.problems(), 'model giọng Anh hoặc phần dựng hình chưa cài')
class JobEndToEnd(unittest.TestCase):
    def test_a_job_is_built_and_written_back(self):
        import subprocess
        import tempfile
        from pathlib import Path

        with tempfile.TemporaryDirectory() as d:
            film = Path(d) / 'canh.mp4'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=160x90:rate=15:duration=2', '-pix_fmt', 'yuv420p', str(film)], check=True)
            db = FakeSupabase({'id': 'e2e', 'status': 'cho', 'size': '9:16', 'recording': None}, {'e2e/input.video.json': PKG, 'e2e/clip-canh.mp4': film.read_bytes()})
            self._run(db)

    def _run(self, db):
        self.assertTrue(job.run(db, 'e2e'), db.row.get('error'))
        self.assertEqual(db.row['status'], 'xong')
        self.assertEqual(sorted(db.row['outputs']), ['cover', 'mp4', 'srt'])
        for path in db.row['outputs'].values():
            self.assertGreater(len(db.files[path]), 100, path)
        self.assertGreater(db.row['seconds'], 4)
