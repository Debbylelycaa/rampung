"""Application factory backend Rampung."""

from flask import Flask

from . import penyimpanan
from .config import muat_konfigurasi
from .routes import daftarkan_blueprint


def create_app(konfigurasi_tambahan: dict | None = None) -> Flask:
    """Membuat dan merakit instance aplikasi Flask.

    Nama create_app mengikuti konvensi Flask agar dikenali oleh perintah `flask`.
    """
    app = Flask(__name__)
    app.config.update(muat_konfigurasi())
    if konfigurasi_tambahan:
        app.config.update(konfigurasi_tambahan)

    # Mempertahankan urutan key JSON sesuai urutan penulisan.
    app.json.sort_keys = False

    penyimpanan.init_app(app)
    daftarkan_blueprint(app)
    return app
