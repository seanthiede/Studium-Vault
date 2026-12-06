import _hashlib
import sys
from hashlib import sha256
from pathlib import Path

HASH_LEN = 16

def hash_file(path: Path) -> str:
    assert path.exists(), f"File not found {path}"
    with open(path, "rb") as reader:
        data: bytes = reader.read()
        hash_obj: _hashlib.HASH = sha256(data)
        hash_code: str = hash_obj.hexdigest()[:HASH_LEN]
        return hash_code


if __name__ == "__main__":
    assert len(sys.argv) == 2, "Usage: hash_one.py <filename>"
    filename: str = sys.argv[1]
    file_path: Path = Path(filename)
    result: str = hash_file(file_path)
    print(result)