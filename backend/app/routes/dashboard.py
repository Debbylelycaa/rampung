"""Endpoint ringkasan dashboard ketua dan anggota."""

from flask import Blueprint, g, jsonify

from ..repositories import mata_kuliah_repo, pengguna_repo, tugas_repo
from ..security import login_required

bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@bp.get("")
@login_required
def get_dashboard():
    """Mengumpulkan data dashboard dalam satu permintaan.

    Tugas fokus adalah tugas belum siap dengan deadline paling dekat. Jika semua tugas sudah siap,
    tugas dengan deadline paling dekat yang dipakai.
    """
    kelompok_id = g.user["kelompok_id"]
    tugas = tugas_repo.list_by_kelompok(kelompok_id)
    pending = [item for item in tugas if item["status"] != "siap"]
    fokus = (pending or tugas or [None])[0]

    return jsonify(
        data={
            "tugas": tugas,
            "jumlah_mata_kuliah": len(mata_kuliah_repo.list_by_kelompok(kelompok_id)),
            "anggota": pengguna_repo.list_by_kelompok(kelompok_id),
            "fokus": tugas_repo.get_detail(fokus["id"], kelompok_id) if fokus else None,
            "pekerjaan_saya": tugas_repo.parts_for_user(g.user["id"], kelompok_id),
        }
    )
