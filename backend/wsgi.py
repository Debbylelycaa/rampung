"""Titik masuk aplikasi.

Jalankan dengan perintah python wsgi.py untuk pengembangan
dan gunicorn --bind 0.0.0.0:5000 wsgi:app untuk produksi.
"""

from app import create_app

app = create_app()

if __name__ == "__main__":
    app.run(
        host=app.config["HOST"],
        port=app.config["PORT"],
        debug=app.config["APP_ENV"] == "development",
    )
