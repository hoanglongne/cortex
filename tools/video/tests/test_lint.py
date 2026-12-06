import json
import subprocess
import sys
import unittest
from pathlib import Path

from lexvid import lint
from lexvid.script import Video, parse_script

HERE = Path(__file__).resolve().parent.parent


class StickerLint(unittest.TestCase):
    def test_a_long_sticker_is_flagged(self):
        v = Video('x', 'x', parse_script('[0-4s]\nNÓI: Một câu.\nNHÃN: ' + 'x' * 30 + '\nCHỮ: Dòng'), None, None, {})
        self.assertEqual([i['text'] for i in lint.issues(v)], ['NHÃN dài 30 ký tự; chỉ giữ 24 ký tự đầu.'])


class Lint(unittest.TestCase):
    def test_fixture_is_up_to_date(self):
        data = json.loads((HERE / 'fixtures' / 'lint.json').read_text(encoding='utf-8'))
        for c in data['cases']:
            self.assertEqual(lint.issues(Video(c['name'], 'x', parse_script(c['script']), None, None, {})), c['issues'], c['name'])

    def test_english_outside_braces_is_an_error(self):
        v = Video('t', 't', parse_script('[0-5s]\nNÓI: Number one. Your boss asks where you are.'))
        self.assertEqual([i['level'] for i in lint.issues(v)], ['loi'])

    def test_command_needs_no_audio_libraries_and_sets_exit_code(self):
        bad = HERE / 'tests' / '_bad_script.txt'
        bad.write_text('[0-5s]\nNÓI: Number one. Your boss asks where you are.\n', encoding='utf-8')
        try:
            r = subprocess.run([sys.executable, '-I', str(HERE / 'lexvid.py'), 'lint', str(bad)], capture_output=True, text=True)
        finally:
            bad.unlink()
        self.assertEqual(r.returncode, 1)
        self.assertIn('Lỗi', r.stdout)


if __name__ == '__main__':
    unittest.main()
