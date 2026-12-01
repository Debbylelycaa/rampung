"""Pengaturan CORS agar front-end dari origin lain dapat mengakses API."""

from flask import Flask, request


def aktifkan_cors(app: Flask) -> None:
    """Menambahkan header CORS pada respons untuk origin yang terdaftar di CORS_ORIGINS."""

    @app.after_request
    def tambahkan_header_cors(respons):
        origin = request.headers.get("Origin")
        origin_diizinkan = app.config["CORS_ORIGINS"]
        if origin and ("*" in origin_diizinkan or origin in origin_diizinkan):
            respons.headers["Access-Control-Allow-Origin"] = origin
            respons.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            respons.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
            respons.headers["Vary"] = "Origin"
        return respons
