import { API_URL } from '../config';

const TOKEN_KEY = 'rampung.token';

// Event yang dikirim saat token ditolak server sehingga pengguna perlu login ulang.
export const SESSION_EXPIRED_EVENT = 'rampung:session-expired';

/**
 * Penyimpanan token login.
 * Akses penyimpanan dibungkus try/catch karena penyimpanan browser dapat diblokir.
 */
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token, { remember = true } = {}) {
    try {
      this.remove();
      (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
    } catch {
      // Token tetap berlaku selama tab terbuka walaupun gagal disimpan.
    }
  },
  remove() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      // Tidak ada yang perlu dihapus jika penyimpanan tidak dapat diakses.
    }
  },
};

// Error dari API yang membawa pesan siap tampil dan kode status HTTP.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Mengirim request ke backend dan mengembalikan isi field data dari respons.
 * Seluruh kegagalan diubah menjadi ApiError agar penanganannya seragam di setiap halaman.
 */
async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStorage.get();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi atau alamat backend.', 0);
  }

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new ApiError(payload.message ?? 'Terjadi kesalahan. Silakan coba lagi.', response.status);
  }

  return payload.data;
}

export const http = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
