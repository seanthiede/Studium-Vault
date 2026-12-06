import os
from pathlib import Path

import pytest

from hash_all import hash_all
from hash_one import hash_file

@pytest.fixture
def our_fs(fs):
    fs.create_file("a.txt", contents="aaa")
    fs.create_file("b.txt", contents="bbb")
    fs.create_file("sub_dir/c.txt", contents="ccc")


def test_hashall(our_fs):
    result = hash_all(".")
    assert len(result) == 3
    assert result[0] == ("a.txt", hash_file(Path("a.txt")))
    assert result[1] == ("b.txt", hash_file(Path("b.txt")))
    p = Path("sub_dir", "c.txt")
    assert result[2] == (os.fspath(p), hash_file(Path("sub_dir/c.txt")))


def test_hashall_constants(our_fs):
    result = hash_all(".")
    assert len(result) == 3
    assert result[0] == ("a.txt", "9834876dcfb05cb1")
    assert result[1] == ("b.txt", "3e744b9dc39389ba")
    p = Path("sub_dir", "c.txt")
    assert result[2] == (os.fspath(p), "64daa44ad493ff28")