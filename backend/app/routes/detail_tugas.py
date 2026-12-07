"""Endpoint detail tugas, persyaratan pengumpulan, pembagian kerja, dan pengecekan kesiapan."""

from flask import Blueprint, g, jsonify

from ..errors import ApiError, Forbidden, NotFound
from ..repositories import bagian_kerja_repo, pengguna_repo, persyaratan_repo, tugas_repo
from ..security import ROLE_KETUA, ketua_required, login_required
from ..utils.validation import get_json_body, required_choice, required_text

bp = Blueprint("detail_tugas", __name__, url_prefix="/api")

STATUS_BAGIAN = {"belum", "sedang", "selesai"}


def _ensure_tugas(tugas_id: int) -> None:
    if tugas_repo.get(tugas_id, g.user["kelompok_id"]) is None:
        raise NotFound("Tugas tidak ditemukan.")


def _get_persyaratan(persyaratan_id: int) -> dict:
    persyaratan, tugas = persyaratan_repo.get_with_tugas(persyaratan_id)
    if persyaratan is None or tugas is None or tugas["kelompok_id"] != g.user["kelompok_id"]:
        raise NotFound("Persyaratan tidak ditemukan.")
    return persyaratan


def _get_bagian(bagian_id: int) -> dict:
    bagian, tugas = bagian_kerja_repo.get_with_tugas(bagian_id)
    if bagian is None or tugas is None or tugas["kelompok_id"] != g.user["kelompok_id"]:
        raise NotFound("Bagian kerja tidak ditemukan.")
    return bagian


def _parse_bagian_form() -> dict:
    """Membaca isian pembagian kerja dan memastikan anggota berada di kelompok yang sama."""
    data = get_json_body()
    pengguna_id = data.get("pengguna_id")
    try:
        pengguna_id = int(pengguna_id)
    except (TypeError, ValueError) as error:
        raise ApiError("Pilih anggota yang mengerjakan.") from error
    if pengguna_repo.get_in_kelompok(pengguna_id, g.user["kelompok_id"]) is None:
        raise ApiError("Anggota tidak ditemukan di kelompok ini.")
    return {
        "pengguna_id": pengguna_id,
        "judul": required_text(data, "judul", "Pekerjaan"),
        "status": required_choice(data, "status", "Progres", STATUS_BAGIAN),
    }


@bp.get("/tugas/<int:tugas_id>")
@login_required
def get_tugas_detail(tugas_id: int):
    detail = tugas_repo.get_detail(tugas_id, g.user["kelompok_id"])
    if detail is None:
        raise NotFound("Tugas tidak ditemukan.")
    return jsonify(data=detail)


@bp.get("/tugas/<int:tugas_id>/kesiapan")
@login_required
def get_readiness(tugas_id: int):
    result = tugas_repo.readiness(tugas_id, g.user["kelompok_id"])
    if result is None:
        raise NotFound("Tugas tidak ditemukan.")
    return jsonify(data=result)


@bp.post("/tugas/<int:tugas_id>/persyaratan")
@login_required
@ketua_required
def create_persyaratan(tugas_id: int):
    _ensure_tugas(tugas_id)
    deskripsi = required_text(get_json_body(), "deskripsi", "Persyaratan")
    return jsonify(data=persyaratan_repo.create(tugas_id, deskripsi)), 201


@bp.put("/persyaratan/<int:persyaratan_id>")
@login_required
@ketua_required
def update_persyaratan(persyaratan_id: int):
    _get_persyaratan(persyaratan_id)
    deskripsi = required_text(get_json_body(), "deskripsi", "Persyaratan")
    return jsonify(data=persyaratan_repo.update(persyaratan_id, {"deskripsi": deskripsi}))


@bp.patch("/persyaratan/<int:persyaratan_id>/centang")
@login_required
def check_persyaratan(persyaratan_id: int):
    """Seluruh anggota kelompok dapat mencentang persyaratan dan namanya dicatat sebagai pencentang."""
    _get_persyaratan(persyaratan_id)
    terpenuhi = get_json_body().get("terpenuhi")
    if not isinstance(terpenuhi, bool):
        raise ApiError("Status centang harus bernilai true atau false.")
    changes = {"terpenuhi": terpenuhi, "dicentang_oleh": g.user["id"] if terpenuhi else None}
    return jsonify(data=persyaratan_repo.update(persyaratan_id, changes))


@bp.delete("/persyaratan/<int:persyaratan_id>")
@login_required
@ketua_required
def delete_persyaratan(persyaratan_id: int):
    _get_persyaratan(persyaratan_id)
    persyaratan_repo.delete(persyaratan_id)
    return "", 204


@bp.post("/tugas/<int:tugas_id>/bagian-kerja")
@login_required
@ketua_required
def create_bagian(tugas_id: int):
    _ensure_tugas(tugas_id)
    return jsonify(data=bagian_kerja_repo.create(tugas_id, _parse_bagian_form())), 201


@bp.put("/bagian-kerja/<int:bagian_id>")
@login_required
@ketua_required
def update_bagian(bagian_id: int):
    _get_bagian(bagian_id)
    return jsonify(data=bagian_kerja_repo.update(bagian_id, _parse_bagian_form()))


@bp.patch("/bagian-kerja/<int:bagian_id>/status")
@login_required
def update_bagian_status(bagian_id: int):
    """Progres bagian kerja dapat diperbarui oleh anggota yang mengerjakannya atau oleh ketua."""
    bagian = _get_bagian(bagian_id)
    if g.user["peran"] != ROLE_KETUA and bagian["pengguna_id"] != g.user["id"]:
        raise Forbidden("Kamu hanya dapat memperbarui progres bagian kerjamu sendiri.")
    status = required_choice(get_json_body(), "status", "Progres", STATUS_BAGIAN)
    return jsonify(data=bagian_kerja_repo.update(bagian_id, {"status": status}))


@bp.delete("/bagian-kerja/<int:bagian_id>")
@login_required
@ketua_required
def delete_bagian(bagian_id: int):
    _get_bagian(bagian_id)
    bagian_kerja_repo.delete(bagian_id)
    return "", 204
