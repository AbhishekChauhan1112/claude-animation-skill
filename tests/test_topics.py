import runpy
import unittest
from pathlib import Path

topics = runpy.run_path(str(Path(__file__).resolve().parents[1] /
                            'skills/claude-animation-script/scripts/topics.py'))


class TopicTests(unittest.TestCase):
    def test_complete_menu(self):
        items = topics['TOPICS']
        self.assertEqual(len(items), 120)
        self.assertEqual(len(set(s.casefold() for s in items)), 120)
        menu = topics['menu']()
        for i, item in enumerate(items, 1):
            self.assertIn(f'{i}. {item}', menu)
            self.assertEqual(topics['resolve'](str(i)), item)

    def test_choice(self):
        resolve = topics['resolve']
        self.assertEqual(resolve('11.'), 'China')
        self.assertEqual(resolve('politics'), 'Politics')
        self.assertEqual(resolve('41'), 'Trains')
        self.assertEqual(resolve('Postal history'), 'Postal history')
        for invalid in ('', '0', '121'):
            with self.assertRaises(ValueError):
                resolve(invalid)
