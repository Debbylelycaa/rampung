"""Pendaftaran seluruh blueprint ke aplikasi."""

from flask import Flask

from . import umum


def daftarkan_blueprint(app: Flask) -> None:
    for modul in (umum,):
        app.register_blueprint(modul.bp)
