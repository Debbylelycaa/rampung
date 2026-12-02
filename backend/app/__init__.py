"""Application factory backend Rampung."""

from flask import Flask

from . import storage
from .config import load_config
from .cors import init_cors
from .errors import register_error_handlers
from .routes import register_blueprints


def create_app(config_overrides: dict | None = None) -> Flask:
    """Membuat dan merakit instance aplikasi Flask."""
    app = Flask(__name__)
    app.config.update(load_config())
    if config_overrides:
        app.config.update(config_overrides)

    # Mempertahankan urutan key JSON sesuai urutan penulisan.
    app.json.sort_keys = False

    storage.init_app(app)
    init_cors(app)
    register_error_handlers(app)
    register_blueprints(app)
    return app
