"""Script scenes → studio scenes (lexvid/spec.py)."""

import json
import unittest

from tests.util import ROOT
from lexvid import script, spec

FIX = json.loads((ROOT / 'fixtures' / 'scripts.json').read_text(encoding='utf-8'))['cases']


def one(text: str, warnings=None):
    s = script.parse_script(text)[0]
    return spec.scene(s, 0, 4, 'Tựa', warnings)


class Scenes(unittest.TestCase):
    def test_chat(self):
        x = one('KIỂU: tin nhắn\nCHỮ: ✗ So sorry…\nCHỮ: ✓ Running late\nCHỮ: Sếp Linh: Ok')
        self.assertEqual(x['type'], 'chat')
        self.assertEqual(x['header'], 'Sếp Linh')
        self.assertEqual(x['messages'], [{'text': 'So sorry…', 'me': True, 'mark': 'wrong'}, {'text': 'Running late', 'me': True, 'mark': 'right'}, {'text': 'Ok', 'from': 'Sếp Linh'}])

    def test_dialog_keeps_last_speaker(self):
        x = one('KIỂU: hội thoại\nCHỮ: Minh: Hi\nCHỮ: Anna: Hey\nCHỮ: ✓ Sounds good')
        self.assertEqual([(l['who'], l['text'], l.get('mark')) for l in x['lines']], [('Minh', 'Hi', None), ('Anna', 'Hey', None), ('Anna', 'Sounds good', 'right')])

    def test_dialog_marks_you(self):
        x = one('KIỂU: hội thoại\nCHỮ: Lễ tân: Here\nCHỮ: Bạn: Thanks')
        self.assertEqual([l.get('me') for l in x['lines']], [None, True])

    def test_email_header_and_lines(self):
        x = one('KIỂU: thư\nCHỮ: Tới: anna@client.com\nCHỮ: Tiêu đề: Next week\nCHỮ: ✗ I look forward to meet you.\nCHỮ: ✓ I look forward to meeting you.')
        self.assertEqual((x['to'], x['subject'], len(x['lines'])), ('anna@client.com', 'Next week', 2))

    def test_wrong_right_and_fallback(self):
        x = one('KIỂU: sai đúng\nCHỮ: ✗ I very like it.\nCHỮ: ✓ I really like it.\nCHỮ: very không đứng trước động từ')
        self.assertEqual((x['type'], x['wrong'], x['right'], x['note']), ('wrong-right', 'I very like it.', 'I really like it.', 'very không đứng trước động từ'))
        w = []
        self.assertEqual(one('KIỂU: sai đúng\nCHỮ: chỉ một dòng', w)['type'], 'card')
        self.assertEqual(len(w), 1)

    def test_list_title_outro_unknown(self):
        x = one('KIỂU: danh sách\nCHỮ: 3 cách báo trễ:\nCHỮ: Running late\nCHỮ: Heads up')
        self.assertEqual((x['title'], x['items']), ('3 cách báo trễ', ['Running late', 'Heads up']))
        self.assertEqual(one('KIỂU: mở đầu\nNÓI: a')['title'], 'Tựa')
        self.assertEqual(one('KIỂU: kết\nCHỮ: a · b\nCHỮ: Lưu lại'), {'start': 0, 'end': 4, 'type': 'outro', 'text': 'a · b', 'sub': 'Lưu lại'})
        w = []
        self.assertEqual(one('KIỂU: video 3D\nCHỮ: ?', w)['type'], 'card')
        self.assertIn('video 3d', w[0])

    def test_beats_follow_the_english(self):
        b = spec.beats(['Where are you?', "I'm so sorry for the inconvenience, I'm stuck…", 'Ok'], 0, 6, [('vi', 'Nhắn vầy', 0.2), ('en', "I'm so sorry for the inconvenience", 2.5)])
        self.assertEqual(b[1], 2.5)
        self.assertLess(b[0], b[1])
        self.assertGreater(b[2], b[1])
        self.assertEqual(b, sorted(b))

    def test_a_clip_can_start_part_way_in(self):
        s = script.parse_script('KIỂU: clip\nCHỮ: canh-quay.mp4 @2,5\nCHỮ: Ở quán')[0]
        self.assertEqual(spec.scene(s, 0, 3), {'start': 0, 'end': 3, 'type': 'clip', 'src': 'canh-quay.mp4', 'caption': 'Ở quán', 'trim': 2.5})
        s = script.parse_script('KIỂU: clip\nCHỮ: canh-quay.mp4 @0')[0]
        self.assertNotIn('trim', spec.scene(s, 0, 3))

    def test_a_clip_is_copied_next_to_the_spec(self):
        import tempfile
        from pathlib import Path

        s = script.parse_script('KIỂU: clip\nCHỮ: canh-quay.MP4\nCHỮ: Ở quán cà phê')[0]
        self.assertEqual(spec.scene(s, 0, 3), {'start': 0, 'end': 3, 'type': 'clip', 'src': 'canh-quay.MP4', 'caption': 'Ở quán cà phê'})
        warnings: list[str] = []
        self.assertEqual(spec.scene(script.parse_script('KIỂU: clip\nCHỮ: chỉ chữ')[0], 0, 3, warnings=warnings)['type'], 'card')
        self.assertTrue(any('KIỂU clip cần một dòng' in w for w in warnings))
        with tempfile.TemporaryDirectory() as d:
            v = script.Video('x', 'x', [s], extra={'base': d})
            with self.assertRaisesRegex(ValueError, 'Không thấy file clip'):
                spec.build(v, [(0, 0, 3)], [], 3)
            (Path(d) / 'canh-quay.MP4').write_bytes(b'x')
            out = spec.build(v, [(0, 0, 3)], [], 3)
            self.assertEqual(out['scenes'][0]['src'], 'clip-0-canh-quay.MP4')
            self.assertEqual(list(out['_files']), ['clip-0-canh-quay.MP4'])

    def test_a_picture_file_and_a_picture_inside_the_package(self):
        s = script.parse_script('KIỂU: hình\nCHỮ: Cat-Meo.PNG\nCHỮ: Con mèo')[0]
        x = spec.scene(s, 0, 3)
        self.assertEqual((x['svg'], x['recolor']), ('Cat-Meo.PNG', False))  # a PNG is shown as it is, not recoloured
        png = 'data:image/png;base64,iVBORw0KGgo='
        v = script.Video('x', 'x', [s], extra={'base': '.', 'images': {'cat-meo.png': png}})
        out = spec.build(v, [(0, 0, 3)], [], 3)
        self.assertEqual(out['scenes'][0]['svg'], png)
        self.assertNotIn('_files', out)

    def test_package_images_are_checked(self):
        got = script._images({'a.png': 'data:image/png;base64,AAAA', 'b.png': 'http://x/b.png', 'c.png': 'data:image/png;base64,' + 'A' * 600_001, 5: 'x'})
        self.assertEqual(list(got), ['a.png'])
        self.assertEqual(script._images('nope'), {})

    def test_a_scene_can_name_its_own_transition(self):
        warnings: list[str] = []
        s = [script.parse_script('[0-3s]\nNÓI: Một.\nCHỮ: Một')[0], script.parse_script('[3-6s]\nNÓI: Hai.\nCHỮ: Hai\nCHUYỂN: lật')[0], script.parse_script('[6-9s]\nNÓI: Ba.\nCHỮ: Ba\nCHUYỂN: bay')[0]]
        v = script.Video('x', 'x', s)
        out = spec.build(v, [(0, 0, 3), (1, 3, 6), (2, 6, 9)], [], 9, warnings=warnings)
        self.assertEqual([x.get('transition') for x in out['scenes']], [None, 'lat', None])
        self.assertTrue(any('CHUYỂN không có từ khoá "bay"' in w for w in warnings))
        # The first scene does not arrive from anywhere, so a CHUYỂN there is dropped
        first = script.parse_script('[0-3s]\nNÓI: Một.\nCHỮ: Một\nCHUYỂN: lật')[0]
        self.assertNotIn('transition', spec.build(script.Video('x', 'x', [first]), [(0, 0, 3)], [], 3)['scenes'][0])

    def test_illustration(self):
        import tempfile
        from pathlib import Path

        s = script.parse_script('KIỂU: hình\nCHỮ: ket-xe.svg\nCHỮ: Kẹt xe rồi')[0]
        self.assertEqual(spec.scene(s, 0, 3), {'start': 0, 'end': 3, 'type': 'illustration', 'svg': 'ket-xe.svg', 'recolor': True, 'caption': 'Kẹt xe rồi'})
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / 'ket-xe.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>', encoding='utf-8')
            v = script.Video('x', 'x', [s], extra={'base': d})
            out = spec.build(v, [(0, 0, 3)], [], 3)
            self.assertEqual(out['scenes'][0]['svg'], 'hinh-0-ket-xe.svg')
            self.assertEqual(list(out['_files']), ['hinh-0-ket-xe.svg'])
            v.extra['base'] = str(Path(d) / 'khac')
            with self.assertRaises(ValueError):
                spec.build(v, [(0, 0, 3)], [], 3)

    def test_plain_card_and_empty(self):
        self.assertEqual(one('NÓI: a\nCHỮ: x\nCHỮ: y')['text'], 'x\ny')
        self.assertIsNone(one('NÓI: chỉ nói'))

    def test_fixture_scenes_build(self):
        v = script.Video('x', 'x', script.parse_script(FIX[-1]['script']))
        w = []
        out = spec.build(v, [(i, s.start, s.end) for i, s in enumerate(v.scenes)], [], 12, warnings=w)
        self.assertEqual([x['type'] for x in out['scenes']], ['chat', 'dialog', 'wrong-right', 'card'])
        self.assertEqual(len(w), 1)


if __name__ == '__main__':
    unittest.main()


class SharedFixture(unittest.TestCase):
    def test_specs_json_is_up_to_date(self):
        """fixtures/specs.json is what the dashboard's TS port is checked against: regenerate with make_specs.py."""
        from fixtures import make_specs

        got = json.loads(json.dumps(make_specs.make(), ensure_ascii=False))
        want = json.loads((ROOT / 'fixtures' / 'specs.json').read_text(encoding='utf-8'))
        self.assertEqual(got, want, 'chạy: python tools/video/fixtures/make_specs.py')
