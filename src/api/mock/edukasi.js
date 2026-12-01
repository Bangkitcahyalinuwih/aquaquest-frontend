import { sleep } from '../config'
import { galat, paginasi } from './helpers'
import { edukasiKeRingkas, edukasiPenuh } from './data'

const KUNCI_ADMIN_EDUKASI = 'mock_admin_edukasi'

function ambilDaftarEdukasi() {
  try {
    const tersimpan = localStorage.getItem(KUNCI_ADMIN_EDUKASI)
    if (tersimpan) {
      const parsed = JSON.parse(tersimpan)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Abaikan error parse lalu gunakan data bawaan
  }
  return edukasiPenuh
}

export async function getEdukasiList({ q, page } = {}) {
  await sleep(300)

  let hasil = [...ambilDaftarEdukasi()].sort((a, b) =>
    String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')),
  )
  if (q) {
    const kata = q.toLowerCase()
    hasil = hasil.filter(
      (e) =>
        String(e.judul ?? '').toLowerCase().includes(kata) ||
        String(e.isi ?? '').toLowerCase().includes(kata),
    )
  }
  return paginasi(hasil.map(edukasiKeRingkas), page)
}

export async function getEdukasi(slug) {
  await sleep(300)
  const edukasi = ambilDaftarEdukasi().find((e) => e.slug === slug)
  if (!edukasi) throw galat(404, { message: 'Data tidak ditemukan.' })
  return { data: edukasi }
}