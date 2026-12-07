"""Endpoint kelola anggota kelompok."""

from flask import Blueprint, g, jsonify

from ..errors import ApiError, NotFound
from ..repositories import pengguna_repo
from ..security import ROLE_ANGGOTA, ROLE_KETUA, ketua_required, login_required
from ..utils.validation import get_json_body, required_choice, required_text

bp = Blueprint("anggota", __name__, url_prefix="/api/anggota")

ROLES = {ROLE_KETUA, ROLE_ANGGOTA}


def _parse_form() -> dict:
    """Membaca dan memvalidasi isian form anggota."""
    data = get_json_body()
    nim = required_text(data, "nim", "NIM")
    if not nim.isdigit():
        raise ApiError("NIM hanya boleh berisi angka.")
    email = required_text(data, "email", "Email").lower()
    if "@" not in email:
        raise ApiError("Format email tidak valid.")
    return {
        "nama": required_text(data, "nama", "Nama lengkap"),
        "nim": nim,
        "email": email,
        "peran": required_choice(data, "peran", "Role", ROLES),
    }


def _get_or_404(user_id: int) -> dict:
    user = pengguna_repo.get_in_kelompok(user_id, g.user["kelompok_id"])
    if user is None:
        raise NotFound("Anggota tidak ditemukan.")
    return user


def _ensure_unique(form: dict, exclude_id: int | None = None) -> None:
    """NIM dan email dipakai untuk login sehingga tidak boleh sama dengan akun lain."""
    if pengguna_repo.is_nim_taken(form["nim"], exclude_id):
        raise ApiError(f"NIM {form['nim']} sudah terdaftar.", 409)
    if pengguna_repo.is_email_taken(form["email"], exclude_id):
        raise ApiError(f"Email {form['email']} sudah terdaftar.", 409)


@bp.get("")
@login_required
def list_anggota():
    return jsonify(data=pengguna_repo.list_by_kelompok(g.user["kelompok_id"]))


@bp.post("")
@login_required
@ketua_required
def create_anggota():
    form = _parse_form()
    if form["peran"] != ROLE_ANGGOTA:
        raise ApiError("Anggota baru selalu terdaftar sebagai anggota. Peran ketua dapat diserahkan lewat menu edit.")
    _ensure_unique(form)
    return jsonify(data=pengguna_repo.create(g.user["kelompok_id"], form)), 201


@bp.put("/<int:user_id>")
@login_required
@ketua_required
def update_anggota(user_id: int):
    """Memperbarui data anggota.

    Satu kelompok hanya memiliki satu ketua. Jika ketua memilih role ketua untuk anggota lain,
    peran ketua diserahkan kepada anggota tersebut dan ketua lama otomatis menjadi anggota.
    """
    target = _get_or_404(user_id)
    form = _parse_form()
    is_self = user_id == g.user["id"]
    if is_self and form["peran"] != ROLE_KETUA:
        raise ApiError("Kamu tidak dapat mengubah role akunmu sendiri. Serahkan peran ketua lewat akun anggota lain.")

    is_transfer = not is_self and form["peran"] == ROLE_KETUA and target["peran"] != ROLE_KETUA
    if is_transfer and not target["akun_aktif"]:
        raise ApiError("Peran ketua hanya dapat diserahkan kepada anggota yang akunnya sudah aktif.")

    _ensure_unique(form, exclude_id=user_id)
    updated = pengguna_repo.update(user_id, form)
    if is_transfer:
        pengguna_repo.update(g.user["id"], {"peran": ROLE_ANGGOTA})
    return jsonify(data=updated)


@bp.delete("/<int:user_id>")
@login_required
@ketua_required
def delete_anggota(user_id: int):
    """Mengeluarkan anggota dari kelompok tanpa menghapus bagian kerja yang pernah ditugaskan padanya."""
    _get_or_404(user_id)
    if user_id == g.user["id"]:
        raise ApiError("Kamu tidak dapat menghapus akunmu sendiri.")
    pengguna_repo.delete(user_id)
    return "", 204
