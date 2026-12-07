"""Akses data persyaratan pengumpulan tugas."""

from ..storage import get_storage


def _collection():
    return get_storage().persyaratan


def get_with_tugas(persyaratan_id: int) -> tuple[dict, dict] | tuple[None, None]:
    """Mengembalikan persyaratan beserta tugas pemiliknya untuk pengecekan hak akses."""
    persyaratan = _collection().get(persyaratan_id)
    if persyaratan is None:
        return None, None
    return persyaratan, get_storage().tugas.get(persyaratan["tugas_id"])


def create(tugas_id: int, deskripsi: str) -> dict:
    return _collection().add({"tugas_id": tugas_id, "deskripsi": deskripsi, "terpenuhi": False, "dicentang_oleh": None})


def update(persyaratan_id: int, changes: dict) -> dict:
    return _collection().update(persyaratan_id, changes)


def delete(persyaratan_id: int) -> None:
    _collection().delete(persyaratan_id)
