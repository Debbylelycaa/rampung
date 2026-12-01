"""Akses data mata kuliah."""

from ..penyimpanan import ambil_penyimpanan


def _penyimpanan():
    return ambil_penyimpanan()


def _lengkapi(mata_kuliah: dict) -> dict:
    """Menambahkan jumlah tugas yang terdaftar pada mata kuliah."""
    mata_kuliah["jumlah_tugas"] = len(_penyimpanan().tugas.saring(mata_kuliah_id=mata_kuliah["id"]))
    return mata_kuliah


def daftar(kelompok_id: int) -> list[dict]:
    """Mengembalikan seluruh mata kuliah milik kelompok, diurutkan berdasarkan nama."""
    hasil = [_lengkapi(item) for item in _penyimpanan().mata_kuliah.saring(kelompok_id=kelompok_id)]
    return sorted(hasil, key=lambda item: item["nama"].lower())


def cari(mata_kuliah_id: int, kelompok_id: int) -> dict | None:
    """Mengembalikan mata kuliah hanya jika dimiliki oleh kelompok yang sama."""
    mata_kuliah = _penyimpanan().mata_kuliah.cari(mata_kuliah_id)
    if mata_kuliah is None or mata_kuliah["kelompok_id"] != kelompok_id:
        return None
    return _lengkapi(mata_kuliah)


def kode_terpakai(kelompok_id: int, kode: str, kecuali_id: int | None = None) -> bool:
    """Memeriksa apakah kode mata kuliah sudah dipakai di kelompok yang sama."""
    return any(
        item["kode"].lower() == kode.lower() and item["id"] != kecuali_id
        for item in _penyimpanan().mata_kuliah.saring(kelompok_id=kelompok_id)
    )


def tambah(kelompok_id: int, data: dict) -> dict:
    mata_kuliah = _penyimpanan().mata_kuliah.tambah({"kelompok_id": kelompok_id, **data})
    return _lengkapi(mata_kuliah)


def ubah(mata_kuliah_id: int, data: dict) -> dict:
    return _lengkapi(_penyimpanan().mata_kuliah.ubah(mata_kuliah_id, data))


def hapus(mata_kuliah_id: int) -> None:
    """Menghapus mata kuliah beserta tugas, persyaratan, dan bagian kerja di dalamnya."""
    penyimpanan = _penyimpanan()
    for tugas in penyimpanan.tugas.saring(mata_kuliah_id=mata_kuliah_id):
        for persyaratan in penyimpanan.persyaratan.saring(tugas_id=tugas["id"]):
            penyimpanan.persyaratan.hapus(persyaratan["id"])
        for bagian in penyimpanan.bagian_kerja.saring(tugas_id=tugas["id"]):
            penyimpanan.bagian_kerja.hapus(bagian["id"])
        penyimpanan.tugas.hapus(tugas["id"])
    penyimpanan.mata_kuliah.hapus(mata_kuliah_id)
