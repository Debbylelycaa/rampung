"""Pendaftaran seluruh blueprint ke aplikasi."""

from flask import Flask

from . import anggota, auth, dashboard, detail_tugas, health, mata_kuliah, tugas


def register_blueprints(app: Flask) -> None:
    for module in (health, auth, dashboard, mata_kuliah, anggota, tugas, detail_tugas):
        app.register_blueprint(module.bp)
