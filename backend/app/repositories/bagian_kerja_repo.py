"""Akses data pembagian kerja tugas."""

from ..storage import get_storage


def _collection():
    return get_storage().bagian_kerja


def get_with_tugas(bagian_id: int) -> tuple[dict, dict] | tuple[None, None]:
    """Mengembalikan bagian kerja beserta tugas pemiliknya untuk pengecekan hak akses."""
    bagian = _collection().get(bagian_id)
    if bagian is None:
        return None, None
    return bagian, get_storage().tugas.get(bagian["tugas_id"])


def create(tugas_id: int, data: dict) -> dict:
    return _collection().add({"tugas_id": tugas_id, **data})


def update(bagian_id: int, changes: dict) -> dict:
    return _collection().update(bagian_id, changes)


def delete(bagian_id: int) -> None:
    _collection().delete(bagian_id)
