"""Pengaturan CORS agar front-end dari origin lain dapat mengakses API."""

from flask import Flask, request


def init_cors(app: Flask) -> None:
    """Menambahkan header CORS pada respons untuk origin yang terdaftar di CORS_ORIGINS."""

    @app.after_request
    def add_cors_headers(response):
        origin = request.headers.get("Origin")
        allowed_origins = app.config["CORS_ORIGINS"]
        if origin and ("*" in allowed_origins or origin in allowed_origins):
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
            response.headers["Vary"] = "Origin"
        return response
