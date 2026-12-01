"""Pendaftaran seluruh blueprint ke aplikasi."""

from flask import Flask

from . import auth, umum


def daftarkan_blueprint(app: Flask) -> None:
    for modul in (umum, auth):
        app.register_blueprint(modul.bp)
