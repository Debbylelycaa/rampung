"""Pendaftaran seluruh blueprint ke aplikasi."""

from flask import Flask

from . import auth, mata_kuliah, umum


def daftarkan_blueprint(app: Flask) -> None:
    for modul in (umum, auth, mata_kuliah):
        app.register_blueprint(modul.bp)
