"""Akses data pengguna (ketua dan anggota kelompok)."""

from ..storage import get_storage


def _collection():
    return get_storage().pengguna


def to_public(user: dict) -> dict:
    """Menghapus password_hash dan menambahkan status aktivasi akun."""
    data = {key: value for key, value in user.items() if key != "password_hash"}
    data["akun_aktif"] = user["password_hash"] is not None
    return data


def get_by_id(user_id: int) -> dict | None:
    """Mengembalikan data pengguna tanpa password_hash."""
    user = _collection().get(user_id)
    return to_public(user) if user else None


def find_by_identifier(identifier: str) -> dict | None:
    """Mencari pengguna berdasarkan NIM atau email, termasuk password_hash untuk verifikasi."""
    identifier = identifier.strip().lower()
    for user in _collection().all():
        if identifier in (user["nim"], user["email"].lower()):
            return user
    return None


def find_for_activation(nim: str, email: str) -> dict | None:
    """Mencari pengguna yang NIM dan email-nya cocok sekaligus."""
    for user in _collection().filter(nim=nim.strip()):
        if user["email"].lower() == email.strip().lower():
            return user
    return None


def set_password_hash(user_id: int, password_hash: str) -> None:
    _collection().update(user_id, {"password_hash": password_hash})
