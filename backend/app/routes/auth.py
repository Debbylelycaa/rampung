"""Endpoint autentikasi."""

from flask import Blueprint, g, jsonify

from ..errors import ApiError
from ..keamanan import buat_hash_password, buat_token, butuh_login, cocokkan_password
from ..repositories import pengguna_repo
from ..utils.validasi import ambil_json, teks_wajib

bp = Blueprint("auth", __name__, url_prefix="/api/auth")

PANJANG_MINIMAL_PASSWORD = 8


@bp.post("/masuk")
def masuk():
    data = ambil_json()
    identitas = teks_wajib(data, "identitas", "NIM atau email")
    password = teks_wajib(data, "password", "Password")

    pengguna = pengguna_repo.cari_berdasarkan_identitas(identitas)
    if pengguna is None or not cocokkan_password(pengguna["password_hash"], password):
        raise ApiError("NIM/email atau password salah.", 401)

    return jsonify(
        data={
            "token": buat_token(pengguna["id"]),
            "pengguna": pengguna_repo.ke_publik(pengguna),
        }
    )


@bp.post("/aktivasi")
def aktivasi():
    """Anggota yang sudah didaftarkan ketua membuat password untuk akunnya."""
    data = ambil_json()
    nim = teks_wajib(data, "nim", "NIM")
    email = teks_wajib(data, "email", "Email")
    password = teks_wajib(data, "password", "Password")
    if len(password) < PANJANG_MINIMAL_PASSWORD:
        raise ApiError(f"Password minimal {PANJANG_MINIMAL_PASSWORD} karakter.")

    pengguna = pengguna_repo.cari_untuk_aktivasi(nim, email)
    if pengguna is None:
        raise ApiError("NIM dan email belum didaftarkan oleh ketua kelompok.", 404)
    if pengguna["password_hash"] is not None:
        raise ApiError("Akun ini sudah aktif. Silakan masuk.", 409)

    pengguna_repo.atur_password(pengguna["id"], buat_hash_password(password))
    return jsonify(data={"pesan": "Akun berhasil diaktifkan. Silakan masuk."})


@bp.get("/saya")
@butuh_login
def pengguna_aktif():
    return jsonify(data=g.pengguna)
