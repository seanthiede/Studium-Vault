import pprint

i: int = 30

def example():
    print("Example")

pprint.pprint(globals())

x = 4

pprint.pprint(globals())