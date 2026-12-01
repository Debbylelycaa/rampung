"""Akses data pengguna (ketua dan anggota kelompok)."""

from ..penyimpanan import ambil_penyimpanan


def _koleksi():
    return ambil_penyimpanan().pengguna


def ke_publik(pengguna: dict) -> dict:
    """Menghapus password_hash dan menambahkan status aktivasi akun."""
    data = {kunci: nilai for kunci, nilai in pengguna.items() if kunci != "password_hash"}
    data["akun_aktif"] = pengguna["password_hash"] is not None
    return data


def cari_berdasarkan_id(pengguna_id: int) -> dict | None:
    """Mengembalikan data pengguna tanpa password_hash."""
    pengguna = _koleksi().cari(pengguna_id)
    return ke_publik(pengguna) if pengguna else None


def cari_berdasarkan_identitas(identitas: str) -> dict | None:
    """Mencari pengguna berdasarkan NIM atau email, termasuk password_hash untuk verifikasi."""
    identitas = identitas.strip().lower()
    for pengguna in _koleksi().semua():
        if identitas in (pengguna["nim"], pengguna["email"].lower()):
            return pengguna
    return None


def cari_untuk_aktivasi(nim: str, email: str) -> dict | None:
    """Mencari pengguna yang NIM dan email-nya cocok sekaligus."""
    for pengguna in _koleksi().saring(nim=nim.strip()):
        if pengguna["email"].lower() == email.strip().lower():
            return pengguna
    return None


def atur_password(pengguna_id: int, password_hash: str) -> None:
    _koleksi().ubah(pengguna_id, {"password_hash": password_hash})
