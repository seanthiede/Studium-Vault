from pprint import pprint


def log_warning_function(message):
    print("Warning: " + message)


def process_dataset(data):
    invalid_data = [x for x in data if x < 0]
    if len(invalid_data) > 0:
        log_warning_function("Dataset contains invalid data: " + str(invalid_data))
    print("Processing the data")


class Fake:

    def __init__(self, func=None, value=None):
        self.calls = []
        self.results = []
        self.func = func
        self.value = value

    def __call__(self, *args, **kwargs):
        self.calls.append(args)
        if self.func is not None:
            result = self.func(*args)
            self.results.append(result)
            return result
        self.results.append(self.value)
        return self.value


class ContextFake(Fake):

    def __init__(self, name, func=None, value=None):
        super().__init__(func, value)
        self.name = name
        self.original = None

    def __enter__(self):
        assert self.name in globals()
        self.original = globals()[self.name]
        globals()[self.name] = self
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        globals()[self.name] = self.original


def fake_it(name, func=None, value=None):
    assert name in globals()
    fake = Fake(func, value)
    globals()[name] = fake
    return fake

def my_logging_function(arg):
    return "This is a custom logging function"

def test_original_logging_function():
    assert log_warning_function("Original") is None

def test_good_dataset():
    good_dataset = [3, 6, 7]
    fake = fake_it("log_warning_function")
    process_dataset(good_dataset)
    assert len(fake.calls) == 0


def test_bad_dataset():
    bad_dataset = [-1, 70, 20]
    fake = fake_it("log_warning_function", func=log_warning_function)
    process_dataset(bad_dataset)
    assert len(fake.calls) == 1
    error_message = fake.calls[0][0]
    assert error_message == "Dataset contains invalid data: [-1]"


def test_custom_logging_function():
    bad_dataset = [-1, 70, 20]
    fake = fake_it("log_warning_function", func=my_logging_function)
    process_dataset(bad_dataset)
    assert len(fake.calls) == 1
    assert len(fake.results) == 1
    assert fake.results[0] == "This is a custom logging function"


def test_constant_return_value():
    bad_dataset = [-1, 70, 20]
    fake = fake_it("log_warning_function", func=None, value=22)
    process_dataset(bad_dataset)
    assert len(fake.calls) == 1
    assert fake.results[0] == 22


def test_lambda_function():
    bad_dataset = [-1, 70, 20]
    fake = fake_it("log_warning_function", func=lambda x: 22)
    process_dataset(bad_dataset)
    assert len(fake.calls) == 1
    assert fake.results[0] == 22


def test_original_logging_function_again():
    assert log_warning_function("Original") is None


def check_no_lasting_effects():
    assert log_warning_function("Original") is None
    pprint(globals())
    with ContextFake("log_warning_function", func=lambda x: 22) as fake:
        bad_dataset = [-1, 70, 20]
        process_dataset(bad_dataset)
        assert len(fake.calls) == 1
        assert fake.results[0] == 22
    pprint(globals())
    assert log_warning_function("Original") is None

check_no_lasting_effects()