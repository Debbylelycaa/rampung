"""Akses data tugas beserta ringkasan progres pembagian kerjanya."""

from ..storage import get_storage


def _progress(tugas_id: int) -> dict:
    """Menghitung jumlah bagian kerja yang sudah selesai dan status tugas.

    Status siap jika seluruh bagian selesai, sedang jika ada bagian yang sudah dikerjakan,
    dan belum jika belum ada bagian yang dikerjakan atau belum ada pembagian kerja.
    """
    parts = get_storage().bagian_kerja.filter(tugas_id=tugas_id)
    done = sum(part["status"] == "selesai" for part in parts)
    started = any(part["status"] in ("sedang", "selesai") for part in parts)
    if parts and done == len(parts):
        status = "siap"
    elif started:
        status = "sedang"
    else:
        status = "belum"
    return {"bagian_selesai": done, "bagian_total": len(parts), "status": status}


def _with_summary(tugas: dict) -> dict:
    mata_kuliah = get_storage().mata_kuliah.get(tugas["mata_kuliah_id"])
    return {**tugas, "mata_kuliah_nama": mata_kuliah["nama"] if mata_kuliah else "", **_progress(tugas["id"])}


def list_by_kelompok(kelompok_id: int) -> list[dict]:
    """Mengembalikan seluruh tugas kelompok, diurutkan dari deadline terdekat."""
    items = get_storage().tugas.filter(kelompok_id=kelompok_id)
    return [_with_summary(item) for item in sorted(items, key=lambda item: (item["deadline"], item["judul"].lower()))]


def get(tugas_id: int, kelompok_id: int) -> dict | None:
    """Mengembalikan tugas hanya jika dimiliki oleh kelompok yang sama."""
    tugas = get_storage().tugas.get(tugas_id)
    if tugas is None or tugas["kelompok_id"] != kelompok_id:
        return None
    return _with_summary(tugas)


def create(kelompok_id: int, data: dict) -> dict:
    return _with_summary(get_storage().tugas.add({"kelompok_id": kelompok_id, **data}))


def update(tugas_id: int, data: dict) -> dict:
    return _with_summary(get_storage().tugas.update(tugas_id, data))


def delete(tugas_id: int) -> None:
    """Menghapus tugas beserta persyaratan dan bagian kerjanya."""
    storage = get_storage()
    for persyaratan in storage.persyaratan.filter(tugas_id=tugas_id):
        storage.persyaratan.delete(persyaratan["id"])
    for bagian in storage.bagian_kerja.filter(tugas_id=tugas_id):
        storage.bagian_kerja.delete(bagian["id"])
    storage.tugas.delete(tugas_id)
