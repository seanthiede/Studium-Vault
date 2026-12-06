import time
import elapsed_time


def mock_time():
    return 200


def test_elapsed_correct():
    time.time = mock_time
    actual_result = elapsed_time.elapsed(50)
    expected_result = 150
    assert actual_result == expected_result


def test_elapsed_incorrect():
    time.time = mock_time
    actual_result = elapsed_time.elapsed(50)
    expected_result = 2000
    assert actual_result == expected_result