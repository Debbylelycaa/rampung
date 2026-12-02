"""Pembacaan konfigurasi aplikasi dari environment variable."""

import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BACKEND_DIR / ".env")


def _get_list(name: str, default: str) -> list[str]:
    """Membaca environment variable berisi daftar yang dipisahkan koma."""
    return [item.strip() for item in os.getenv(name, default).split(",") if item.strip()]


def load_config() -> dict:
    """Menyusun konfigurasi Flask dari environment variable."""
    return {
        "APP_ENV": os.getenv("APP_ENV", "development"),
        "SECRET_KEY": os.getenv("SECRET_KEY", "kunci-pengembangan"),
        "CORS_ORIGINS": _get_list("CORS_ORIGINS", "http://localhost:5173"),
        "TOKEN_MAX_AGE": int(os.getenv("TOKEN_MAX_AGE", "86400")),
        "HOST": os.getenv("HOST", "127.0.0.1"),
        "PORT": int(os.getenv("PORT", "5000")),
    }
