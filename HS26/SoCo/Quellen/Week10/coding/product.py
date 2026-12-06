class Product:

    def __init__(self, label, size):
        self.label = label
        self.size = size

    def get_size(self):
        return self.size

product = Product("winter jacket", "M")
print("Product has color: ", hasattr(product, "color"))
print("Product has label: ", hasattr(product, "label"))
print("Product's label:", getattr(product, "label"))
print("Product has get_size:", hasattr(product, "get_size"))
method = getattr(product, "get_size")
print("Product's size: ", method())