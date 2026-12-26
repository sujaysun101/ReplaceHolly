import sys, unittest
from datetime import datetime
sys.path.insert(0, "tools")
from callback_scheduler import next_business_slot, is_business_time

class T(unittest.TestCase):
    def test_same_day(self):
        # Fri 2026-12-25 10:00 is a Friday
        self.assertEqual(next_business_slot(datetime(2026, 12, 25, 10, 0)), datetime(2026, 12, 25, 10, 0))
    def test_after_close_rolls_to_monday(self):
        # Fri 16:50 + 15 min does not fit; next is Mon 2026-12-28 09:00
        self.assertEqual(next_business_slot(datetime(2026, 12, 25, 16, 50), 15), datetime(2026, 12, 28, 9, 0))
    def test_weekend_and_predawn(self):
        self.assertEqual(next_business_slot(datetime(2026, 12, 26, 12, 0)), datetime(2026, 12, 28, 9, 0))
        self.assertEqual(next_business_slot(datetime(2026, 12, 25, 7, 30)), datetime(2026, 12, 25, 9, 0))
        self.assertTrue(is_business_time(datetime(2026, 12, 25, 10, 0)))
        self.assertFalse(is_business_time(datetime(2026, 12, 26, 10, 0)))

if __name__ == "__main__":
    unittest.main()
