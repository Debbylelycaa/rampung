"""Fungsi bantu untuk membaca dan memvalidasi body request JSON."""

from datetime import date

from flask import request

from ..errors import ApiError


def ambil_json() -> dict:
    """Mengambil body JSON dari request dan menganggap body kosong sebagai dictionary kosong."""
    data = request.get_json(silent=True)
    if data is None:
        return {}
    if not isinstance(data, dict):
        raise ApiError("Format data harus berupa objek JSON.")
    return data


def teks_wajib(data: dict, nama_field: str, label: str) -> str:
    """Mengambil field teks yang wajib diisi tanpa spasi di awal dan akhir."""
    nilai = str(data.get(nama_field) or "").strip()
    if not nilai:
        raise ApiError(f"{label} wajib diisi.")
    return nilai


def teks_opsional(data: dict, nama_field: str) -> str:
    """Mengambil field teks yang boleh dikosongkan."""
    return str(data.get(nama_field) or "").strip()


def pilihan_wajib(data: dict, nama_field: str, label: str, pilihan: set[str]) -> str:
    """Mengambil field yang nilainya harus salah satu dari pilihan yang tersedia."""
    nilai = teks_wajib(data, nama_field, label)
    if nilai not in pilihan:
        raise ApiError(f"{label} harus salah satu dari: {', '.join(sorted(pilihan))}.")
    return nilai


def tanggal_wajib(data: dict, nama_field: str, label: str) -> str:
    """Mengambil field tanggal berformat YYYY-MM-DD."""
    nilai = teks_wajib(data, nama_field, label)
    try:
        date.fromisoformat(nilai)
    except ValueError as error:
        raise ApiError(f"{label} harus berformat YYYY-MM-DD.") from error
    return nilai


def bilangan_wajib(data: dict, nama_field: str, label: str) -> int:
    """Mengambil field bilangan bulat."""
    try:
        return int(data.get(nama_field))
    except (TypeError, ValueError) as error:
        raise ApiError(f"{label} wajib diisi dengan angka.") from error
