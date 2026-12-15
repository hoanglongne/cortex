import unittest

from lexvid import options
from lexvid.script import parse_script, Video


class Options(unittest.TestCase):
    def test_defaults_and_bad_values(self):
        self.assertEqual(options.normalize(None), options.DEFAULTS)
        bad = {'speed': 'x', 'captions': 'big', 'accent': 'red', 'sfx': 'yes', 'tag': '  '}
        self.assertEqual(options.normalize(bad), options.DEFAULTS)

    def test_voice_must_be_one_the_model_has(self):
        self.assertEqual(options.normalize({'voice': 'bm_george'})['voice'], 'bm_george')
        self.assertEqual(options.normalize({'voice': 'zz_nobody'})['voice'], 'af_heart')

    def test_theme_must_be_a_known_look(self):
        self.assertEqual(options.normalize({'theme': 'toi-gian'})['theme'], 'toi-gian')
        self.assertEqual(options.normalize({'theme': 'neon'})['theme'], 'kem')

    def test_transition_and_motion_must_be_known(self):
        self.assertEqual(options.normalize({'transition': 'quet', 'motion': 'manh'})['transition'], 'quet')
        self.assertEqual(options.normalize({'transition': 'x', 'motion': 'y'}), options.normalize({}))

    def test_shape_backdrop_and_font_must_be_known(self):
        got = options.normalize({'shape': 'mem', 'backdrop': 'hat', 'font': 'nunito', 'accent': 'do'})
        self.assertEqual((got['shape'], got['backdrop'], got['font'], got['accent']), ('mem', 'hat', 'nunito', 'do'))
        self.assertEqual(options.normalize({'shape': 'x', 'backdrop': 'y', 'font': 'z'}), options.normalize({}))

    def test_every_option_is_in_the_shared_fixture(self):
        # A new option must be added to fixtures/make_specs.py (OPTIONS) so Python and the dashboard are compared on it
        import sys
        from pathlib import Path

        sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'fixtures'))
        import make_specs

        # watermarkImage is a picture, checked on its own
        self.assertEqual(sorted(set(options.DEFAULTS) - set(make_specs.OPTIONS) - {'watermarkImage'}), [])

    def test_quality(self):
        self.assertEqual(options.normalize({}).get('quality'), 'cao')
        self.assertEqual(options.normalize({'quality': 'nhe'})['quality'], 'nhe')
        self.assertEqual(options.normalize({'quality': '4k'})['quality'], 'cao')
        self.assertEqual(options.normalize({'fill': 'day'})['fill'], 'day')
        self.assertEqual(options.normalize({'fill': 'x'})['fill'], 'chuan')
        self.assertEqual(options.normalize({'musicLevel': 'to'})['musicLevel'], 'to')
        self.assertEqual(options.normalize({'musicLevel': 'x'})['musicLevel'], 'vua')

    def test_progress_counter_cover_and_watermark(self):
        got = options.normalize({'progressStyle': 'cham', 'counter': True, 'coverLayout': 'chu-lon', 'watermark': 'chu', 'watermarkPos': 'tren-phai', 'watermarkOpacity': 9, 'watermarkText': '  Lexica VN '})
        self.assertEqual((got['progressStyle'], got['counter'], got['coverLayout'], got['watermarkPos'], got['watermarkOpacity'], got['watermarkText']), ('cham', True, 'chu-lon', 'tren-phai', 1.0, 'Lexica VN'))
        self.assertEqual(options.normalize({'progressStyle': 'x', 'counter': 'yes', 'coverLayout': 'y', 'watermarkPos': 'z'}), options.normalize({}))

    def test_a_logo_must_be_a_small_image_data_url(self):
        png = 'data:image/png;base64,iVBORw0KGgo='
        self.assertEqual(options.normalize({'watermark': 'anh', 'watermarkImage': png})['watermarkImage'], png)
        # No picture: fall back to the text mark
        self.assertEqual(options.normalize({'watermark': 'anh'})['watermark'], 'chu')
        for bad in ('https://x.test/a.png', 'data:text/html;base64,AAAA', 'data:image/png;base64,' + 'A' * 300000):
            got = options.normalize({'watermark': 'anh', 'watermarkImage': bad})
            self.assertEqual((got['watermark'], got['watermarkImage']), ('chu', ''))

    def test_caption_options(self):
        bad = {'captionLook': 'neon', 'captionPos': 'x', 'captionSize': 'huge', 'captionWords': 'a'}
        self.assertEqual(options.normalize(bad), options.DEFAULTS)
        good = options.normalize({'captionLook': 'karaoke', 'captionPos': 'tren', 'captionSize': 'lon', 'captionWords': 4.4})
        self.assertEqual((good['captionLook'], good['captionPos'], good['captionSize'], good['captionWords']), ('karaoke', 'tren', 'lon', 4))
        self.assertEqual(options.normalize({'captionWords': 2})['captionWords'], 0)
        self.assertEqual(options.normalize({'captionWords': 99})['captionWords'], 8)

    def test_clamps(self):
        o = options.normalize({'speed': 5, 'gap': -1, 'tag': ' ' + 'x' * 40})
        self.assertEqual((o['speed'], o['gap'], len(o['tag'])), (1.3, 0.0, 24))

    def test_slower_options_make_a_longer_video(self):
        from lexvid import faceless

        class En:
            def say(self, text):
                import numpy as np

                return np.zeros(24000, dtype='float32') + 0.1

        v = Video('t', 't', parse_script('[0-3s]\nNÓI: {One.} {Two.}\n\n[3-6s]\nNÓI: {Three.}'))
        _c, spans, _q, _s = faceless.timeline(v, [], En())
        _c, slow, _q, _s = faceless.timeline(v, [], En(), {'gap': 0.8, 'sceneGap': 1.5, 'lead': 1})
        self.assertGreater(slow[-1][2], spans[-1][2] + 2)


if __name__ == '__main__':
    unittest.main()
