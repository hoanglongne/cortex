"""job.py: the dashboard's build queue, with a stand-in for Supabase and for the build."""

import json
import unittest
import urllib.parse
from pathlib import Path
from types import SimpleNamespace

import job


class FakeSupabase(job.Supabase):
    def __init__(self, row: dict, files: dict[str, bytes]):
        super().__init__('https://x.supabase.co', 'service')
        self.row, self.files, self.patches = row, files, []

    def _req(self, method, path, body=None, headers=None):
        p = urllib.parse.unquote(path)
        if p.startswith('/rest/v1/dash_video_jobs?status=in.'):
            return json.dumps(getattr(self, 'old', [])).encode()
        if method == 'DELETE' and p.startswith('/rest/'):
            self.deleted = getattr(self, 'deleted', []) + [p.split('id=eq.')[1]]
            return b''
        if p.startswith('/rest/v1/dash_video_jobs'):
            if method == 'GET':
                return json.dumps([self.row] if f'id=eq.{self.row["id"]}' in p else []).encode()
            patch = json.loads(body)
            self.patches.append(patch)
            self.row.update(patch)
            return b''
        if p.startswith(f'/storage/v1/object/list/{job.BUCKET}'):
            prefix = json.loads(body)['prefix']
            return json.dumps([{'name': n[len(prefix) + 1 :], 'id': 'f'} for n in self.files if n.startswith(prefix + '/') and '/' not in n[len(prefix) + 1 :]]).encode()
        if method == 'DELETE' and p.startswith('/storage/'):
            for n in json.loads(body)['prefixes']:
                self.files.pop(n, None)
            return b'[]'
        name = p.split(f'/storage/v1/object/{job.BUCKET}/', 1)[1]
        if method == 'GET':
            if name not in self.files:
                raise RuntimeError(f'Supabase GET {name}: 404')
            return self.files[name]
        self.files[name] = body
        return b'{}'


def fake_build(package, recording, out, size):
    assert json.loads(Path(package).read_text())['format'] == 'lexica-video/1'
    out.mkdir(parents=True)
    for ext in ('mp4', 'srt', 'cover.png'):
        (out / f'running-late.{ext}').write_bytes(b'x')
    return SimpleNamespace(mp4=out / 'running-late.mp4', srt=out / 'running-late.srt', seconds=21.456, warnings=['đoạn 2 hơi ngắn'], size=size, recording=recording)


PKG = json.dumps({'format': 'lexica-video/1', 'title': 'Running late', 'scenes': []}).encode()


class TestJob(unittest.TestCase):
    def test_builds_and_uploads_outputs(self):
        db = FakeSupabase({'id': 'j1', 'status': 'cho', 'size': '16:9', 'recording': 'giong.m4a'}, {'j1/input.video.json': PKG, 'j1/giong.m4a': b'audio'})
        seen = {}

        def build(package, recording, out, size):
            seen.update(size=size, recording=recording.name)
            return fake_build(package, recording, out, size)

        self.assertTrue(job.run(db, 'j1', build))
        self.assertEqual(db.patches[0]['status'], 'dang_dung')
        self.assertEqual(db.row['status'], 'xong')
        self.assertEqual(db.row['outputs'], {'mp4': 'j1/out/running-late.mp4', 'srt': 'j1/out/running-late.srt', 'cover': 'j1/out/running-late.cover.png'})
        self.assertEqual(db.row['seconds'], 21.46)
        self.assertEqual(db.row['warnings'], ['đoạn 2 hơi ngắn'])
        self.assertEqual(seen, {'size': '16:9', 'recording': 'giong.m4a'})
        self.assertIn('j1/out/running-late.mp4', db.files)

    def test_music_uploaded_with_the_job_is_given_to_the_build(self):
        db = FakeSupabase({'id': 'j6', 'status': 'cho', 'size': '9:16', 'recording': None}, {'j6/input.video.json': PKG, 'j6/nhac.mp3': b'tune'})
        seen = {}

        def build(package, recording, out, size, music=None):
            seen['music'] = (music.name, music.read_bytes())
            return fake_build(package, recording, out, size)

        self.assertTrue(job.run(db, 'j6', build))
        self.assertEqual(seen['music'], ('nhac.mp3', b'tune'))

    def test_cleanup_lists_then_deletes_old_builds(self):
        db = FakeSupabase({'id': 'x', 'status': 'xong'}, {'old1/input.video.json': b'a', 'old1/giong.m4a': b'b', 'old1/out/v.mp4': b'c', 'new/input.video.json': b'd'})
        db.old = [{'id': 'old1', 'title': 'Cũ', 'created_at': '2026-01-02T00:00:00+00:00'}]
        found = job.cleanup(db, 30)
        self.assertEqual(len(found), 1)
        self.assertIn('3 file', found[0])
        self.assertEqual(len(db.files), 4)  # looking changes nothing
        job.cleanup(db, 30, apply=True)
        self.assertEqual(list(db.files), ['new/input.video.json'])
        self.assertEqual(db.deleted, ['old1'])

    def test_clips_uploaded_with_the_job_are_saved_under_their_own_names(self):
        db = FakeSupabase({'id': 'j7', 'status': 'cho', 'size': '9:16', 'recording': None}, {'j7/input.video.json': PKG, 'j7/clip-canh-quay.mp4': b'film'})
        seen = {}

        def build(package, recording, out, size, **kw):
            seen['clip'] = (package.parent / 'canh-quay.mp4').read_bytes()
            return fake_build(package, recording, out, size)

        self.assertTrue(job.run(db, 'j7', build))
        self.assertEqual(seen['clip'], b'film')

    def test_a_failure_reaches_the_dashboard(self):
        db = FakeSupabase({'id': 'j2', 'status': 'cho', 'size': '9:16', 'recording': 'giong.m4a'}, {'j2/input.video.json': PKG})
        self.assertFalse(job.run(db, 'j2', fake_build))
        self.assertEqual(db.row['status'], 'loi')
        self.assertIn('404', db.row['error'])

    def test_runs_once(self):
        db = FakeSupabase({'id': 'j3', 'status': 'xong'}, {})
        self.assertTrue(job.run(db, 'j3', fake_build))
        self.assertEqual(db.patches, [])

    def test_fail_marks_only_unfinished(self):
        db = FakeSupabase({'id': 'j4', 'status': 'dang_dung'}, {})
        job.fail(db, 'j4', 'Hết giờ')
        self.assertEqual((db.row['status'], db.row['error']), ('loi', 'Hết giờ'))
        db = FakeSupabase({'id': 'j5', 'status': 'xong'}, {})
        job.fail(db, 'j5', 'Hết giờ')
        self.assertEqual(db.row['status'], 'xong')


if __name__ == '__main__':
    unittest.main()
