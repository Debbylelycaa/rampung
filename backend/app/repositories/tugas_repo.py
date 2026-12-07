"""Akses data tugas beserta ringkasan progres pembagian kerjanya."""

from ..storage import get_storage


def _progress(tugas_id: int) -> dict:
    """Menghitung progres bagian kerja dan persyaratan serta status tugas.

    Status siap jika seluruh bagian selesai dan seluruh persyaratan terpenuhi, sedang jika ada
    bagian yang sudah dikerjakan, dan belum jika belum ada bagian yang dikerjakan.
    """
    storage = get_storage()
    parts = storage.bagian_kerja.filter(tugas_id=tugas_id)
    requirements = storage.persyaratan.filter(tugas_id=tugas_id)
    done = sum(part["status"] == "selesai" for part in parts)
    fulfilled = sum(item["terpenuhi"] for item in requirements)
    started = any(part["status"] in ("sedang", "selesai") for part in parts)
    if parts and done == len(parts) and fulfilled == len(requirements):
        status = "siap"
    elif started:
        status = "sedang"
    else:
        status = "belum"
    return {
        "bagian_selesai": done,
        "bagian_total": len(parts),
        "persyaratan_terpenuhi": fulfilled,
        "persyaratan_total": len(requirements),
        "status": status,
    }


def _with_summary(tugas: dict) -> dict:
    mata_kuliah = get_storage().mata_kuliah.get(tugas["mata_kuliah_id"])
    return {**tugas, "mata_kuliah_nama": mata_kuliah["nama"] if mata_kuliah else "", **_progress(tugas["id"])}


def list_by_kelompok(kelompok_id: int) -> list[dict]:
    """Mengembalikan seluruh tugas kelompok, diurutkan dari deadline terdekat."""
    items = get_storage().tugas.filter(kelompok_id=kelompok_id)
    return [_with_summary(item) for item in sorted(items, key=lambda item: (item["deadline"], item["judul"].lower()))]


def get(tugas_id: int, kelompok_id: int) -> dict | None:
    """Mengembalikan tugas hanya jika dimiliki oleh kelompok yang sama."""
    tugas = get_storage().tugas.get(tugas_id)
    if tugas is None or tugas["kelompok_id"] != kelompok_id:
        return None
    return _with_summary(tugas)


def create(kelompok_id: int, data: dict) -> dict:
    return _with_summary(get_storage().tugas.add({"kelompok_id": kelompok_id, **data}))


def update(tugas_id: int, data: dict) -> dict:
    return _with_summary(get_storage().tugas.update(tugas_id, data))


def delete(tugas_id: int) -> None:
    """Menghapus tugas beserta persyaratan dan bagian kerjanya."""
    storage = get_storage()
    for persyaratan in storage.persyaratan.filter(tugas_id=tugas_id):
        storage.persyaratan.delete(persyaratan["id"])
    for bagian in storage.bagian_kerja.filter(tugas_id=tugas_id):
        storage.bagian_kerja.delete(bagian["id"])
    storage.tugas.delete(tugas_id)


def _user_summary(user_id: int | None) -> dict | None:
    user = get_storage().pengguna.get(user_id) if user_id else None
    if user is None:
        return None
    return {"id": user["id"], "nama": user["nama"], "nim": user["nim"], "peran": user["peran"]}


def get_detail(tugas_id: int, kelompok_id: int) -> dict | None:
    """Mengembalikan tugas beserta persyaratan, pembagian kerja, dan jumlah anggota kelompok."""
    tugas = get(tugas_id, kelompok_id)
    if tugas is None:
        return None
    storage = get_storage()
    requirements = sorted(storage.persyaratan.filter(tugas_id=tugas_id), key=lambda item: item["id"])
    parts = sorted(storage.bagian_kerja.filter(tugas_id=tugas_id), key=lambda item: item["id"])
    return {
        **tugas,
        "jumlah_anggota": len(storage.pengguna.filter(kelompok_id=kelompok_id)),
        "persyaratan": [{**item, "pencentang": _user_summary(item["dicentang_oleh"])} for item in requirements],
        "bagian_kerja": [{**part, "pengguna": _user_summary(part["pengguna_id"])} for part in parts],
    }


def readiness(tugas_id: int, kelompok_id: int) -> dict | None:
    """Memeriksa kesiapan pengumpulan dan menyusun daftar hal yang belum selesai."""
    detail = get_detail(tugas_id, kelompok_id)
    if detail is None:
        return None
    issues = [
        f"Persyaratan \"{item['deskripsi']}\" belum terpenuhi"
        for item in detail["persyaratan"]
        if not item["terpenuhi"]
    ]
    if not detail["bagian_kerja"]:
        issues.append("Pembagian kerja belum dibuat")
    for part in detail["bagian_kerja"]:
        if part["status"] == "selesai":
            continue
        if part["pengguna"] is None:
            issues.append(f"{part['judul']} belum ditugaskan kepada anggota")
        else:
            state = "masih dikerjakan" if part["status"] == "sedang" else "belum dikerjakan"
            issues.append(f"{part['judul']} ({part['pengguna']['nama']}) {state}")
    return {
        "siap": not issues,
        "persyaratan": {"terpenuhi": detail["persyaratan_terpenuhi"], "total": detail["persyaratan_total"]},
        "bagian_kerja": {"selesai": detail["bagian_selesai"], "total": detail["bagian_total"]},
        "kendala": issues,
    }


def parts_for_user(user_id: int, kelompok_id: int) -> list[dict]:
    """Mengembalikan bagian kerja milik pengguna beserta tugasnya, diurutkan dari deadline terdekat."""
    tugas_by_id = {item["id"]: item for item in list_by_kelompok(kelompok_id)}
    parts = [
        {**part, "tugas": tugas_by_id[part["tugas_id"]]}
        for part in get_storage().bagian_kerja.filter(pengguna_id=user_id)
        if part["tugas_id"] in tugas_by_id
    ]
    return sorted(parts, key=lambda part: (part["tugas"]["deadline"], part["id"]))
