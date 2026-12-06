import math

class Shape:

    def __init__(self, name):
        self.name = name

    def perimeter(self):
        raise NotImplementedError("perimeter")

    def area(self):
        raise NotImplementedError("area")

class Circle(Shape):

    def __init__(self, name, radius):
        super().__init__(name)
        self.radius = radius

    def perimeter(self):
        return 2 * math.pi * self.radius

    def area(self):
        return math.pi * self.radius ** 2

class Square(Shape):

    def __init__(self, name, side):
        super().__init__(name)
        self.side = side

    def perimeter(self):
        return 4 * self.side

    def area(self):
        return self.side ** 2

shapes = [Circle("circle1", 10), Square("square1", 5)]
for shape in shapes:
    n = shape.name
    area = shape.area()
    perimeter = shape.perimeter()
    print(n + " has area " + str(area) + " and perimeter " + str(perimeter))