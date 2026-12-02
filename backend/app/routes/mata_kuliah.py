"""Endpoint kelola mata kuliah."""

from flask import Blueprint, g, jsonify

from ..errors import ApiError, NotFound
from ..repositories import mata_kuliah_repo
from ..security import ketua_required, login_required
from ..utils.validation import get_json_body, required_text

bp = Blueprint("mata_kuliah", __name__, url_prefix="/api/mata-kuliah")


def _parse_form() -> dict:
    """Membaca dan memvalidasi isian form mata kuliah."""
    data = get_json_body()
    return {
        "nama": required_text(data, "nama", "Nama mata kuliah"),
        "kode": required_text(data, "kode", "Kode").upper(),
        "kelas": required_text(data, "kelas", "Kelas"),
        "dosen": required_text(data, "dosen", "Dosen pengampu"),
    }


def _ensure_exists(mata_kuliah_id: int) -> None:
    if mata_kuliah_repo.get(mata_kuliah_id, g.user["kelompok_id"]) is None:
        raise NotFound("Mata kuliah tidak ditemukan.")


def _ensure_unique_kode(kode: str, exclude_id: int | None = None) -> None:
    if mata_kuliah_repo.is_kode_taken(g.user["kelompok_id"], kode, exclude_id):
        raise ApiError(f"Kode {kode} sudah dipakai mata kuliah lain.", 409)


@bp.get("")
@login_required
def list_mata_kuliah():
    return jsonify(data=mata_kuliah_repo.list_by_kelompok(g.user["kelompok_id"]))


@bp.post("")
@login_required
@ketua_required
def create_mata_kuliah():
    form = _parse_form()
    _ensure_unique_kode(form["kode"])
    return jsonify(data=mata_kuliah_repo.create(g.user["kelompok_id"], form)), 201


@bp.put("/<int:mata_kuliah_id>")
@login_required
@ketua_required
def update_mata_kuliah(mata_kuliah_id: int):
    _ensure_exists(mata_kuliah_id)
    form = _parse_form()
    _ensure_unique_kode(form["kode"], exclude_id=mata_kuliah_id)
    return jsonify(data=mata_kuliah_repo.update(mata_kuliah_id, form))


@bp.delete("/<int:mata_kuliah_id>")
@login_required
@ketua_required
def delete_mata_kuliah(mata_kuliah_id: int):
    """Menghapus mata kuliah beserta seluruh tugas di dalamnya."""
    _ensure_exists(mata_kuliah_id)
    mata_kuliah_repo.delete(mata_kuliah_id)
    return "", 204
