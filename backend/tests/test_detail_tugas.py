"""Pengujian detail tugas, persyaratan, pembagian kerja, dan pengecekan kesiapan."""

import unittest

from app import create_app
from app.seed_data import SAMPLE_PASSWORD


class DetailTugasTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True})
        self.client = self.app.test_client()
        self.ketua = self.auth_header("1030125001")
        self.andi = self.auth_header("1030124002")
        self.siti = self.auth_header("1030124003")

    def auth_header(self, identifier: str) -> dict:
        response = self.client.post("/api/auth/login", json={"identitas": identifier, "password": SAMPLE_PASSWORD})
        return {"Authorization": f"Bearer {response.json['data']['token']}"}

    def test_detail_includes_requirements_and_parts(self):
        response = self.client.get("/api/tugas/1", headers=self.andi)
        self.assertEqual(response.status_code, 200)
        data = response.json["data"]
        self.assertEqual(len(data["persyaratan"]), 4)
        self.assertEqual(len(data["bagian_kerja"]), 4)
        self.assertEqual(data["jumlah_anggota"], 4)
        self.assertEqual(data["persyaratan"][0]["pencentang"]["nama"], "Dira")
        self.assertEqual(data["bagian_kerja"][2]["pengguna"]["nama"], "Siti")

    def test_readiness_lists_remaining_issues(self):
        data = self.client.get("/api/tugas/1/kesiapan", headers=self.andi).json["data"]
        self.assertFalse(data["siap"])
        self.assertEqual(data["persyaratan"], {"terpenuhi": 3, "total": 4})
        self.assertEqual(data["bagian_kerja"], {"selesai": 3, "total": 4})
        self.assertEqual(len(data["kendala"]), 2)
        self.assertTrue(self.client.get("/api/tugas/4/kesiapan", headers=self.andi).json["data"]["siap"])

    def test_any_member_can_check_requirement(self):
        response = self.client.patch("/api/persyaratan/3/centang", json={"terpenuhi": True}, headers=self.andi)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["data"]["dicentang_oleh"], 2)

        response = self.client.patch("/api/persyaratan/3/centang", json={"terpenuhi": False}, headers=self.andi)
        self.assertIsNone(response.json["data"]["dicentang_oleh"])

    def test_only_ketua_manages_requirements(self):
        body = {"deskripsi": "Maksimal 5 halaman"}
        self.assertEqual(self.client.post("/api/tugas/1/persyaratan", json=body, headers=self.andi).status_code, 403)
        response = self.client.post("/api/tugas/1/persyaratan", json=body, headers=self.ketua)
        self.assertEqual(response.status_code, 201)
        persyaratan_id = response.json["data"]["id"]
        response = self.client.put(f"/api/persyaratan/{persyaratan_id}", json={"deskripsi": "Maksimal 6 halaman"},
                                   headers=self.ketua)
        self.assertEqual(response.json["data"]["deskripsi"], "Maksimal 6 halaman")
        self.assertEqual(self.client.delete(f"/api/persyaratan/{persyaratan_id}", headers=self.ketua).status_code, 204)

    def test_only_assignee_or_ketua_updates_part_status(self):
        body = {"status": "selesai"}
        self.assertEqual(self.client.patch("/api/bagian-kerja/3/status", json=body, headers=self.andi).status_code, 403)
        self.assertEqual(self.client.patch("/api/bagian-kerja/3/status", json=body, headers=self.siti).status_code, 200)

    def test_task_becomes_ready_when_everything_is_done(self):
        self.client.patch("/api/bagian-kerja/3/status", json={"status": "selesai"}, headers=self.siti)
        self.assertEqual(self.client.get("/api/tugas/1", headers=self.ketua).json["data"]["status"], "sedang")
        self.client.patch("/api/persyaratan/3/centang", json={"terpenuhi": True}, headers=self.siti)
        self.assertEqual(self.client.get("/api/tugas/1", headers=self.ketua).json["data"]["status"], "siap")

    def test_ketua_manages_parts(self):
        body = {"pengguna_id": 3, "judul": "Soal 5 – Ringkasan", "status": "belum"}
        self.assertEqual(self.client.post("/api/tugas/1/bagian-kerja", json=body, headers=self.andi).status_code, 403)
        response = self.client.post("/api/tugas/1/bagian-kerja", json=body, headers=self.ketua)
        self.assertEqual(response.status_code, 201)
        bagian_id = response.json["data"]["id"]
        response = self.client.put(f"/api/bagian-kerja/{bagian_id}", json={**body, "pengguna_id": 4}, headers=self.ketua)
        self.assertEqual(response.json["data"]["pengguna_id"], 4)
        self.assertEqual(self.client.delete(f"/api/bagian-kerja/{bagian_id}", headers=self.ketua).status_code, 204)

    def test_part_requires_member_of_same_group(self):
        body = {"pengguna_id": 99, "judul": "Soal 6", "status": "belum"}
        self.assertEqual(self.client.post("/api/tugas/1/bagian-kerja", json=body, headers=self.ketua).status_code, 400)


if __name__ == "__main__":
    unittest.main()
