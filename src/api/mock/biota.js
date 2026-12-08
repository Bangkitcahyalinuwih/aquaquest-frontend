import { sleep } from '../config'
import { galat, paginasi } from './helpers'
import { biotaKeRingkas, biotaPenuh } from './data'

const KUNCI_ADMIN_BIOTA = 'mock_admin_biota'

function ambilDaftarBiota() {
  try {
    const tersimpan = localStorage.getItem(KUNCI_ADMIN_BIOTA)
    if (!tersimpan) return biotaPenuh

    const daftarAdmin = JSON.parse(tersimpan)
    if (!Array.isArray(daftarAdmin) || daftarAdmin.length === 0) return biotaPenuh

    const petaAdmin = new Map(daftarAdmin.map((item) => [Number(item.id), item]))
    const gabungan = biotaPenuh.map((b) => {
      const dariAdmin = petaAdmin.get(Number(b.id))
      return dariAdmin
        ? {
            ...b,
            ...dariAdmin,
            gambar_url: dariAdmin.gambar_url ?? b.gambar_url ?? null,
          }
        : b
    })

    for (const itemAdmin of daftarAdmin) {
      if (!gabungan.some((b) => Number(b.id) === Number(itemAdmin.id))) {
        gabungan.push(itemAdmin)
      }
    }

    return gabungan
  } catch {
    return biotaPenuh
  }
}

export async function getBiotaList({ q, kategori, page } = {}) {
  await sleep(300)

  const sumber = ambilDaftarBiota()
  let hasil = [...sumber].sort((a, b) => String(a.nama ?? '').localeCompare(String(b.nama ?? '')))
  if (q) {
    const kata = q.toLowerCase()
    hasil = hasil.filter(
      (b) =>
        String(b.nama ?? '').toLowerCase().includes(kata) ||
        String(b.nama_latin ?? '').toLowerCase().includes(kata),
    )
  }
  if (kategori) hasil = hasil.filter((b) => b.kategori === kategori)

  return paginasi(hasil.map(biotaKeRingkas), page)
}

export async function getKategori() {
  await sleep(100)
  const sumber = ambilDaftarBiota()
  return { data: [...new Set(sumber.map((b) => b.kategori).filter(Boolean))].sort() }
}

export async function getBiota(slug) {
  await sleep(300)
  const biota = ambilDaftarBiota().find((b) => b.slug === slug)
  if (!biota) throw galat(404, { message: 'Data tidak ditemukan.' })
  return { data: biota }
}