def log_warning_function(message):
    print("Warning: " + message)


def process_dataset(data):
    invalid_data = [x for x in data if x < 0]
    if len(invalid_data) > 0:
        log_warning_function("Dataset contains invalid data")
    print("Processing the data")


class Counter:

    def __init__(self):
        self.num_of_calls = 0

    def __call__(self, arg):
        self.num_of_calls += 1
        return self.num_of_calls

counter = Counter()
log_warning_function = counter
good_dataset = [3, 6, 7]
bad_dataset = [-1, 70, 20]

print("Good dataset")
process_dataset(good_dataset)
print("Number of warnings: ")
print(counter.num_of_calls)

print("Bad dataset")
process_dataset(bad_dataset)
print("Number of warnings: ")
print(counter.num_of_calls)