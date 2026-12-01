"""Endpoint kelola mata kuliah."""

from flask import Blueprint, g, jsonify

from ..errors import ApiError, TidakDitemukan
from ..keamanan import butuh_login, khusus_ketua
from ..repositories import mata_kuliah_repo
from ..utils.validasi import ambil_json, teks_wajib

bp = Blueprint("mata_kuliah", __name__, url_prefix="/api/mata-kuliah")


def _baca_form() -> dict:
    """Membaca dan memvalidasi isian form mata kuliah."""
    data = ambil_json()
    return {
        "nama": teks_wajib(data, "nama", "Nama mata kuliah"),
        "kode": teks_wajib(data, "kode", "Kode").upper(),
        "kelas": teks_wajib(data, "kelas", "Kelas"),
        "dosen": teks_wajib(data, "dosen", "Dosen pengampu"),
    }


def _pastikan_ada(mata_kuliah_id: int) -> None:
    if mata_kuliah_repo.cari(mata_kuliah_id, g.pengguna["kelompok_id"]) is None:
        raise TidakDitemukan("Mata kuliah tidak ditemukan.")


def _pastikan_kode_unik(kode: str, kecuali_id: int | None = None) -> None:
    if mata_kuliah_repo.kode_terpakai(g.pengguna["kelompok_id"], kode, kecuali_id):
        raise ApiError(f"Kode {kode} sudah dipakai mata kuliah lain.", 409)


@bp.get("")
@butuh_login
def daftar():
    return jsonify(data=mata_kuliah_repo.daftar(g.pengguna["kelompok_id"]))


@bp.post("")
@butuh_login
@khusus_ketua
def tambah():
    form = _baca_form()
    _pastikan_kode_unik(form["kode"])
    return jsonify(data=mata_kuliah_repo.tambah(g.pengguna["kelompok_id"], form)), 201


@bp.put("/<int:mata_kuliah_id>")
@butuh_login
@khusus_ketua
def ubah(mata_kuliah_id: int):
    _pastikan_ada(mata_kuliah_id)
    form = _baca_form()
    _pastikan_kode_unik(form["kode"], kecuali_id=mata_kuliah_id)
    return jsonify(data=mata_kuliah_repo.ubah(mata_kuliah_id, form))


@bp.delete("/<int:mata_kuliah_id>")
@butuh_login
@khusus_ketua
def hapus(mata_kuliah_id: int):
    """Menghapus mata kuliah beserta seluruh tugas di dalamnya."""
    _pastikan_ada(mata_kuliah_id)
    mata_kuliah_repo.hapus(mata_kuliah_id)
    return "", 204
