import os.path
from pathlib import Path

from dict_database import DictDatabase
from record import BasicRec

class FileBackedDatabase(DictDatabase):

    def __init__(self, key_func, record_cls, filename):
        super().__init__(key_func)
        self._record_cls = record_cls
        self._filename = Path(filename)
        if not self._filename.exists():
            self._filename.touch()
        self._load()

    def add(self, record):
        super().add(record)
        self._save()

    def _save(self):
        with open(self._filename, "wb") as writer:
            for record in self._data.values():
                packed = self._record_cls.pack_to_file(record)
                writer.write(packed)

    def _load(self):
        assert self._filename.exists()
        if os.path.getsize(self._filename) > 0:
            header_size = self._record_cls.get_header_size()
            with open(self._filename, "rb") as reader:
                while header := reader.read(header_size):
                    record_length = self._record_cls.get_record_length(header)
                    body = reader.read(record_length)
                    record = self._record_cls.unpack_from_file(header + body)
                    super().add(record)

db = FileBackedDatabase(BasicRec.key, BasicRec, "db_backup.bin")
db.add(BasicRec("exp1", [1, 2]))
db.add(BasicRec("exp3", [7, 8, 9]))
print(db.get("exp1"))
print(db.get("exp2"))
print(db.get("exp3"))

