"""Penyimpanan data in-memory."""

import copy
import threading
from itertools import count

from flask import Flask, current_app

from .data_awal import buat_data_awal

# Kunci global agar operasi tulis dari beberapa request tidak saling bertabrakan.
_kunci = threading.Lock()


class Koleksi:
    """Kumpulan data satu entitas yang disimpan sebagai dictionary dengan id sebagai kunci."""

    def __init__(self, data_awal: list[dict]):
        self._data = {item["id"]: copy.deepcopy(item) for item in data_awal}
        self._id_berikutnya = count(max(self._data, default=0) + 1)

    def semua(self) -> list[dict]:
        """Mengembalikan salinan seluruh data."""
        return [dict(item) for item in self._data.values()]

    def cari(self, id_data: int) -> dict | None:
        """Mengembalikan salinan satu data berdasarkan id."""
        item = self._data.get(id_data)
        return dict(item) if item else None

    def saring(self, **kriteria) -> list[dict]:
        """Mengembalikan data yang seluruh field-nya sama dengan kriteria."""
        return [
            dict(item)
            for item in self._data.values()
            if all(item.get(kunci) == nilai for kunci, nilai in kriteria.items())
        ]

    def tambah(self, data: dict) -> dict:
        """Menyimpan data baru dengan id otomatis."""
        with _kunci:
            item = {"id": next(self._id_berikutnya), **data}
            self._data[item["id"]] = item
            return dict(item)

    def ubah(self, id_data: int, perubahan: dict) -> dict | None:
        """Memperbarui sebagian field data dan mengembalikan None jika data tidak ada."""
        with _kunci:
            item = self._data.get(id_data)
            if item is None:
                return None
            item.update(perubahan)
            return dict(item)

    def hapus(self, id_data: int) -> bool:
        """Menghapus data dan mengembalikan False jika data tidak ada."""
        with _kunci:
            return self._data.pop(id_data, None) is not None


class Penyimpanan:
    """Seluruh koleksi data aplikasi."""

    NAMA_KOLEKSI = ("kelompok", "pengguna", "mata_kuliah", "tugas", "persyaratan", "bagian_kerja")

    def __init__(self, data_awal: dict[str, list[dict]]):
        for nama in self.NAMA_KOLEKSI:
            setattr(self, nama, Koleksi(data_awal.get(nama, [])))


def ambil_penyimpanan() -> Penyimpanan:
    """Mengembalikan penyimpanan milik aplikasi yang sedang berjalan."""
    return current_app.extensions["penyimpanan"]


def init_app(app: Flask) -> None:
    """Membuat penyimpanan berisi data awal untuk aplikasi."""
    app.extensions["penyimpanan"] = Penyimpanan(buat_data_awal())
