from unittest.mock import patch
import datetime
import discount


def test_discount_christmas():
    with patch('discount.datetime') as mock_date:
        mock_date.today.return_value = datetime.date(2026, 12, 25)
        assert discount.datetime.today().strftime("%Y-%m-%d") == discount.mock_christmas_day()
        actual_result = discount.give_discount(10)
        expected_result = 5
        assert actual_result == expected_result
