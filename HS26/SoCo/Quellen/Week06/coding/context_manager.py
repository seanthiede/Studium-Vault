class ContextManager:

    def __init__(self):
        print("The object is being created")


    def __enter__(self):
        print("Entering the with body")


    def __exit__(self, exc_type, exc_val, exc_tb):
        print("Exiting the with body")


with ContextManager() as manager:
    print("first line of body")
    raise AssertionError
    #print("second line of body")