"""Akses data mata kuliah."""

from ..storage import get_storage


def _with_task_count(mata_kuliah: dict) -> dict:
    """Menambahkan jumlah tugas yang terdaftar pada mata kuliah."""
    mata_kuliah["jumlah_tugas"] = len(get_storage().tugas.filter(mata_kuliah_id=mata_kuliah["id"]))
    return mata_kuliah


def list_by_kelompok(kelompok_id: int) -> list[dict]:
    """Mengembalikan seluruh mata kuliah milik kelompok, diurutkan berdasarkan nama."""
    items = [_with_task_count(item) for item in get_storage().mata_kuliah.filter(kelompok_id=kelompok_id)]
    return sorted(items, key=lambda item: item["nama"].lower())


def get(mata_kuliah_id: int, kelompok_id: int) -> dict | None:
    """Mengembalikan mata kuliah hanya jika dimiliki oleh kelompok yang sama."""
    mata_kuliah = get_storage().mata_kuliah.get(mata_kuliah_id)
    if mata_kuliah is None or mata_kuliah["kelompok_id"] != kelompok_id:
        return None
    return _with_task_count(mata_kuliah)


def is_kode_taken(kelompok_id: int, kode: str, exclude_id: int | None = None) -> bool:
    """Memeriksa apakah kode mata kuliah sudah dipakai di kelompok yang sama."""
    return any(
        item["kode"].lower() == kode.lower() and item["id"] != exclude_id
        for item in get_storage().mata_kuliah.filter(kelompok_id=kelompok_id)
    )


def create(kelompok_id: int, data: dict) -> dict:
    return _with_task_count(get_storage().mata_kuliah.add({"kelompok_id": kelompok_id, **data}))


def update(mata_kuliah_id: int, data: dict) -> dict:
    return _with_task_count(get_storage().mata_kuliah.update(mata_kuliah_id, data))


def delete(mata_kuliah_id: int) -> None:
    """Menghapus mata kuliah beserta tugas, persyaratan, dan bagian kerja di dalamnya."""
    storage = get_storage()
    for tugas in storage.tugas.filter(mata_kuliah_id=mata_kuliah_id):
        for persyaratan in storage.persyaratan.filter(tugas_id=tugas["id"]):
            storage.persyaratan.delete(persyaratan["id"])
        for bagian in storage.bagian_kerja.filter(tugas_id=tugas["id"]):
            storage.bagian_kerja.delete(bagian["id"])
        storage.tugas.delete(tugas["id"])
    storage.mata_kuliah.delete(mata_kuliah_id)
