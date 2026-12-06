import csv
import sys
from glob import glob
from pathlib import Path

from hash_one import hash_file


def hash_all(root):
    result = []
    for name in glob("**/*.*", root_dir = root, recursive=True):
        path = Path(root, name)
        hash_code = hash_file(path)
        result.append((name, hash_code))
    return result


if __name__ == "__main__":
    assert len(sys.argv) == 2, "Usage: hash_all.py <source_dir>"
    source_dir = sys.argv[1]
    manifest = hash_all(source_dir)
    writer = csv.writer(sys.stdout)
    writer.writerow(["filename", "hashcode"])
    writer.writerows(manifest)