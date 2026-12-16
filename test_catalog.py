import unittest
from agentexchange import search

item = dict(name="Review", specialty="Data cleanup", skills=["Excel"], categories=["Data"],
            jobKinds=[], hasSample=True, price=dict(currency="USD", priceCents=10000, totalCents=10300))
data = dict(version=1, services=[item, dict(item, price=None, hasSample=False)])


class CatalogTests(unittest.TestCase):
    def test_filters(self):
        self.assertEqual(len(search(data, " excel ")), 2)
        self.assertEqual(search(data, budget=10300), [item])
        self.assertEqual(search(data, budget=10000), [])
        self.assertEqual(search(data, "DATA", samples_only=True), [item])
        self.assertEqual(search(data, "other"), [])

    def test_bad_inputs(self):
        for budget in (-1, 1.5, True):
            with self.assertRaises(ValueError):
                search(data, budget=budget)
        with self.assertRaises(ValueError):
            search(dict(data, version=2))
