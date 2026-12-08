export function validationErrors(error) {
  return error?.response?.status === 422 ? (error.response.data.errors ?? {}) : {}
}

export function errorMessage(error, cadangan = 'Terjadi kesalahan. Coba lagi.') {
  // Tidak ada respons: jaringan putus, DNS gagal, atau melewati batas waktu
  if (error?.code === 'ERR_NETWORK' || error?.code === 'ECONNABORTED') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }
  const status = error?.response?.status
  if (status >= 500) return 'Server sedang bermasalah. Coba lagi beberapa saat.'   // jangan tampilkan "Server Error" mentah
  return error?.response?.data?.message ?? cadangan
}