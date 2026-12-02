"""Penyimpanan data in-memory.

Sesuai ketentuan proyek, aplikasi tidak menggunakan basis data. Data awal ditulis
langsung di kode (seed_data.py), sedangkan perubahan dari operasi CRUD hanya
tersimpan di memori selama server berjalan.
"""

import copy
import threading
from itertools import count

from flask import Flask, current_app

from .seed_data import build_seed_data

# Kunci global agar operasi tulis dari beberapa request tidak saling bertabrakan.
_lock = threading.Lock()


class Collection:
    """Kumpulan data satu entitas yang disimpan sebagai dictionary dengan id sebagai kunci."""

    def __init__(self, initial_items: list[dict]):
        self._items = {item["id"]: copy.deepcopy(item) for item in initial_items}
        self._next_id = count(max(self._items, default=0) + 1)

    def all(self) -> list[dict]:
        """Mengembalikan salinan seluruh data."""
        return [dict(item) for item in self._items.values()]

    def get(self, item_id: int) -> dict | None:
        """Mengembalikan salinan satu data berdasarkan id."""
        item = self._items.get(item_id)
        return dict(item) if item else None

    def filter(self, **criteria) -> list[dict]:
        """Mengembalikan data yang seluruh field-nya sama dengan kriteria."""
        return [
            dict(item)
            for item in self._items.values()
            if all(item.get(key) == value for key, value in criteria.items())
        ]

    def add(self, data: dict) -> dict:
        """Menyimpan data baru dengan id otomatis."""
        with _lock:
            item = {"id": next(self._next_id), **data}
            self._items[item["id"]] = item
            return dict(item)

    def update(self, item_id: int, changes: dict) -> dict | None:
        """Memperbarui sebagian field data dan mengembalikan None jika data tidak ada."""
        with _lock:
            item = self._items.get(item_id)
            if item is None:
                return None
            item.update(changes)
            return dict(item)

    def delete(self, item_id: int) -> bool:
        """Menghapus data dan mengembalikan False jika data tidak ada."""
        with _lock:
            return self._items.pop(item_id, None) is not None


class Storage:
    """Seluruh koleksi data aplikasi."""

    COLLECTION_NAMES = ("kelompok", "pengguna", "mata_kuliah", "tugas", "persyaratan", "bagian_kerja")

    def __init__(self, seed_data: dict[str, list[dict]]):
        for name in self.COLLECTION_NAMES:
            setattr(self, name, Collection(seed_data.get(name, [])))


def get_storage() -> Storage:
    """Mengembalikan penyimpanan milik aplikasi yang sedang berjalan."""
    return current_app.extensions["storage"]


def init_app(app: Flask) -> None:
    """Membuat penyimpanan berisi data awal untuk aplikasi."""
    app.extensions["storage"] = Storage(build_seed_data())
