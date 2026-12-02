"""Pengujian endpoint kelola mata kuliah."""

import unittest

from app import create_app
from app.seed_data import SAMPLE_PASSWORD

NEW_MATA_KULIAH = {"nama": "Basis Data", "kode": "bd101", "kelas": "IF-48-07", "dosen": "Dr. Sari"}


class MataKuliahTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True})
        self.client = self.app.test_client()
        self.ketua = self.auth_header("1030125001")
        self.anggota = self.auth_header("1030124002")

    def auth_header(self, identifier: str) -> dict:
        response = self.client.post("/api/auth/login", json={"identitas": identifier, "password": SAMPLE_PASSWORD})
        return {"Authorization": f"Bearer {response.json['data']['token']}"}

    def test_anggota_can_list(self):
        response = self.client.get("/api/mata-kuliah", headers=self.anggota)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json["data"]), 4)

    def test_anggota_cannot_create(self):
        response = self.client.post("/api/mata-kuliah", json=NEW_MATA_KULIAH, headers=self.anggota)
        self.assertEqual(response.status_code, 403)

    def test_ketua_can_create_update_and_delete(self):
        response = self.client.post("/api/mata-kuliah", json=NEW_MATA_KULIAH, headers=self.ketua)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json["data"]["kode"], "BD101")
        mata_kuliah_id = response.json["data"]["id"]

        changes = {**NEW_MATA_KULIAH, "nama": "Basis Data Lanjut"}
        response = self.client.put(f"/api/mata-kuliah/{mata_kuliah_id}", json=changes, headers=self.ketua)
        self.assertEqual(response.json["data"]["nama"], "Basis Data Lanjut")

        response = self.client.delete(f"/api/mata-kuliah/{mata_kuliah_id}", headers=self.ketua)
        self.assertEqual(response.status_code, 204)

    def test_duplicate_kode_is_rejected(self):
        data = {**NEW_MATA_KULIAH, "kode": "cc101"}
        response = self.client.post("/api/mata-kuliah", json=data, headers=self.ketua)
        self.assertEqual(response.status_code, 409)

    def test_empty_field_is_rejected(self):
        response = self.client.post("/api/mata-kuliah", json={"nama": ""}, headers=self.ketua)
        self.assertEqual(response.status_code, 400)

    def test_unknown_mata_kuliah_returns_404(self):
        response = self.client.put("/api/mata-kuliah/999", json=NEW_MATA_KULIAH, headers=self.ketua)
        self.assertEqual(response.status_code, 404)

    def test_deleting_mata_kuliah_also_deletes_its_tugas(self):
        self.client.delete("/api/mata-kuliah/1", headers=self.ketua)
        storage = self.app.extensions["storage"]
        self.assertEqual(storage.tugas.filter(mata_kuliah_id=1), [])
        self.assertEqual(storage.persyaratan.filter(tugas_id=1), [])
        self.assertEqual(storage.bagian_kerja.filter(tugas_id=1), [])


if __name__ == "__main__":
    unittest.main()
