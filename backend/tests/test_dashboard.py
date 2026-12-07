"""Pengujian endpoint dashboard."""

import unittest

from app import create_app
from app.seed_data import SAMPLE_PASSWORD


class DashboardTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True})
        self.client = self.app.test_client()

    def get_dashboard(self, identifier: str) -> dict:
        login = self.client.post("/api/auth/login", json={"identitas": identifier, "password": SAMPLE_PASSWORD})
        headers = {"Authorization": f"Bearer {login.json['data']['token']}"}
        response = self.client.get("/api/dashboard", headers=headers)
        self.assertEqual(response.status_code, 200)
        return response.json["data"]

    def test_requires_login(self):
        self.assertEqual(self.client.get("/api/dashboard").status_code, 401)

    def test_summary_for_ketua(self):
        data = self.get_dashboard("1030125001")
        self.assertEqual(len(data["tugas"]), 4)
        self.assertEqual(data["jumlah_mata_kuliah"], 4)
        self.assertEqual(len(data["anggota"]), 4)
        self.assertEqual(data["fokus"]["id"], 1)
        self.assertEqual(len(data["fokus"]["bagian_kerja"]), 4)

    def test_work_parts_for_anggota(self):
        data = self.get_dashboard("1030124002")
        parts = data["pekerjaan_saya"]
        self.assertEqual(len(parts), 4)
        self.assertTrue(all(part["pengguna_id"] == 2 for part in parts))
        deadlines = [part["tugas"]["deadline"] for part in parts]
        self.assertEqual(deadlines, sorted(deadlines))


if __name__ == "__main__":
    unittest.main()
