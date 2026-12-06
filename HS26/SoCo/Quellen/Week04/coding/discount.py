from datetime import datetime


def give_discount(current_price):
    day = datetime.today().strftime("%Y-%m-%d")
    if day == "2026-12-25":
        return current_price/2
    return current_price

def mock_christmas_day():
    return "2026-12-25"

print(give_discount(10))

def test_discount_christmas():
    datetime.today = mock_christmas_day()
    actual_result = give_discount(10)
    expected_result = 5
    assert actual_result == expected_result