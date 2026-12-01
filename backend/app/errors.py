"""Penanganan error terpusat agar seluruh respons error berformat JSON yang seragam."""

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

PESAN_HTTP = {
    400: "Permintaan tidak valid.",
    404: "Endpoint tidak ditemukan.",
    405: "Metode HTTP tidak diizinkan untuk endpoint ini.",
}


class ApiError(Exception):
    """Error yang sengaja dilempar aplikasi beserta kode status HTTP-nya."""

    def __init__(self, pesan: str, status: int = 400):
        super().__init__(pesan)
        self.pesan = pesan
        self.status = status


class BelumMasuk(ApiError):
    """Request tidak membawa token yang valid (401)."""

    def __init__(self, pesan: str = "Silakan masuk terlebih dahulu."):
        super().__init__(pesan, 401)


class TidakDiizinkan(ApiError):
    """Pengguna tidak memiliki hak akses (403)."""

    def __init__(self, pesan: str = "Anda tidak memiliki akses untuk tindakan ini."):
        super().__init__(pesan, 403)


class TidakDitemukan(ApiError):
    """Data yang diminta tidak ada (404)."""

    def __init__(self, pesan: str = "Data tidak ditemukan."):
        super().__init__(pesan, 404)


def daftarkan_penanganan_error(app: Flask) -> None:
    """Mengubah seluruh error menjadi respons JSON berbentuk {"pesan": ...}."""

    @app.errorhandler(ApiError)
    def tangani_api_error(error: ApiError):
        return jsonify(pesan=error.pesan), error.status

    @app.errorhandler(HTTPException)
    def tangani_http_error(error: HTTPException):
        return jsonify(pesan=PESAN_HTTP.get(error.code, error.description)), error.code

    @app.errorhandler(Exception)
    def tangani_error_tak_terduga(error: Exception):
        app.logger.exception(error)
        return jsonify(pesan="Terjadi kesalahan pada server."), 500
