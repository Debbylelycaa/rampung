"""Pengujian endpoint kelola mata kuliah."""

import unittest

from app import create_app
from app.data_awal import PASSWORD_CONTOH

MATA_KULIAH_BARU = {"nama": "Basis Data", "kode": "bd101", "kelas": "IF-48-07", "dosen": "Dr. Sari"}


class UjiMataKuliah(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True})
        self.klien = self.app.test_client()
        self.ketua = self.header_token("1030125001")
        self.anggota = self.header_token("1030124002")

    def header_token(self, identitas: str) -> dict:
        respons = self.klien.post("/api/auth/masuk", json={"identitas": identitas, "password": PASSWORD_CONTOH})
        return {"Authorization": f"Bearer {respons.json['data']['token']}"}

    def test_anggota_dapat_melihat_daftar(self):
        respons = self.klien.get("/api/mata-kuliah", headers=self.anggota)
        self.assertEqual(respons.status_code, 200)
        self.assertEqual(len(respons.json["data"]), 4)

    def test_anggota_tidak_dapat_menambah(self):
        respons = self.klien.post("/api/mata-kuliah", json=MATA_KULIAH_BARU, headers=self.anggota)
        self.assertEqual(respons.status_code, 403)

    def test_ketua_dapat_menambah_mengubah_dan_menghapus(self):
        respons = self.klien.post("/api/mata-kuliah", json=MATA_KULIAH_BARU, headers=self.ketua)
        self.assertEqual(respons.status_code, 201)
        self.assertEqual(respons.json["data"]["kode"], "BD101")
        mata_kuliah_id = respons.json["data"]["id"]

        perubahan = {**MATA_KULIAH_BARU, "nama": "Basis Data Lanjut"}
        respons = self.klien.put(f"/api/mata-kuliah/{mata_kuliah_id}", json=perubahan, headers=self.ketua)
        self.assertEqual(respons.json["data"]["nama"], "Basis Data Lanjut")

        respons = self.klien.delete(f"/api/mata-kuliah/{mata_kuliah_id}", headers=self.ketua)
        self.assertEqual(respons.status_code, 204)

    def test_kode_kembar_ditolak(self):
        data = {**MATA_KULIAH_BARU, "kode": "cc101"}
        respons = self.klien.post("/api/mata-kuliah", json=data, headers=self.ketua)
        self.assertEqual(respons.status_code, 409)

    def test_field_kosong_ditolak(self):
        respons = self.klien.post("/api/mata-kuliah", json={"nama": ""}, headers=self.ketua)
        self.assertEqual(respons.status_code, 400)

    def test_mata_kuliah_tidak_ada_mengembalikan_404(self):
        respons = self.klien.put("/api/mata-kuliah/999", json=MATA_KULIAH_BARU, headers=self.ketua)
        self.assertEqual(respons.status_code, 404)

    def test_hapus_mata_kuliah_ikut_menghapus_tugasnya(self):
        self.klien.delete("/api/mata-kuliah/1", headers=self.ketua)
        penyimpanan = self.app.extensions["penyimpanan"]
        self.assertEqual(penyimpanan.tugas.saring(mata_kuliah_id=1), [])
        self.assertEqual(penyimpanan.persyaratan.saring(tugas_id=1), [])
        self.assertEqual(penyimpanan.bagian_kerja.saring(tugas_id=1), [])


if __name__ == "__main__":
    unittest.main()
