import axios from 'axios'

// Satu instance Axios untuk seluruh aplikasi. Alamatnya RELATIF: tidak ada http://localhost di kode.
const http = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
  headers: { Accept: 'application/json' },
})

let ambilToken = () => null
let saatTidakLogin = () => {}
let saatDilarang = () => {}

// Dipanggil sekali di main.js. Memberi tahu http.js cara mengambil token dan apa yang dilakukan saat 401,
// tanpa http.js perlu mengimpor store atau router (menghindari impor melingkar).
export function configureHttp({ getToken, onUnauthorized, onForbidden = () => {} }) {
  ambilToken = getToken
  saatTidakLogin = onUnauthorized
  saatDilarang = onForbidden
}

// Interceptor permintaan: tempel token ke setiap request.
http.interceptors.request.use((config) => {
  const token = ambilToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''
    if (status === 401 && !error.config?.skipAuthHandling) saatTidakLogin()
    else if (status === 403 && url.startsWith('/admin')) saatDilarang()

    return Promise.reject(error)
  },
)

export default http