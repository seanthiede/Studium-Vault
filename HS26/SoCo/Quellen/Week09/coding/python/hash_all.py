import _csv
import csv
import sys
from glob import glob
from pathlib import Path
from typing import List, Tuple

from hash_one import hash_file


def hash_all(root: str | Path) -> List[Tuple[str, str]]:
    result: List[Tuple[str, str]] = []
    for name in glob("**/*.*", root_dir = root, recursive=True):
        path: Path = Path(root, name)
        hash_code: str = hash_file(path)
        result.append((name, hash_code))
    return result


if __name__ == "__main__":
    assert len(sys.argv) == 2, "Usage: hash_all.py <source_dir>"
    source_dir: str = sys.argv[1]
    manifest: List[Tuple[str, str]] = hash_all(source_dir)
    writer: _csv._writer = csv.writer(sys.stdout)
    writer.writerow(["filename", "hashcode"])
    writer.writerows(manifest)