"""Pengujian endpoint autentikasi."""

import unittest

from app import create_app
from app.data_awal import PASSWORD_CONTOH


class UjiAutentikasi(unittest.TestCase):
    def setUp(self):
        # Setiap pengujian memakai aplikasi baru sehingga data selalu kembali ke data awal.
        self.klien = create_app({"TESTING": True}).test_client()

    def masuk(self, identitas: str, password: str = PASSWORD_CONTOH):
        return self.klien.post("/api/auth/masuk", json={"identitas": identitas, "password": password})

    def test_masuk_dengan_nim_berhasil(self):
        respons = self.masuk("1030125001")
        self.assertEqual(respons.status_code, 200)
        self.assertIn("token", respons.json["data"])
        self.assertNotIn("password_hash", respons.json["data"]["pengguna"])

    def test_masuk_dengan_email_berhasil(self):
        self.assertEqual(self.masuk("dira@student.telkomuniversity.ac.id").status_code, 200)

    def test_masuk_dengan_password_salah_ditolak(self):
        self.assertEqual(self.masuk("1030125001", "salah").status_code, 401)

    def test_masuk_tanpa_isian_ditolak(self):
        respons = self.klien.post("/api/auth/masuk", json={})
        self.assertEqual(respons.status_code, 400)
        self.assertIn("pesan", respons.json)

    def test_akun_belum_aktif_tidak_dapat_masuk(self):
        self.assertEqual(self.masuk("1030124004").status_code, 401)

    def test_aktivasi_akun_lalu_masuk(self):
        data = {"nim": "1030124004", "email": "budi@student.telkomuniversity.ac.id", "password": "budi12345"}
        self.assertEqual(self.klien.post("/api/auth/aktivasi", json=data).status_code, 200)
        self.assertEqual(self.klien.post("/api/auth/aktivasi", json=data).status_code, 409)
        self.assertEqual(self.masuk("1030124004", "budi12345").status_code, 200)

    def test_aktivasi_dengan_password_pendek_ditolak(self):
        data = {"nim": "1030124004", "email": "budi@student.telkomuniversity.ac.id", "password": "pendek"}
        self.assertEqual(self.klien.post("/api/auth/aktivasi", json=data).status_code, 400)

    def test_data_pengguna_aktif_membutuhkan_token(self):
        self.assertEqual(self.klien.get("/api/auth/saya").status_code, 401)

        token = self.masuk("1030125001").json["data"]["token"]
        respons = self.klien.get("/api/auth/saya", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(respons.json["data"]["nama"], "Dira")

    def test_token_palsu_ditolak(self):
        respons = self.klien.get("/api/auth/saya", headers={"Authorization": "Bearer token-palsu"})
        self.assertEqual(respons.status_code, 401)


if __name__ == "__main__":
    unittest.main()
