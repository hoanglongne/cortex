import json
import tempfile
import unittest
from pathlib import Path

from tests.util import ROOT
from lexvid import script

FIXTURES = json.loads((ROOT / 'fixtures' / 'scripts.json').read_text(encoding='utf-8'))


class SharedFixtures(unittest.TestCase):
    """Same cases as apps/dashboard/app/lib/script.test.ts."""

    def test_cases(self):
        for c in FIXTURES['cases']:
            with self.subTest(c['name']):
                got = script.parse_script(c['script'])
                self.assertEqual(len(got), len(c['scenes']))
                for s, want in zip(got, c['scenes']):
                    self.assertAlmostEqual(s.start, want['start'], 3)
                    self.assertAlmostEqual(s.end, want['end'], 3)
                    self.assertEqual(s.say, want['say'])
                    self.assertEqual([list(p) for p in s.parts], want['parts'])
                    self.assertEqual(s.on_screen, want['onScreen'])
                    self.assertEqual(s.shot, want['shot'])
                    self.assertEqual(s.kind, want.get('kind', 'card'))
                    if 'screen' in want:
                        self.assertEqual(s.screen, want['screen'])


class Sticker(unittest.TestCase):
    def test_nhan_line_is_a_sticker_not_speech(self):
        (s,) = script.parse_script('[0-4s]\nNÓI: Nói một câu.\nNHÃN:   🔥  Hay dùng\nKIỂU: thẻ\nCHỮ: Một dòng')
        self.assertEqual((s.say, s.sticker, s.on_screen), ('Nói một câu.', '🔥 Hay dùng', 'Một dòng'))
        (s,) = script.parse_script('[0-4s]\nNOI: x\nNHAN: y')
        self.assertEqual((s.say, s.sticker), ('x', 'y'))


class Package(unittest.TestCase):
    def test_slug(self):
        self.assertEqual(script.slug('"Push back" có hai nghĩa (video ngắn)'), 'push-back-co-hai-nghia-video-ngan')
        self.assertEqual(script.slug('Đường về đích'), 'duong-ve-dich')
        self.assertEqual(script.slug('!!!'), 'video')

    def test_load_package_and_text(self):
        with tempfile.TemporaryDirectory() as d:
            pkg = {
                'format': 'lexica-video/1', 'title': 'Running late (video ngắn)', 'slug': 'running-late', 'record': 1,
                'scenes': [{'start': 0, 'end': 4, 'say': 'A B', 'parts': [{'lang': 'vi', 'text': 'A'}, {'lang': 'en', 'text': 'B'}], 'onScreen': 'B', 'shot': ''}],
            }
            p = Path(d) / 'x.video.json'
            p.write_text(json.dumps(pkg), encoding='utf-8')
            v = script.load(p)
            self.assertEqual(v.slug, 'running-late')
            self.assertEqual(v.vi_pieces, [(0, 'A')])
            t = Path(d) / 'Câu chêm.txt'
            t.write_text(FIXTURES['cases'][0]['script'], encoding='utf-8')
            v = script.load(t)
            self.assertEqual((v.slug, len(v.vi_pieces)), ('cau-chem', 3))
            bad = Path(d) / 'bad.json'
            bad.write_text('{"format": "khác"}', encoding='utf-8')
            with self.assertRaises(ValueError):
                script.load(bad)


if __name__ == '__main__':
    unittest.main()
