import { sleep } from '../config'
import { galat } from './helpers'
import { bacaPengguna, kartuMock, kartuTerbukaUntuk } from './state'

const KUNCI_ADMIN_KARTU = 'mock_admin_kartu'

function ambilDaftarKartu() {
  try {
    const tersimpan = localStorage.getItem(KUNCI_ADMIN_KARTU)
    if (!tersimpan) return kartuMock

    const daftarAdmin = JSON.parse(tersimpan)
    if (!Array.isArray(daftarAdmin) || daftarAdmin.length === 0) return kartuMock

    const petaAdmin = new Map(daftarAdmin.map((item) => [Number(item.id), item]))
    const gabungan = kartuMock.map((k) => {
      const dariAdmin = petaAdmin.get(Number(k.id))
      return dariAdmin ? { ...k, ...dariAdmin, gambar_url: dariAdmin.gambar_url ?? k.gambar_url ?? null } : k
    })

    for (const itemAdmin of daftarAdmin) {
      if (!gabungan.some((k) => Number(k.id) === Number(itemAdmin.id))) {
        gabungan.push(itemAdmin)
      }
    }

    return gabungan
  } catch {
    return kartuMock
  }
}

export async function getKoleksi() {
  await sleep(300)
  const user = bacaPengguna()
  if (!user) throw galat(401, { message: 'Unauthenticated.' })

  const daftarKartu = ambilDaftarKartu()
  const terbuka = new Set(kartuTerbukaUntuk(user.total_xp).map((k) => k.id))

  return {
    data: {
      total_xp: user.total_xp,
      kartu: daftarKartu.map((k) => ({
        ...k,
        terbuka: terbuka.has(k.id),
      })),
    },
  }
}