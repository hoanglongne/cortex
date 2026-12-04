"""Markdown slides → script scenes (lexvid/slides.py)."""

import tempfile
import unittest
from pathlib import Path

from tests.util import ROOT
from lexvid import script, slides, spec


class Slides(unittest.TestCase):
    def test_sample(self):
        v = script.load(ROOT / 'samples' / 'push-back.md')
        self.assertEqual(v.title, 'Push back: two meanings')
        self.assertEqual({k: v.extra[k] for k in ('size', 'english', 'tag')}, {'size': '16:9', 'english': True, 'tag': 'giải thích'})
        self.assertEqual([s.kind for s in v.scenes], ['title', 'list', 'list', 'wrong-right', 'outro'])
        self.assertEqual(v.vi_pieces, [])  # GIỌNG: en → nothing to record
        self.assertEqual(v.scenes[1].screen, ['1. Delay something:', 'Can we push back the meeting?', "Let's push it back to Friday."])
        out = spec.build(v, [(i, s.start, s.end) for i, s in enumerate(v.scenes)], [], v.scenes[-1].end, size='16:9')
        self.assertEqual(out['scenes'][1]['title'], '1. Delay something')

    def test_rules(self):
        title, text, opts = slides.to_script('# T\n\n## A\nmột dòng\n\n## B\n1) x\n2) y\nNÓI: nói {English}\n')
        self.assertEqual((title, opts['size']), ('T', '16:9'))
        sc = script.parse_script(text)
        self.assertEqual([(s.kind, s.screen) for s in sc], [('title', ['T']), ('title', ['A', 'một dòng']), ('list', ['B:', 'x', 'y'])])
        self.assertEqual(sc[2].parts, [('vi', 'nói'), ('en', 'English')])

    def test_errors(self):
        with self.assertRaises(ValueError):
            slides.to_script('chỉ có chữ, không có tựa')
        with self.assertRaises(ValueError):
            slides.to_script('# T\nKHUNG: 4:3')

    def test_load_by_suffix(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'x.md'
            p.write_text('## Một\n- a\n', encoding='utf-8')
            self.assertEqual(script.load(p).scenes[0].kind, 'list')


if __name__ == '__main__':
    unittest.main()
