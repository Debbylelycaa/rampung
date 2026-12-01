"""Pembacaan konfigurasi aplikasi dari environment variable."""

import os
from pathlib import Path

from dotenv import load_dotenv

DIREKTORI_BACKEND = Path(__file__).resolve().parent.parent

load_dotenv(DIREKTORI_BACKEND / ".env")


def _ambil_daftar(nama: str, bawaan: str) -> list[str]:
    """Membaca environment variable berisi daftar yang dipisahkan koma."""
    return [item.strip() for item in os.getenv(nama, bawaan).split(",") if item.strip()]


def muat_konfigurasi() -> dict:
    """Menyusun konfigurasi Flask dari environment variable."""
    return {
        "APP_ENV": os.getenv("APP_ENV", "development"),
        "SECRET_KEY": os.getenv("SECRET_KEY", "kunci-pengembangan"),
        "CORS_ORIGINS": _ambil_daftar("CORS_ORIGINS", "http://localhost:5173"),
        "MASA_BERLAKU_TOKEN": int(os.getenv("MASA_BERLAKU_TOKEN", "86400")),
        "HOST": os.getenv("HOST", "127.0.0.1"),
        "PORT": int(os.getenv("PORT", "5000")),
    }
