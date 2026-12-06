import _csv
import csv
import shutil
import sys
import time
from abc import abstractmethod, ABC
from pathlib import Path
from typing import List, Tuple

from hash_all import hash_all


class Archiver(ABC):

    def __init__(self, source_dir: str):
        self._source_path: Path = Path(source_dir)
        assert self._source_path.exists(), f"source directory {source_dir} does not exist"

    def backup(self) -> List[Tuple[str, str]]:
        manifest: List[Tuple[str, str]] = hash_all(self._source_path)
        timestamp: str = Archiver.current_time()
        self._write_manifest(timestamp, manifest)
        self._copy_files(manifest)
        return manifest


    @staticmethod
    def current_time() -> str:
        time_str: float = time.time()
        return f"{time_str}".split(".")[0]

    @abstractmethod
    def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
        pass

    @abstractmethod
    def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
        pass


class LocalArchiver(Archiver):

    def __init__(self, source_dir: str, backup_dir: str):
        super().__init__(source_dir)
        self._backup_path: Path = Path(backup_dir)
        if not self._backup_path.exists():
            self._backup_path.mkdir()
        assert self._backup_path.is_dir(), f"{self._backup_path} is not a directory"


    def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
        manifest_path: Path = Path(self._backup_path, timestamp + ".csv")
        with open(manifest_path, "w") as raw:
            writer: _csv._writer = csv.writer(raw)
            writer.writerow(["filename", "hashcode"])
            writer.writerows(manifest)


    def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
        for filename, hashcode in manifest:
            file_path: Path = Path(self._source_path, filename)
            backup_file_path: Path = Path(self._backup_path, f"{hashcode}.bck")
            if not backup_file_path.exists():
                shutil.copy(file_path, backup_file_path)

class ZIPArchive:
    pass

class ZIPArchiver(Archiver):

    def _copy_files(self, manifest: List[Tuple[str, str]]) -> None:
        pass

    def _write_manifest(self, timestamp: str, manifest: List[Tuple[str, str]]) -> None:
        pass

    def __init__(self, source_dir: str):
        super().__init__(source_dir)

    def backup(self) -> ZIPArchive:
        return ZIPArchive()



if __name__ == "__main__":
    assert len(sys.argv) == 3, "Usage: backup.py <source_dir> <backup_dir>"
    source_folder: str = sys.argv[1]
    backup_folder: str = sys.argv[2]
    archiver: Archiver = ZIPArchiver(source_folder)
    manifest = archiver.backup()
    print(len(manifest))