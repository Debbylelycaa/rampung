"""Penanganan error terpusat agar seluruh respons error berformat JSON yang seragam."""

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

# Pesan berbahasa Indonesia untuk error HTTP yang umum terjadi.
HTTP_MESSAGES = {
    400: "Permintaan tidak valid.",
    404: "Endpoint tidak ditemukan.",
    405: "Metode HTTP tidak diizinkan untuk endpoint ini.",
}


class ApiError(Exception):
    """Error yang sengaja dilempar aplikasi beserta kode status HTTP-nya."""

    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.message = message
        self.status = status


class Unauthorized(ApiError):
    """Request tidak membawa token yang valid (401)."""

    def __init__(self, message: str = "Silakan login terlebih dahulu."):
        super().__init__(message, 401)


class Forbidden(ApiError):
    """Pengguna tidak memiliki hak akses (403)."""

    def __init__(self, message: str = "Anda tidak memiliki akses untuk tindakan ini."):
        super().__init__(message, 403)


class NotFound(ApiError):
    """Data yang diminta tidak ada (404)."""

    def __init__(self, message: str = "Data tidak ditemukan."):
        super().__init__(message, 404)


def register_error_handlers(app: Flask) -> None:
    """Mengubah seluruh error menjadi respons JSON yang berisi field message."""

    @app.errorhandler(ApiError)
    def handle_api_error(error: ApiError):
        return jsonify(message=error.message), error.status

    @app.errorhandler(HTTPException)
    def handle_http_error(error: HTTPException):
        return jsonify(message=HTTP_MESSAGES.get(error.code, error.description)), error.code

    @app.errorhandler(Exception)
    def handle_unexpected_error(error: Exception):
        app.logger.exception(error)
        return jsonify(message="Terjadi kesalahan pada server."), 500
