import func

def test_add():
    actual_result = func.add(1, 2)
    expected_result = 3
    assert actual_result == expected_result


def test_absolute_value_zero():
    actual_result = func.absolute_value(0)
    expected_result = 0
    assert actual_result == expected_result


def test_absolute_value_positive():
    actual_result = func.absolute_value(3)
    expected_result = 3
    assert actual_result == expected_result


def test_absolute_value_negative():
    actual_result = func.absolute_value(-30)
    expected_result = 30
    assert actual_result == expected_result


def test_add_zero():
    actual_result = func.add(1, 0)
    expected_result = 1
    assert actual_result == expected_result