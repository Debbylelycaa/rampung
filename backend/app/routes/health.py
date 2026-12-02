"""Endpoint pemeriksaan kesehatan server."""

from flask import Blueprint, jsonify

bp = Blueprint("health", __name__, url_prefix="/api")


@bp.get("/health")
def health():
    """Memeriksa bahwa server berjalan sekaligus menjadi health check load balancer."""
    return jsonify(status="ok")
