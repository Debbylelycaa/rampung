import { API_URL } from '../config';

const KUNCI_TOKEN = 'rampung.token';

export const EVENT_SESI_BERAKHIR = 'rampung:sesi-berakhir';

export const penyimpananToken = {
  ambil() {
    try {
      return localStorage.getItem(KUNCI_TOKEN);
    } catch {
      return null;
    }
  },
  simpan(token) {
    try {
      localStorage.setItem(KUNCI_TOKEN, token);
    } catch {
      // Token tetap berlaku selama tab terbuka walaupun gagal disimpan.
    }
  },
  hapus() {
    try {
      localStorage.removeItem(KUNCI_TOKEN);
    } catch {
      // Tidak ada yang perlu dihapus jika penyimpanan tidak dapat diakses.
    }
  },
};

// Error dari API yang membawa pesan siap tampil dan kode status HTTP.
export class ApiError extends Error {
  constructor(pesan, status) {
    super(pesan);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Mengirim request ke backend dan mengembalikan isi field data dari respons.
 * Seluruh kegagalan diubah menjadi ApiError agar penanganannya seragam di setiap halaman.
 */
async function kirim(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = penyimpananToken.ambil();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let respons;
  try {
    respons = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi atau alamat backend.', 0);
  }

  if (respons.status === 204) {
    return null;
  }

  const isi = await respons.json().catch(() => ({}));

  if (!respons.ok) {
    if (respons.status === 401 && token) {
      window.dispatchEvent(new Event(EVENT_SESI_BERAKHIR));
    }
    throw new ApiError(isi.pesan ?? 'Terjadi kesalahan. Silakan coba lagi.', respons.status);
  }

  return isi.data;
}

export const http = {
  get: (path) => kirim(path),
  post: (path, body) => kirim(path, { method: 'POST', body }),
  put: (path, body) => kirim(path, { method: 'PUT', body }),
  patch: (path, body) => kirim(path, { method: 'PATCH', body }),
  delete: (path) => kirim(path, { method: 'DELETE' }),
};
