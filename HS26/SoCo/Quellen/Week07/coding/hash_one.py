import sys
from hashlib import sha256
from pathlib import Path

HASH_LEN = 16

def hash_file(path):
    assert path.exists(), f"File not found {path}"
    with open(path, "rb") as reader:
        data = reader.read()
        hash_obj = sha256(data)
        hash_code = hash_obj.hexdigest()[:HASH_LEN]
        return hash_code


if __name__ == "__main__":
    assert len(sys.argv) == 2, "Usage: hash_one.py <filename>"
    filename = sys.argv[1]
    file_path = Path(filename)
    result = hash_file(file_path)
    print(result)