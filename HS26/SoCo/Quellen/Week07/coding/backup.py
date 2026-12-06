import csv
import shutil
import sys
import time
from pathlib import Path

from hash_all import hash_all


def backup(source_dir, backup_dir):
    source_path = Path(source_dir)
    assert source_path.exists(), f"source directory {source_dir} does not exist"
    manifest = hash_all(source_path)
    timestamp = current_time()
    write_manifest(backup_dir, timestamp, manifest)
    copy_files(source_path, backup_dir, manifest)


def write_manifest(backup_dir, timestamp, manifest):
    backup_path = Path(backup_dir)
    if not backup_path.exists():
        backup_path.mkdir()
    assert backup_path.is_dir(), f"{backup_path} is not a directory"
    manifest_path = Path(backup_path, timestamp + ".csv")
    with open(manifest_path, "w") as raw:
        writer = csv.writer(raw)
        writer.writerow(["filename", "hashcode"])
        writer.writerows(manifest)


def copy_files(source_path, backup_dir, manifest):
    for filename, hashcode in manifest:
        file_path = Path(source_path, filename)
        backup_file_path = Path(backup_dir, f"{hashcode}.bck")
        if not backup_file_path.exists():
            shutil.copy(file_path, backup_file_path)


def current_time():
    time_str = time.time()
    return f"{time_str}".split(".")[0]


if __name__ == "__main__":
    assert len(sys.argv) == 3, "Usage: backup.py <source_dir> <backup_dir>"
    source_folder = sys.argv[1]
    backup_folder = sys.argv[2]
    backup(source_folder, backup_folder)