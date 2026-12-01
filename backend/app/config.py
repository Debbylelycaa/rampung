"""Pembacaan konfigurasi aplikasi dari environment variable."""

import os
from pathlib import Path

from dotenv import load_dotenv

DIREKTORI_BACKEND = Path(__file__).resolve().parent.parent

load_dotenv(DIREKTORI_BACKEND / ".env")


def _ambil_bool(nama: str, bawaan: bool) -> bool:
    """Membaca environment variable bernilai boolean."""
    nilai = os.getenv(nama)
    if nilai is None:
        return bawaan
    return nilai.strip().lower() in {"1", "true", "yes"}


def _ambil_daftar(nama: str, bawaan: str) -> list[str]:
    """Membaca environment variable berisi daftar yang dipisahkan koma."""
    return [item.strip() for item in os.getenv(nama, bawaan).split(",") if item.strip()]


def _ambil_path(nama: str, bawaan: str) -> str:
    """Membaca path berkas; path relatif dihitung dari folder backend."""
    path = Path(os.getenv(nama, bawaan))
    return str(path if path.is_absolute() else DIREKTORI_BACKEND / path)


def muat_konfigurasi() -> dict:
    """Menyusun konfigurasi Flask dari environment variable."""
    return {
        "APP_ENV": os.getenv("APP_ENV", "development"),
        "SECRET_KEY": os.getenv("SECRET_KEY", "kunci-pengembangan"),
        "DATABASE_PATH": _ambil_path("DATABASE_PATH", "instance/rampung.db"),
        "SEED_DATA_CONTOH": _ambil_bool("SEED_DATA_CONTOH", True),
        "CORS_ORIGINS": _ambil_daftar("CORS_ORIGINS", "http://localhost:5173"),
        "MASA_BERLAKU_TOKEN": int(os.getenv("MASA_BERLAKU_TOKEN", "86400")),
        "HOST": os.getenv("HOST", "127.0.0.1"),
        "PORT": int(os.getenv("PORT", "5000")),
    }
