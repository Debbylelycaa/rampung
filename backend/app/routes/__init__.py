"""Pendaftaran seluruh blueprint ke aplikasi."""

from flask import Flask

from . import auth, health, mata_kuliah


def register_blueprints(app: Flask) -> None:
    for module in (health, auth, mata_kuliah):
        app.register_blueprint(module.bp)
