<script setup>
import { RouterLink } from 'vue-router'
import { biotaAdmin } from '@/api/adminBiota'
import { useAdminForm } from '@/composables/useAdminForm'
import FormField from '@/components/ui/FormField.vue'
import ImageField from '@/components/ui/ImageField.vue'
import StateBlock from '@/components/ui/StateBlock.vue'

const { mode, form, errors, memuat, menyimpan, galatMuat, detail, simpan, muatData } = useAdminForm(
  {
    api: biotaAdmin,
    rutDaftar: 'admin-biota',
    awal: {
      nama: '',
      nama_latin: '',
      kategori: '',
      status_konservasi: '',
      habitat: '',
      deskripsi: '',
      latitude: '',
      longitude: '',
      gambar: null,
    },
  },
)

const kategoriUsulan = [
  'Ikan',
  'Mamalia Laut',
  'Reptil Laut',
  'Moluska',
  'Terumbu Karang',
  'Krustasea',
]

const opsiStatusKonservasi = [
  { kode: 'LC', label: 'LC — Least Concern (Risiko Rendah)' },
  { kode: 'NT', label: 'NT — Near Threatened (Hampir Terancam)' },
  { kode: 'VU', label: 'VU — Vulnerable (Rentan)' },
  { kode: 'EN', label: 'EN — Endangered (Terancam Punah)' },
  { kode: 'CR', label: 'CR — Critically Endangered (Kritis)' },
]

const kelasInput =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <!-- Header Form + Tombol Kembali -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-800">
          {{ mode === 'ubah' ? 'Ubah Biota' : 'Tambah Biota' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Lengkapi informasi spesies, status konservasi, koordinat peta, dan foto biota laut.
        </p>
      </div>

      <RouterLink
        :to="{ name: 'admin-biota' }"
        class="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 hover:text-slate-800"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        <span>Kembali</span>
      </RouterLink>
    </div>

    <StateBlock :loading="memuat" :error="galatMuat" @retry="muatData">
      <form
        class="mt-6 space-y-6 rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
        @submit.prevent="simpan"
      >
        <!-- Bagian 1: Identitas & Klasifikasi -->
        <div>
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Identitas &amp; Klasifikasi
          </h2>
          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="nama" label="Nama Biota" :error="errors.nama">
              <input
                id="nama"
                v-model="form.nama"
                type="text"
                placeholder="Contoh: Penyu Hijau"
                :class="kelasInput"
              />
            </FormField>

            <FormField id="nama_latin" label="Nama Latin" :error="errors.nama_latin">
              <input
                id="nama_latin"
                v-model="form.nama_latin"
                type="text"
                placeholder="Contoh: Chelonia mydas"
                class="italic"
                :class="kelasInput"
              />
            </FormField>

            <FormField id="kategori" label="Kategori" :error="errors.kategori">
              <input
                id="kategori"
                v-model="form.kategori"
                list="usulan-kategori"
                type="text"
                placeholder="Pilih atau ketik kategori..."
                :class="kelasInput"
              />
              <datalist id="usulan-kategori">
                <option v-for="k in kategoriUsulan" :key="k" :value="k" />
              </datalist>
            </FormField>

            <FormField
              id="status_konservasi"
              label="Status Konservasi (IUCN)"
              :error="errors.status_konservasi"
            >
              <select
                id="status_konservasi"
                v-model="form.status_konservasi"
                :class="kelasInput"
              >
                <option value="">Pilih status konservasi...</option>
                <option
                  v-for="s in opsiStatusKonservasi"
                  :key="s.kode"
                  :value="s.kode"
                >
                  {{ s.label }}
                </option>
              </select>
            </FormField>
          </div>
        </div>

        <!-- Bagian 2: Habitat & Deskripsi -->
        <div class="border-t border-slate-100 pt-6">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Habitat &amp; Deskripsi
          </h2>
          <div class="mt-4 space-y-4">
            <FormField id="habitat" label="Habitat" :error="errors.habitat">
              <input
                id="habitat"
                v-model="form.habitat"
                type="text"
                placeholder="Contoh: Perairan pesisir dangkal dan padang lamun"
                :class="kelasInput"
              />
            </FormField>

            <FormField id="deskripsi" label="Deskripsi" :error="errors.deskripsi">
              <textarea
                id="deskripsi"
                v-model="form.deskripsi"
                rows="5"
                placeholder="Tuliskan ciri fisik, perilaku, dan peran ekologis biota..."
                :class="kelasInput"
              ></textarea>
            </FormField>
          </div>
        </div>

        <!-- Bagian 3: Koordinat Peta -->
        <div class="border-t border-slate-100 pt-6">
          <div class="flex items-center gap-1.5">
            <svg class="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Titik Persebaran Peta
            </h2>
          </div>

          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="latitude" label="Latitude (contoh: -5.77)" :error="errors.latitude">
              <input
                id="latitude"
                v-model="form.latitude"
                type="number"
                step="any"
                placeholder="-5.77"
                :class="kelasInput"
              />
            </FormField>

            <FormField id="longitude" label="Longitude (contoh: 105.17)" :error="errors.longitude">
              <input
                id="longitude"
                v-model="form.longitude"
                type="number"
                step="any"
                placeholder="105.17"
                :class="kelasInput"
              />
            </FormField>
          </div>
        </div>

        <!-- Bagian 4: Unggah Gambar -->
        <div class="border-t border-slate-100 pt-6">
          <h2 class="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Foto Biota
          </h2>
          <ImageField v-model="form.gambar" :url-lama="detail?.gambar_url" :error="errors.gambar" />
        </div>

        <!-- Tombol Aksi Form -->
        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <RouterLink
            :to="{ name: 'admin-biota' }"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Batal</span>
          </RouterLink>

          <button
            type="submit"
            :disabled="menyimpan"
            class="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              v-if="menyimpan"
              class="h-4 w-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
            </svg>
            <svg
              v-else
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2.2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            <span>{{ menyimpan ? 'Menyimpan...' : mode === 'ubah' ? 'Simpan Perubahan' : 'Simpan Biota' }}</span>
          </button>
        </div>
      </form>
    </StateBlock>
  </section>
</template>