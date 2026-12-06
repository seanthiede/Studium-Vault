from abc import ABC

class Database(ABC):

    def __init__(self, key_func):
        """Initialize with the function to get the key."""
        self._key_func = key_func

    def add(self, record):
        """Store the given record."""
        raise NotImplementedError("add")

    def get(self, key):
        """Return the record associated with the key or None."""
        raise NotImplementedError("get")