"""Pendaftaran seluruh blueprint ke aplikasi."""

from flask import Flask

from . import anggota, auth, health, mata_kuliah, tugas


def register_blueprints(app: Flask) -> None:
    for module in (health, auth, mata_kuliah, anggota, tugas):
        app.register_blueprint(module.bp)
