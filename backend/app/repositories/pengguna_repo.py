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


def _with_bagian_count(user: dict) -> dict:
    """Menambahkan jumlah bagian kerja yang ditugaskan kepada pengguna."""
    data = to_public(user)
    data["jumlah_bagian"] = len(get_storage().bagian_kerja.filter(pengguna_id=user["id"]))
    return data


def _sort_key(user: dict) -> tuple:
    """Ketua ditampilkan lebih dulu, lalu anggota diurutkan berdasarkan nama."""
    return (user["peran"] != "ketua", user["nama"].lower())


def list_by_kelompok(kelompok_id: int) -> list[dict]:
    users = _collection().filter(kelompok_id=kelompok_id)
    return [_with_bagian_count(user) for user in sorted(users, key=_sort_key)]


def get_in_kelompok(user_id: int, kelompok_id: int) -> dict | None:
    """Mengembalikan pengguna hanya jika berada di kelompok yang sama."""
    user = _collection().get(user_id)
    if user is None or user["kelompok_id"] != kelompok_id:
        return None
    return _with_bagian_count(user)


def is_nim_taken(nim: str, exclude_id: int | None = None) -> bool:
    return any(user["nim"] == nim and user["id"] != exclude_id for user in _collection().all())


def is_email_taken(email: str, exclude_id: int | None = None) -> bool:
    return any(user["email"].lower() == email.lower() and user["id"] != exclude_id for user in _collection().all())


def create(kelompok_id: int, data: dict) -> dict:
    """Mendaftarkan pengguna baru yang belum aktif sampai ia membuat password sendiri."""
    user = _collection().add({"kelompok_id": kelompok_id, **data, "password_hash": None})
    return _with_bagian_count(user)


def update(user_id: int, data: dict) -> dict:
    return _with_bagian_count(_collection().update(user_id, data))


def delete(user_id: int) -> None:
    """Menghapus pengguna dan melepas bagian kerja serta centang persyaratan miliknya."""
    storage = get_storage()
    for bagian in storage.bagian_kerja.filter(pengguna_id=user_id):
        storage.bagian_kerja.update(bagian["id"], {"pengguna_id": None})
    for persyaratan in storage.persyaratan.filter(dicentang_oleh=user_id):
        storage.persyaratan.update(persyaratan["id"], {"dicentang_oleh": None})
    _collection().delete(user_id)
