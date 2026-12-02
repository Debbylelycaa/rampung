"""Pengujian endpoint autentikasi."""

import unittest

from app import create_app
from app.seed_data import SAMPLE_PASSWORD


class AuthTests(unittest.TestCase):
    def setUp(self):
        # Setiap pengujian memakai aplikasi baru sehingga data selalu kembali ke data awal.
        self.client = create_app({"TESTING": True}).test_client()

    def login(self, identifier: str, password: str = SAMPLE_PASSWORD):
        return self.client.post("/api/auth/login", json={"identitas": identifier, "password": password})

    def test_login_with_nim_succeeds(self):
        response = self.login("1030125001")
        self.assertEqual(response.status_code, 200)
        self.assertIn("token", response.json["data"])
        self.assertNotIn("password_hash", response.json["data"]["user"])

    def test_login_with_email_succeeds(self):
        self.assertEqual(self.login("dira@student.telkomuniversity.ac.id").status_code, 200)

    def test_login_with_wrong_password_is_rejected(self):
        self.assertEqual(self.login("1030125001", "salah").status_code, 401)

    def test_login_without_fields_is_rejected(self):
        response = self.client.post("/api/auth/login", json={})
        self.assertEqual(response.status_code, 400)
        self.assertIn("message", response.json)

    def test_inactive_account_cannot_login(self):
        self.assertEqual(self.login("1030124004").status_code, 401)

    def test_activate_account_then_login(self):
        data = {"nim": "1030124004", "email": "budi@student.telkomuniversity.ac.id", "password": "budi12345"}
        self.assertEqual(self.client.post("/api/auth/activate", json=data).status_code, 200)
        self.assertEqual(self.client.post("/api/auth/activate", json=data).status_code, 409)
        self.assertEqual(self.login("1030124004", "budi12345").status_code, 200)

    def test_activate_with_short_password_is_rejected(self):
        data = {"nim": "1030124004", "email": "budi@student.telkomuniversity.ac.id", "password": "pendek"}
        self.assertEqual(self.client.post("/api/auth/activate", json=data).status_code, 400)

    def test_activation_check_returns_name(self):
        data = {"nim": "1030124004", "email": "budi@student.telkomuniversity.ac.id"}
        response = self.client.post("/api/auth/activate/check", json=data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["data"]["nama"], "Budi")

    def test_activation_check_requires_matching_email(self):
        data = {"nim": "1030124004", "email": "salah@student.telkomuniversity.ac.id"}
        self.assertEqual(self.client.post("/api/auth/activate/check", json=data).status_code, 404)

    def test_activation_check_rejects_active_account(self):
        data = {"nim": "1030124002", "email": "andi@student.telkomuniversity.ac.id"}
        self.assertEqual(self.client.post("/api/auth/activate/check", json=data).status_code, 409)

    def test_current_user_requires_token(self):
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

        token = self.login("1030125001").json["data"]["token"]
        response = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.json["data"]["nama"], "Dira")

    def test_invalid_token_is_rejected(self):
        response = self.client.get("/api/auth/me", headers={"Authorization": "Bearer token-palsu"})
        self.assertEqual(response.status_code, 401)


if __name__ == "__main__":
    unittest.main()
