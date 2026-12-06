import pytest

from dict_database import DictDatabase
from record import BasicRec

@pytest.fixture
def db():
    return DictDatabase(BasicRec.key)

@pytest.fixture
def exp1():
    return BasicRec("exp1", [1, 2])

@pytest.fixture
def exp2():
    return BasicRec("exp2", [3, 4, 5])

def test_construction(db):
    assert db is not None

def test_empty_db(db):
    assert db.get("something") is None

def test_add_get(db, exp1):
    db.add(exp1)
    assert db.get("exp1") == exp1

def test_wrong_key(db, exp1, exp2):
    db.add(exp1)
    assert db.get(exp2._name) is None