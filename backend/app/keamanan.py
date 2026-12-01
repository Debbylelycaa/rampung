"""Autentikasi berbasis token dan dekorator hak akses."""

from functools import wraps

from flask import current_app, g, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from .errors import BelumMasuk, TidakDiizinkan
from .repositories import pengguna_repo

PERAN_KETUA = "ketua"
PERAN_ANGGOTA = "anggota"


def _serializer() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="token-masuk")


def buat_token(pengguna_id: int) -> str:
    """Membuat token yang berisi id pengguna."""
    return _serializer().dumps({"pengguna_id": pengguna_id})


def baca_token(token: str) -> int:
    """Memverifikasi token dan mengembalikan id pengguna di dalamnya."""
    try:
        isi = _serializer().loads(token, max_age=current_app.config["MASA_BERLAKU_TOKEN"])
    except SignatureExpired as error:
        raise BelumMasuk("Sesi telah berakhir. Silakan masuk kembali.") from error
    except BadSignature as error:
        raise BelumMasuk("Token tidak valid.") from error
    return isi["pengguna_id"]


def buat_hash_password(password: str) -> str:
    return generate_password_hash(password)


def cocokkan_password(password_hash: str | None, password: str) -> bool:
    """Memeriksa password, akun yang belum aktif (hash kosong) selalu ditolak."""
    return password_hash is not None and check_password_hash(password_hash, password)


def butuh_login(fungsi):
    """Dekorator memastikan request membawa token valid, lalu menyimpan pengguna di g.pengguna."""

    @wraps(fungsi)
    def pembungkus(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            raise BelumMasuk()
        pengguna = pengguna_repo.cari_berdasarkan_id(baca_token(header.removeprefix("Bearer ")))
        if pengguna is None:
            raise BelumMasuk("Akun tidak ditemukan.")
        g.pengguna = pengguna
        return fungsi(*args, **kwargs)

    return pembungkus


def khusus_ketua(fungsi):
    """Dekorator membatasi endpoint hanya untuk ketua."""

    @wraps(fungsi)
    def pembungkus(*args, **kwargs):
        if g.pengguna["peran"] != PERAN_KETUA:
            raise TidakDiizinkan("Hanya ketua kelompok yang dapat melakukan tindakan ini.")
        return fungsi(*args, **kwargs)

    return pembungkus
