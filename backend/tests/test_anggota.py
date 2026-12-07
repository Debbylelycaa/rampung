"""Pengujian endpoint kelola anggota."""

import unittest

from app import create_app
from app.seed_data import SAMPLE_PASSWORD
from app.storage import get_storage

NEW_ANGGOTA = {"nama": "Rina", "nim": "1030124005", "email": "Rina@student.telkomuniversity.ac.id", "peran": "anggota"}


class AnggotaTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True})
        self.client = self.app.test_client()
        self.ketua = self.auth_header("1030125001")
        self.anggota = self.auth_header("1030124002")

    def auth_header(self, identifier: str) -> dict:
        response = self.client.post("/api/auth/login", json={"identitas": identifier, "password": SAMPLE_PASSWORD})
        return {"Authorization": f"Bearer {response.json['data']['token']}"}

    def test_list_puts_ketua_first_with_part_count(self):
        response = self.client.get("/api/anggota", headers=self.anggota)
        self.assertEqual(response.status_code, 200)
        data = response.json["data"]
        self.assertEqual(len(data), 4)
        self.assertEqual(data[0]["peran"], "ketua")
        self.assertIn("jumlah_bagian", data[0])
        self.assertNotIn("password_hash", data[0])

    def test_anggota_cannot_create(self):
        response = self.client.post("/api/anggota", json=NEW_ANGGOTA, headers=self.anggota)
        self.assertEqual(response.status_code, 403)

    def test_new_member_is_inactive_until_activation(self):
        response = self.client.post("/api/anggota", json=NEW_ANGGOTA, headers=self.ketua)
        self.assertEqual(response.status_code, 201)
        self.assertFalse(response.json["data"]["akun_aktif"])
        self.assertEqual(response.json["data"]["email"], "rina@student.telkomuniversity.ac.id")

        activation = {"nim": NEW_ANGGOTA["nim"], "email": NEW_ANGGOTA["email"], "password": "rina12345"}
        self.assertEqual(self.client.post("/api/auth/activate", json=activation).status_code, 200)

    def test_duplicate_nim_and_email_are_rejected(self):
        duplicate_nim = {**NEW_ANGGOTA, "nim": "1030124002"}
        self.assertEqual(self.client.post("/api/anggota", json=duplicate_nim, headers=self.ketua).status_code, 409)
        duplicate_email = {**NEW_ANGGOTA, "email": "andi@student.telkomuniversity.ac.id"}
        self.assertEqual(self.client.post("/api/anggota", json=duplicate_email, headers=self.ketua).status_code, 409)

    def test_ketua_can_update_member(self):
        changes = {"nama": "Andi Pratama", "nim": "1030124002", "email": "andi@student.telkomuniversity.ac.id",
                   "peran": "anggota"}
        response = self.client.put("/api/anggota/2", json=changes, headers=self.ketua)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["data"]["nama"], "Andi Pratama")

    def test_new_member_cannot_be_ketua(self):
        response = self.client.post("/api/anggota", json={**NEW_ANGGOTA, "peran": "ketua"}, headers=self.ketua)
        self.assertEqual(response.status_code, 400)

    def test_ketua_role_cannot_go_to_inactive_account(self):
        changes = {"nama": "Budi", "nim": "1030124004", "email": "budi@student.telkomuniversity.ac.id", "peran": "ketua"}
        self.assertEqual(self.client.put("/api/anggota/4", json=changes, headers=self.ketua).status_code, 400)

    def test_transfer_keeps_single_ketua(self):
        changes = {"nama": "Andi", "nim": "1030124002", "email": "andi@student.telkomuniversity.ac.id", "peran": "ketua"}
        response = self.client.put("/api/anggota/2", json=changes, headers=self.ketua)
        self.assertEqual(response.status_code, 200)

        roles = {item["nama"]: item["peran"] for item in self.client.get("/api/anggota", headers=self.anggota).json["data"]}
        self.assertEqual(roles["Andi"], "ketua")
        self.assertEqual(roles["Dira"], "anggota")
        self.assertEqual(list(roles.values()).count("ketua"), 1)
        self.assertEqual(self.client.post("/api/anggota", json=NEW_ANGGOTA, headers=self.ketua).status_code, 403)

    def test_ketua_cannot_demote_or_delete_self(self):
        changes = {"nama": "Dira", "nim": "1030125001", "email": "dira@student.telkomuniversity.ac.id",
                   "peran": "anggota"}
        self.assertEqual(self.client.put("/api/anggota/1", json=changes, headers=self.ketua).status_code, 400)
        self.assertEqual(self.client.delete("/api/anggota/1", headers=self.ketua).status_code, 400)

    def test_delete_releases_work_parts(self):
        response = self.client.delete("/api/anggota/2", headers=self.ketua)
        self.assertEqual(response.status_code, 204)
        with self.app.app_context():
            storage = get_storage()
            self.assertEqual(storage.bagian_kerja.filter(pengguna_id=2), [])
            self.assertEqual(storage.persyaratan.filter(dicentang_oleh=2), [])
        self.assertEqual(len(self.client.get("/api/anggota", headers=self.ketua).json["data"]), 3)


if __name__ == "__main__":
    unittest.main()
