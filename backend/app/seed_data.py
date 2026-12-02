"""Data awal aplikasi yang ditulis langsung di kode (hardcoded).

Deadline dihitung relatif terhadap tanggal hari ini agar data contoh selalu aktif.
Akun yang sudah aktif menggunakan password rampung123.
"""

from datetime import date, timedelta

from werkzeug.security import generate_password_hash

SAMPLE_PASSWORD = "rampung123"


def _days_from_today(days: int) -> str:
    """Mengembalikan tanggal berformat YYYY-MM-DD yang berjarak sekian hari dari hari ini."""
    return (date.today() + timedelta(days=days)).isoformat()


def build_seed_data() -> dict[str, list[dict]]:
    """Menyusun seluruh data awal per entitas."""
    password_hash = generate_password_hash(SAMPLE_PASSWORD)

    return {
        "kelompok": [
            {"id": 1, "nama": "Gerobak Redbull"},
        ],
        # Kolom password_hash bernilai None untuk akun yang belum diaktifkan.
        "pengguna": [
            {"id": 1, "kelompok_id": 1, "nama": "Dira", "nim": "1030125001",
             "email": "dira@student.telkomuniversity.ac.id", "password_hash": password_hash, "peran": "ketua"},
            {"id": 2, "kelompok_id": 1, "nama": "Andi", "nim": "1030124002",
             "email": "andi@student.telkomuniversity.ac.id", "password_hash": password_hash, "peran": "anggota"},
            {"id": 3, "kelompok_id": 1, "nama": "Siti", "nim": "1030124003",
             "email": "siti@student.telkomuniversity.ac.id", "password_hash": password_hash, "peran": "anggota"},
            {"id": 4, "kelompok_id": 1, "nama": "Budi", "nim": "1030124004",
             "email": "budi@student.telkomuniversity.ac.id", "password_hash": None, "peran": "anggota"},
        ],
        "mata_kuliah": [
            {"id": 1, "kelompok_id": 1, "nama": "Cloud Computing", "kode": "CC101",
             "kelas": "IF-48-07", "dosen": "Immanuel Sembiring"},
            {"id": 2, "kelompok_id": 1, "nama": "Machine Learning", "kode": "ML201",
             "kelas": "IF-48-07", "dosen": "Dr. Rina"},
            {"id": 3, "kelompok_id": 1, "nama": "Artificial Intelligence", "kode": "AI301",
             "kelas": "IF-48-07", "dosen": "Dr. Bayu"},
            {"id": 4, "kelompok_id": 1, "nama": "Rekayasa Perangkat Lunak", "kode": "RPL202",
             "kelas": "IF-48-07", "dosen": "Dr. Sari"},
        ],
        "tugas": [
            {"id": 1, "kelompok_id": 1, "mata_kuliah_id": 1, "judul": "Tugas 9 – Dasar Komputasi Awan",
             "deskripsi": "Ide aplikasi, use case, dan ilustrasi scaling.", "deadline": _days_from_today(2),
             "format_file": ".docx", "tipe": "kelompok"},
            {"id": 2, "kelompok_id": 1, "mata_kuliah_id": 1, "judul": "Tugas 10 – Arsitektur Komputasi Awan",
             "deskripsi": "Wireframe dan rancangan arsitektur.", "deadline": _days_from_today(9),
             "format_file": ".pdf", "tipe": "kelompok"},
            {"id": 3, "kelompok_id": 1, "mata_kuliah_id": 2, "judul": "Laporan Modul 5",
             "deskripsi": "Laporan praktikum modul 5.", "deadline": _days_from_today(11),
             "format_file": ".pdf", "tipe": "kelompok"},
            {"id": 4, "kelompok_id": 1, "mata_kuliah_id": 3, "judul": "Proposal Proyek AI",
             "deskripsi": "Proposal proyek akhir.", "deadline": _days_from_today(16),
             "format_file": ".pptx", "tipe": "kelompok"},
        ],
        # Kolom dicentang_oleh berisi id pengguna yang mencentang persyaratan.
        "persyaratan": [
            {"id": 1, "tugas_id": 1, "deskripsi": "Format file .docx", "terpenuhi": True, "dicentang_oleh": 1},
            {"id": 2, "tugas_id": 1, "deskripsi": "Langkah perhitungan dituliskan", "terpenuhi": True, "dicentang_oleh": 2},
            {"id": 3, "tugas_id": 1, "deskripsi": "Tabel pernyataan dilengkapi", "terpenuhi": False, "dicentang_oleh": None},
            {"id": 4, "tugas_id": 1, "deskripsi": "Diunggah oleh satu perwakilan", "terpenuhi": True, "dicentang_oleh": 1},
            {"id": 5, "tugas_id": 2, "deskripsi": "Format file .pdf", "terpenuhi": False, "dicentang_oleh": None},
            {"id": 6, "tugas_id": 2, "deskripsi": "Wireframe diberi judul", "terpenuhi": False, "dicentang_oleh": None},
            {"id": 7, "tugas_id": 3, "deskripsi": "Format file .pdf", "terpenuhi": False, "dicentang_oleh": None},
            {"id": 8, "tugas_id": 4, "deskripsi": "Format file .pptx", "terpenuhi": True, "dicentang_oleh": 1},
            {"id": 9, "tugas_id": 4, "deskripsi": "Maksimal 10 slide", "terpenuhi": True, "dicentang_oleh": 3},
        ],
        # Status bagian kerja berupa belum, sedang, atau selesai.
        "bagian_kerja": [
            {"id": 1, "tugas_id": 1, "pengguna_id": 1, "judul": "Soal 1 dan koordinasi", "status": "selesai"},
            {"id": 2, "tugas_id": 1, "pengguna_id": 2, "judul": "Soal 2 – Rancangan aplikasi", "status": "selesai"},
            {"id": 3, "tugas_id": 1, "pengguna_id": 3, "judul": "Soal 3 – Skalabilitas", "status": "sedang"},
            {"id": 4, "tugas_id": 1, "pengguna_id": 4, "judul": "Soal 4 – Load balancing", "status": "selesai"},
            {"id": 5, "tugas_id": 2, "pengguna_id": 1, "judul": "Wireframe login dan register", "status": "selesai"},
            {"id": 6, "tugas_id": 2, "pengguna_id": 2, "judul": "Implementasi API backend", "status": "belum"},
            {"id": 7, "tugas_id": 2, "pengguna_id": 3, "judul": "Wireframe dashboard", "status": "belum"},
            {"id": 8, "tugas_id": 2, "pengguna_id": 4, "judul": "Topologi jaringan", "status": "sedang"},
            {"id": 9, "tugas_id": 3, "pengguna_id": 2, "judul": "Bab 1 – Pendahuluan", "status": "belum"},
            {"id": 10, "tugas_id": 3, "pengguna_id": 3, "judul": "Bab 2 – Analisis data", "status": "belum"},
            {"id": 11, "tugas_id": 3, "pengguna_id": 4, "judul": "Bab 3 – Kesimpulan", "status": "belum"},
            {"id": 12, "tugas_id": 4, "pengguna_id": 1, "judul": "Latar belakang", "status": "selesai"},
            {"id": 13, "tugas_id": 4, "pengguna_id": 2, "judul": "Metodologi", "status": "selesai"},
            {"id": 14, "tugas_id": 4, "pengguna_id": 3, "judul": "Dataset", "status": "selesai"},
            {"id": 15, "tugas_id": 4, "pengguna_id": 4, "judul": "Rencana jadwal", "status": "selesai"},
        ],
    }
