"""Endpoint umum yang tidak memerlukan autentikasi."""

from flask import Blueprint, jsonify

bp = Blueprint("umum", __name__, url_prefix="/api")


@bp.get("/health")
def health():
    """Memeriksa bahwa server berjalan sekaligus menjadi health check load balancer."""
    return jsonify(status="ok")
