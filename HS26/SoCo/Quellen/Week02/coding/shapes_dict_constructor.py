import math

def shape_color(obj, color):
    return obj["name"] + " is " + color

def shape_new(name):
    return {
        "name": name,
        "_class": Shape
}

Shape = {
    "color": shape_color,
    "_classname": "Shape",
    "_parent": None,
    "_new": shape_new
}

def square_perimeter(obj):
    return 4 * obj["side"]

def square_area(obj):
    return obj["side"] ** 2

def square_new(name, side):
    return make(Shape, name) | {
        "side": side,
        "_class": Square
}

Square = {
    "perimeter": square_perimeter,
    "area": square_area,
    "_classname": "Square",
    "_parent": Shape,
    "_new": square_new
}

def make(cls, *args):
    return cls["_new"](*args)

def circle_perimeter(obj):
    return 2 * math.pi * obj["radius"]

def circle_area(obj):
    return math.pi * obj["radius"] ** 2

def circle_new(name, radius):
    return make(Shape, name) | {
        "radius": radius,
        "_class": Circle
}

Circle = {
    "perimeter": circle_perimeter,
    "area":  circle_area,
    "_classname": "Circle",
    "_parent": Shape,
    "_new": circle_new
}

def find(cls, method_name):
    while cls is not None:
        if method_name in cls:
            return cls[method_name]
        cls = cls["_parent"]
    raise NotImplementedError(method_name)

def call(obj, method_name, *args):
    method = find(obj["_class"], method_name)
    return method(obj, *args)

s1 = make(Square, "square1", 25)
s2 = make(Square, "square2", 7)
c1 = make(Circle,"circle1", 20)
shapes = [s1, s2, c1]
for s in shapes:
    n = s["name"]
    area = call(s, "area")
    perimeter = call(s, "perimeter")
    print(n + " has area " + str(area) + " and perimeter " + str(perimeter))
    print(call(s, "color", "green"))

def same_class(shape1, shape2):
    if shape1["_class"] == shape2["_class"]:
        print(shape1["name"] + " has the same class as " + shape2["name"])
    else:
        print(shape1["name"] + " has a different class than " + shape2["name"])

same_class(s1, s2)
same_class(s1, c1)