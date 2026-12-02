import { sleep } from '../config'
import { biotaKeRingkas, biotaPenuh, edukasiKeRingkas, edukasiPenuh } from './data'

const KUNCI_ADMIN_BIOTA = 'mock_admin_biota'
const KUNCI_ADMIN_EDUKASI = 'mock_admin_edukasi'

function gabungDenganAdmin(dataAwal, kunciStorage, extraMerge) {
  try {
    const tersimpan = localStorage.getItem(kunciStorage)
    if (!tersimpan) return dataAwal

    const daftarAdmin = JSON.parse(tersimpan)
    if (!Array.isArray(daftarAdmin) || daftarAdmin.length === 0) return dataAwal

    const petaAdmin = new Map(daftarAdmin.map((item) => [Number(item.id), item]))
    const gabungan = dataAwal.map((item) => {
      const dariAdmin = petaAdmin.get(Number(item.id))
      if (!dariAdmin) return item

      const merged = { ...item, ...dariAdmin }
      return extraMerge ? extraMerge(merged, item, dariAdmin) : merged
    })

    for (const itemAdmin of daftarAdmin) {
      if (!gabungan.some((item) => Number(item.id) === Number(itemAdmin.id))) {
        gabungan.push(extraMerge ? extraMerge(itemAdmin, null, itemAdmin) : itemAdmin)
      }
    }

    return gabungan
  } catch {
    return dataAwal
  }
}

export async function getBeranda() {
  await sleep(300)

  const daftarBiota = gabungDenganAdmin(biotaPenuh, KUNCI_ADMIN_BIOTA, (merged, awal, admin) => ({
    ...merged,
    gambar_url: admin.gambar_url ?? awal?.gambar_url ?? null,
  }))

  const daftarEdukasi = gabungDenganAdmin(edukasiPenuh, KUNCI_ADMIN_EDUKASI, (merged, awal, admin) => ({
    ...merged,
    gambar_url: admin.gambar_url ?? awal?.gambar_url ?? null,
  }))

  return {
    data: {
      statistik: { jumlah_biota: daftarBiota.length, jumlah_soal: 24, jumlah_pemain: 9 },
      biota_pilihan: daftarBiota.slice(0, 3).map(biotaKeRingkas),
      edukasi_terbaru: daftarEdukasi.slice(0, 3).map(edukasiKeRingkas),
    },
  }
}