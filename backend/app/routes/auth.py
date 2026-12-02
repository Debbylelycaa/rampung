"""Endpoint autentikasi untuk login, aktivasi akun, dan data pengguna yang sedang login."""

from flask import Blueprint, g, jsonify

from ..errors import ApiError
from ..repositories import pengguna_repo
from ..security import check_password, create_token, hash_password, login_required
from ..utils.validation import get_json_body, required_text

bp = Blueprint("auth", __name__, url_prefix="/api/auth")

MIN_PASSWORD_LENGTH = 8


@bp.post("/login")
def login():
    data = get_json_body()
    identifier = required_text(data, "identitas", "NIM atau email")
    password = required_text(data, "password", "Password")

    user = pengguna_repo.find_by_identifier(identifier)
    if user is None or not check_password(user["password_hash"], password):
        raise ApiError("NIM/email atau password salah.", 401)

    return jsonify(data={"token": create_token(user["id"]), "user": pengguna_repo.to_public(user)})

def _find_inactive_user(data: dict) -> dict:
    """Mencari akun yang NIM dan email-nya cocok serta belum diaktifkan."""
    nim = required_text(data, "nim", "NIM")
    email = required_text(data, "email", "Email")
    user = pengguna_repo.find_for_activation(nim, email)
    if user is None:
        raise ApiError("NIM dan email belum didaftarkan oleh ketua kelompok.", 404)
    if user["password_hash"] is not None:
        raise ApiError("Akun ini sudah aktif. Silakan login.", 409)
    return user


@bp.post("/activate/check")
def check_activation():
    """Memeriksa NIM dan email sebelum aktivasi lalu mengembalikan nama pemilik akun.

    Nama hanya dikirim jika NIM dan email cocok sekaligus agar data anggota tidak dapat ditebak dari NIM saja.
    """
    user = _find_inactive_user(get_json_body())
    return jsonify(data={"nama": user["nama"]})


@bp.post("/activate")
def activate():
    """Anggota yang sudah didaftarkan ketua membuat password untuk akunnya."""
    data = get_json_body()
    user = _find_inactive_user(data)
    password = required_text(data, "password", "Password")
    if len(password) < MIN_PASSWORD_LENGTH:
        raise ApiError(f"Password minimal {MIN_PASSWORD_LENGTH} karakter.")

    pengguna_repo.set_password_hash(user["id"], hash_password(password))
    return jsonify(data={"message": "Akun berhasil diaktifkan. Silakan login."})

@bp.get("/me")
@login_required
def current_user():
    return jsonify(data=g.user)
