from database import Database
from record import BasicRec

class DictDatabase(Database):

    def __init__(self, key_func):
        super().__init__(key_func)
        self._data = {}

    def add(self, record):
        key = self._key_func(record)
        self._data[key] = record

    def get(self, key):
        return self._data.get(key, None)

if __name__ == "__main__":
    db = DictDatabase(BasicRec.key)
    db.add(BasicRec("exp1", [1, 2]))
    print(db.get("exp1"))
    print(db.get("exp2"))
