"""Fungsi bantu untuk membaca dan memvalidasi body request JSON."""

from datetime import date

from flask import request

from ..errors import ApiError


def get_json_body() -> dict:
    """Mengambil body JSON dari request dan menganggap body kosong sebagai dictionary kosong."""
    data = request.get_json(silent=True)
    if data is None:
        return {}
    if not isinstance(data, dict):
        raise ApiError("Format data harus berupa objek JSON.")
    return data


def required_text(data: dict, field: str, label: str) -> str:
    """Mengambil field teks yang wajib diisi tanpa spasi di awal dan akhir."""
    value = str(data.get(field) or "").strip()
    if not value:
        raise ApiError(f"{label} wajib diisi.")
    return value


def optional_text(data: dict, field: str) -> str:
    """Mengambil field teks yang boleh dikosongkan."""
    return str(data.get(field) or "").strip()


def required_choice(data: dict, field: str, label: str, choices: set[str]) -> str:
    """Mengambil field yang nilainya harus salah satu dari pilihan yang tersedia."""
    value = required_text(data, field, label)
    if value not in choices:
        raise ApiError(f"{label} harus salah satu dari {', '.join(sorted(choices))}.")
    return value


def required_date(data: dict, field: str, label: str) -> str:
    """Mengambil field tanggal berformat YYYY-MM-DD."""
    value = required_text(data, field, label)
    try:
        date.fromisoformat(value)
    except ValueError as error:
        raise ApiError(f"{label} harus berformat YYYY-MM-DD.") from error
    return value


def required_int(data: dict, field: str, label: str) -> int:
    """Mengambil field bilangan bulat."""
    try:
        return int(data.get(field))
    except (TypeError, ValueError) as error:
        raise ApiError(f"{label} wajib diisi dengan angka.") from error
