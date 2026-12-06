import math

class Shape:

    def __init__(self, name):
        self.name = name

    def perimeter(self):
        raise NotImplementedError("perimeter")

    def area(self):
        raise NotImplementedError("area")

class Rectangle(Shape):

    def __init__(self, name, width, height):
        super().__init__(name)
        self.width = width
        self.height = height

    def perimeter(self):
        return 2 * (self.width + self.height)

    def area(self):
        return self.width * self.height

    def set_width(self, width):
        self.width = width

    def set_height(self, height):
        self.height = height

class Square(Rectangle):
    def __init__(self, name, side):
        super().__init__(name, side, side)

    def perimeter(self):
        return 4 * self.width

    def area(self):
        return self.width ** 2

    def set_width(self, width):
        self.width = width
        self.height = width

    def set_height(self, height):
        self.height = height
        self.width = height


class Circle(Shape):
    def __init__(self, name, radius):
        super().__init__(name)
        self.radius = radius

    def perimeter(self):
        return 2 * math.pi * self.radius

    def area(self):
        return math.pi * self.radius ** 2


def resize(some_rectangle):
    some_rectangle.set_height(100)
    some_rectangle.set_width(500)
    assert some_rectangle.height == 100

rectangle = Rectangle("rectangle", 5, 6)
resize(rectangle)
square = Square("square", 5)
resize(square)