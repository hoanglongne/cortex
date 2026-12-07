#!/usr/bin/env python3
"""Build one video asked for from the dashboard (table dash_video_jobs, bucket dash-video).

Run by .github/workflows/video.yml:
  python tools/video/job.py <job id>                 build it
  python tools/video/job.py <job id> --fail "lý do"  mark it failed unless it already finished
  python tools/video/job.py --cleanup 30 [--apply]   list (or, with --apply, delete) finished builds older than 30 days

Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (repo secrets). The dashboard uploads
<job id>/input.video.json and <job id>/<recording>; this writes <job id>/out/<name>.mp4, .srt, .cover.png.
"""

from __future__ import annotations

import json
import mimetypes
import os
import sys
import tempfile
import traceback
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

BUCKET = 'dash-video'


class Supabase:
    """The few REST and Storage calls a job needs, with the service role key."""

    def __init__(self, url: str, key: str):
        self.url = url.rstrip('/')
        self.headers = {'apikey': key, 'authorization': f'Bearer {key}'}

    def _req(self, method: str, path: str, body: bytes | None = None, headers: dict | None = None) -> bytes:
        req = urllib.request.Request(self.url + path, data=body, method=method, headers={**self.headers, **(headers or {})})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            raise RuntimeError(f'Supabase {method} {path.split("?")[0]}: {e.code} {e.read()[:300].decode("utf-8", "replace")}') from None

    def job(self, job_id: str) -> dict | None:
        rows = json.loads(self._req('GET', f'/rest/v1/dash_video_jobs?id=eq.{urllib.parse.quote(job_id)}&select=*'))
        return rows[0] if rows else None

    def update(self, job_id: str, patch: dict) -> None:
        self._req('PATCH', f'/rest/v1/dash_video_jobs?id=eq.{urllib.parse.quote(job_id)}', json.dumps(patch).encode(), {'content-type': 'application/json', 'prefer': 'return=minimal'})

    def download(self, path: str, to: Path) -> None:
        to.write_bytes(self._req('GET', f'/storage/v1/object/{BUCKET}/{urllib.parse.quote(path)}'))

    def list(self, prefix: str) -> list[str]:
        """File names directly under a folder of the bucket."""
        body = json.dumps({'prefix': prefix, 'limit': 100}).encode()
        rows = json.loads(self._req('POST', f'/storage/v1/object/list/{BUCKET}', body, {'content-type': 'application/json'}))
        # A sub-folder comes back as a row without an id; only files count
        return [r['name'] for r in rows if r.get('name') and ('id' not in r or r['id'])]

    def remove(self, paths: list[str]) -> None:
        if paths:
            self._req('DELETE', f'/storage/v1/object/{BUCKET}', json.dumps({'prefixes': paths}).encode(), {'content-type': 'application/json'})

    def old_jobs(self, before: str) -> list[dict]:
        q = f'/rest/v1/dash_video_jobs?status=in.(xong,loi)&created_at=lt.{urllib.parse.quote(before)}&select=id,title,created_at&order=created_at.asc&limit=500'
        return json.loads(self._req('GET', q))

    def delete_job(self, job_id: str) -> None:
        self._req('DELETE', f'/rest/v1/dash_video_jobs?id=eq.{urllib.parse.quote(job_id)}', None, {'prefer': 'return=minimal'})

    def upload(self, path: str, src: Path) -> None:
        kind = mimetypes.guess_type(src.name)[0] or 'application/octet-stream'
        self._req('POST', f'/storage/v1/object/{BUCKET}/{urllib.parse.quote(path)}', src.read_bytes(), {'content-type': kind, 'x-upsert': 'true'})


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def run_url() -> str | None:
    e = os.environ
    if e.get('GITHUB_RUN_ID'):
        return f'{e.get("GITHUB_SERVER_URL", "https://github.com")}/{e.get("GITHUB_REPOSITORY")}/actions/runs/{e["GITHUB_RUN_ID"]}'
    return None


def build_video(package: Path, recording: Path | None, out: Path, size: str, music: Path | None = None):
    """The same as `lexvid.py faceless`; separate so tests can stand in for it."""
    from lexvid import faceless, script, voices
    from lexvid.options import normalize

    video = script.load(package)
    o = normalize(video.extra.get('options'))
    return faceless.build(video, recording, out, voices.English(o['voice'], o['speed']), size=size, music=music)


def run(db: Supabase, job_id: str, build=build_video) -> bool:
    job = db.job(job_id)
    if not job:
        print(f'✗ Không có lần dựng {job_id}', file=sys.stderr)
        return False
    if job['status'] != 'cho':
        print(f'Bỏ qua: lần dựng đang ở trạng thái {job["status"]}')
        return True
    db.update(job_id, {'status': 'dang_dung', 'started_at': now(), 'run_url': run_url()})
    try:
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            package = tmp / 'input.video.json'
            db.download(f'{job_id}/input.video.json', package)
            recording = None
            if job.get('recording'):
                recording = tmp / Path(job['recording']).name
                db.download(f'{job_id}/{job["recording"]}', recording)
            # Music, if the dashboard uploaded one: <job id>/nhac.<ext>. No column for it, so look in the folder.
            extra = {}
            tune = next((n for n in db.list(job_id) if n.startswith('nhac.')), None)
            if tune:
                extra['music'] = tmp / tune
                db.download(f'{job_id}/{tune}', extra['music'])
            # Clips: <job id>/clip-<name>, saved next to the package under <name> so the script finds them by its own words
            for n in db.list(job_id):
                if n.startswith('clip-'):
                    db.download(f'{job_id}/{n}', tmp / n[len('clip-') :])
            r = build(package, recording, tmp / 'out', job.get('size') or '9:16', **extra)
            from lexvid import studio

            outputs = {}
            for key, f in (('mp4', Path(r.mp4)), ('srt', Path(r.srt)), ('cover', studio.cover_path(Path(r.mp4)))):
                if f.exists():
                    path = f'{job_id}/out/{f.name}'
                    db.upload(path, f)
                    outputs[key] = path
        db.update(job_id, {'status': 'xong', 'finished_at': now(), 'outputs': outputs, 'seconds': round(float(r.seconds), 2), 'warnings': list(r.warnings or [])})
        print(f'✓ Xong: {", ".join(outputs.values())}')
        return True
    except Exception as e:  # noqa: BLE001 - every failure must reach the dashboard
        traceback.print_exc()
        db.update(job_id, {'status': 'loi', 'finished_at': now(), 'error': str(e)[:2000] or type(e).__name__})
        return False


def cleanup(db: Supabase, days: int, apply: bool = False, today: datetime | None = None) -> list[str]:
    """Finished or failed builds older than `days`: their files (voice, music, outputs) and rows. Without
    apply only lists them, so nothing is lost by running it to look. Builds still waiting or running are never touched."""
    from datetime import timedelta

    before = ((today or datetime.now(timezone.utc)) - timedelta(days=days)).isoformat()
    found = []
    for row in db.old_jobs(before):
        jid = row['id']
        files = [f'{jid}/{n}' for n in db.list(jid)] + [f'{jid}/out/{n}' for n in db.list(f'{jid}/out')]
        found.append(f'{row["created_at"][:10]} {row["title"]} ({jid}): {len(files)} file')
        if apply:
            db.remove(files)
            db.delete_job(jid)
    return found


def fail(db: Supabase, job_id: str, reason: str) -> None:
    """Mark a job failed when the run died before job.py could (timeout, cancelled)."""
    job = db.job(job_id)
    if job and job['status'] in ('cho', 'dang_dung'):
        db.update(job_id, {'status': 'loi', 'finished_at': now(), 'error': reason, 'run_url': job.get('run_url') or run_url()})


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    url, key = os.environ.get('SUPABASE_URL'), os.environ.get('SUPABASE_SERVICE_ROLE_KEY')
    if not url or not key:
        print('✗ Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY', file=sys.stderr)
        return 2
    db = Supabase(url, key)
    if argv[0] == '--cleanup':
        days = int(argv[1]) if len(argv) > 1 and argv[1].isdigit() else 30
        apply = '--apply' in argv
        found = cleanup(db, days, apply)
        print('\n'.join(found) or f'Không có lần dựng nào cũ hơn {days} ngày.')
        print(f'{"Đã xoá" if apply else "Sẽ xoá (chạy lại với --apply để xoá thật)"}: {len(found)} lần dựng')
        return 0
    if len(argv) >= 3 and argv[1] == '--fail':
        fail(db, argv[0], argv[2])
        return 0
    return 0 if run(db, argv[0]) else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
