"""Endpoint kelola tugas."""

from datetime import date

from flask import Blueprint, g, jsonify

from ..errors import ApiError, NotFound
from ..repositories import mata_kuliah_repo, tugas_repo
from ..security import ketua_required, login_required
from ..utils.validation import get_json_body, optional_text, required_choice, required_date, required_int, required_text

bp = Blueprint("tugas", __name__, url_prefix="/api/tugas")

FORMAT_FILES = {".docx", ".pdf", ".pptx", ".xlsx", ".zip"}
TIPE_TUGAS = {"kelompok", "individu"}


def _parse_form() -> dict:
    """Membaca dan memvalidasi isian form tugas."""
    data = get_json_body()
    mata_kuliah_id = required_int(data, "mata_kuliah_id", "Mata kuliah")
    if mata_kuliah_repo.get(mata_kuliah_id, g.user["kelompok_id"]) is None:
        raise ApiError("Mata kuliah tidak ditemukan.")
    return {
        "mata_kuliah_id": mata_kuliah_id,
        "judul": required_text(data, "judul", "Judul tugas"),
        "deadline": required_date(data, "deadline", "Deadline"),
        "format_file": required_choice(data, "format_file", "Format file", FORMAT_FILES),
        "tipe": required_choice(data, "tipe", "Tipe tugas", TIPE_TUGAS),
        "deskripsi": optional_text(data, "deskripsi"),
    }


def _get_or_404(tugas_id: int) -> dict:
    tugas = tugas_repo.get(tugas_id, g.user["kelompok_id"])
    if tugas is None:
        raise NotFound("Tugas tidak ditemukan.")
    return tugas


@bp.get("")
@login_required
def list_tugas():
    return jsonify(data=tugas_repo.list_by_kelompok(g.user["kelompok_id"]))


@bp.post("")
@login_required
@ketua_required
def create_tugas():
    form = _parse_form()
    if form["deadline"] < date.today().isoformat():
        raise ApiError("Deadline tidak boleh sebelum hari ini.")
    return jsonify(data=tugas_repo.create(g.user["kelompok_id"], form)), 201


@bp.put("/<int:tugas_id>")
@login_required
@ketua_required
def update_tugas(tugas_id: int):
    _get_or_404(tugas_id)
    return jsonify(data=tugas_repo.update(tugas_id, _parse_form()))


@bp.delete("/<int:tugas_id>")
@login_required
@ketua_required
def delete_tugas(tugas_id: int):
    """Menghapus tugas beserta persyaratan dan pembagian kerjanya."""
    _get_or_404(tugas_id)
    tugas_repo.delete(tugas_id)
    return "", 204
