"""Pengujian endpoint kelola tugas."""

import unittest
from datetime import date, timedelta

from app import create_app
from app.seed_data import SAMPLE_PASSWORD
from app.storage import get_storage

NEXT_WEEK = (date.today() + timedelta(days=7)).isoformat()
NEW_TUGAS = {"mata_kuliah_id": 2, "judul": "Kuis 2", "deadline": NEXT_WEEK, "format_file": ".pdf",
             "tipe": "individu", "deskripsi": "Kuis bab 3."}


class TugasTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True})
        self.client = self.app.test_client()
        self.ketua = self.auth_header("1030125001")
        self.anggota = self.auth_header("1030124002")

    def auth_header(self, identifier: str) -> dict:
        response = self.client.post("/api/auth/login", json={"identitas": identifier, "password": SAMPLE_PASSWORD})
        return {"Authorization": f"Bearer {response.json['data']['token']}"}

    def test_list_has_progress_and_status(self):
        response = self.client.get("/api/tugas", headers=self.anggota)
        self.assertEqual(response.status_code, 200)
        data = {item["id"]: item for item in response.json["data"]}
        self.assertEqual(len(data), 4)
        self.assertEqual((data[1]["bagian_selesai"], data[1]["bagian_total"], data[1]["status"]), (3, 4, "sedang"))
        self.assertEqual(data[3]["status"], "belum")
        self.assertEqual(data[4]["status"], "siap")
        self.assertEqual(data[1]["mata_kuliah_nama"], "Cloud Computing")

    def test_list_is_sorted_by_deadline(self):
        deadlines = [item["deadline"] for item in self.client.get("/api/tugas", headers=self.ketua).json["data"]]
        self.assertEqual(deadlines, sorted(deadlines))

    def test_anggota_cannot_create(self):
        self.assertEqual(self.client.post("/api/tugas", json=NEW_TUGAS, headers=self.anggota).status_code, 403)

    def test_ketua_can_create_update_and_delete(self):
        response = self.client.post("/api/tugas", json=NEW_TUGAS, headers=self.ketua)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json["data"]["status"], "belum")
        tugas_id = response.json["data"]["id"]

        response = self.client.put(f"/api/tugas/{tugas_id}", json={**NEW_TUGAS, "judul": "Kuis 2 Revisi"},
                                   headers=self.ketua)
        self.assertEqual(response.json["data"]["judul"], "Kuis 2 Revisi")

        self.assertEqual(self.client.delete(f"/api/tugas/{tugas_id}", headers=self.ketua).status_code, 204)

    def test_rejects_invalid_input(self):
        invalid_cases = [
            {**NEW_TUGAS, "mata_kuliah_id": 99},
            {**NEW_TUGAS, "deadline": (date.today() - timedelta(days=1)).isoformat()},
            {**NEW_TUGAS, "format_file": ".exe"},
            {**NEW_TUGAS, "tipe": "lainnya"},
        ]
        for data in invalid_cases:
            self.assertEqual(self.client.post("/api/tugas", json=data, headers=self.ketua).status_code, 400)

    def test_delete_removes_requirements_and_parts(self):
        self.assertEqual(self.client.delete("/api/tugas/1", headers=self.ketua).status_code, 204)
        with self.app.app_context():
            storage = get_storage()
            self.assertEqual(storage.persyaratan.filter(tugas_id=1), [])
            self.assertEqual(storage.bagian_kerja.filter(tugas_id=1), [])


if __name__ == "__main__":
    unittest.main()
