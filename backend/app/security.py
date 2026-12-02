"""Autentikasi berbasis token dan dekorator hak akses."""

from functools import wraps

from flask import current_app, g, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from .errors import Forbidden, Unauthorized
from .repositories import pengguna_repo

ROLE_KETUA = "ketua"
ROLE_ANGGOTA = "anggota"


def _serializer() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="login-token")


def create_token(user_id: int) -> str:
    """Membuat token bertanda tangan yang berisi id pengguna."""
    return _serializer().dumps({"user_id": user_id})


def verify_token(token: str) -> int:
    """Memverifikasi token dan mengembalikan id pengguna di dalamnya."""
    try:
        payload = _serializer().loads(token, max_age=current_app.config["TOKEN_MAX_AGE"])
    except SignatureExpired as error:
        raise Unauthorized("Sesi telah berakhir. Silakan login kembali.") from error
    except BadSignature as error:
        raise Unauthorized("Token tidak valid.") from error
    return payload["user_id"]


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def check_password(password_hash: str | None, password: str) -> bool:
    """Memeriksa password dan selalu menolak akun yang belum aktif."""
    return password_hash is not None and check_password_hash(password_hash, password)


def login_required(view):
    """Dekorator yang memastikan request membawa token valid lalu menyimpan pengguna di g.user."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            raise Unauthorized()
        user = pengguna_repo.get_by_id(verify_token(header.removeprefix("Bearer ")))
        if user is None:
            raise Unauthorized("Akun tidak ditemukan.")
        g.user = user
        return view(*args, **kwargs)

    return wrapper


def ketua_required(view):
    """Dekorator yang membatasi endpoint hanya untuk ketua dan dipasang setelah login_required."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        if g.user["peran"] != ROLE_KETUA:
            raise Forbidden("Hanya ketua kelompok yang dapat melakukan tindakan ini.")
        return view(*args, **kwargs)

    return wrapper
