import { sleep } from '../config'
import { galat } from './helpers'
import { bacaPengguna, kartuMock, kartuTerbukaUntuk } from './state'
import { biotaPenuh } from './data'

const KUNCI_ADMIN_KARTU = 'mock_admin_kartu'
const KUNCI_ADMIN_BIOTA = 'mock_admin_biota'

function ambilPetaBiota() {
  const peta = new Map()

  for (const biota of biotaPenuh) {
    if (biota.slug) {
      peta.set(biota.slug, biota.gambar_url ?? null)
    }
  }

  try {
    const tersimpan = localStorage.getItem(KUNCI_ADMIN_BIOTA)
    if (tersimpan) {
      const daftarAdminBiota = JSON.parse(tersimpan)
      if (Array.isArray(daftarAdminBiota)) {
        for (const item of daftarAdminBiota) {
          const slug =
            item.slug ??
            biotaPenuh.find((biota) => Number(biota.id) === Number(item.id))?.slug
          if (slug) {
            peta.set(slug, item.gambar_url ?? peta.get(slug) ?? null)
          }
        }
      }
    }
  } catch {
    // Abaikan jika data localStorage tidak valid
  }

  return peta
}

function ambilDaftarKartu() {
  const petaBiota = ambilPetaBiota()
  const kartuDenganBiota = kartuMock.map((kartu) => ({
    ...kartu,
    gambar_url: kartu.gambar_url ?? petaBiota.get(kartu.biota?.slug) ?? null,
  }))

  try {
    const tersimpan = localStorage.getItem(KUNCI_ADMIN_KARTU)
    if (!tersimpan) return kartuDenganBiota

    const daftarAdmin = JSON.parse(tersimpan)
    if (!Array.isArray(daftarAdmin) || daftarAdmin.length === 0) return kartuDenganBiota

    const petaAdmin = new Map(daftarAdmin.map((item) => [Number(item.id), item]))
    const gabungan = kartuDenganBiota.map((kartu) => {
      const dariAdmin = petaAdmin.get(Number(kartu.id))
      if (!dariAdmin) return kartu

      return {
        ...kartu,
        ...dariAdmin,
        gambar_url: dariAdmin.gambar_url ?? kartu.gambar_url ?? null,
      }
    })

    for (const itemAdmin of daftarAdmin) {
      if (!gabungan.some((kartu) => Number(kartu.id) === Number(itemAdmin.id))) {
        gabungan.push(itemAdmin)
      }
    }

    return gabungan
  } catch {
    return kartuDenganBiota
  }
}

export async function getKoleksi() {
  await sleep(300)
  const user = bacaPengguna()
  if (!user) throw galat(401, { message: 'Unauthenticated.' })

  const daftarKartu = ambilDaftarKartu()
  const terbuka = new Set(kartuTerbukaUntuk(user.total_xp).map((kartu) => kartu.id))

  return {
    data: {
      total_xp: user.total_xp,
      kartu: daftarKartu.map((kartu) => ({
        ...kartu,
        terbuka: terbuka.has(kartu.id),
      })),
    },
  }
}