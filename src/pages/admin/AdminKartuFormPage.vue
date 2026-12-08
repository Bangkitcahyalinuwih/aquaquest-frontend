<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { biotaAdmin } from '@/api/adminBiota'
import { kartuAdmin } from '@/api/adminKartu'
import { useAdminForm } from '@/composables/useAdminForm'
import FormField from '@/components/ui/FormField.vue'
import ImageField from '@/components/ui/ImageField.vue'
import StateBlock from '@/components/ui/StateBlock.vue'

const { mode, form, errors, memuat, menyimpan, galatMuat, detail, simpan, muatData } = useAdminForm(
  {
    api: kartuAdmin,
    rutDaftar: 'admin-kartu',
    awal: { biota_id: '', nama: '', xp_syarat: '', gambar: null },
  },
)

// Satu biota hanya boleh punya satu kartu, jadi pilihan hanya biota yang belum punya kartu.
const opsiBiota = ref([])
biotaAdmin
  .opsi({ tanpa_kartu: 1 })
  .then((body) => (opsiBiota.value = body.data))
  .catch(() => (opsiBiota.value = []))

// Saat mengubah, biota milik kartu itu sendiri harus tetap tersedia di pilihan.
const daftarBiota = computed(() => {
  const daftar = [...opsiBiota.value]
  const sekarang = detail.value?.biota
  if (sekarang && !daftar.some((b) => b.id === sekarang.id)) {
    daftar.unshift({ id: sekarang.id, nama: sekarang.nama })
  }
  return daftar
})

const kelasInput =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'
</script>

<template>
  <section class="mx-auto max-w-2xl px-4 py-8 sm:px-6">
    <!-- Header Form + Tombol Kembali -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-800">
          {{ mode === 'ubah' ? 'Ubah Kartu' : 'Tambah Kartu' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Hubungkan kartu koleksi dengan spesies biota dan tentukan ambang batas XP pemain.
        </p>
      </div>

      <RouterLink
        :to="{ name: 'admin-kartu' }"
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
        <!-- Bagian 1: Relasi Biota & Identitas Kartu -->
        <div>
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Identitas Kartu
          </h2>
          <div class="mt-4 space-y-4">
            <FormField id="biota_id" label="Biota Terkait" :error="errors.biota_id">
              <select id="biota_id" v-model="form.biota_id" :class="kelasInput">
                <option value="">Pilih biota...</option>
                <option v-for="b in daftarBiota" :key="b.id" :value="b.id">{{ b.nama }}</option>
              </select>
              <p class="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
                <svg class="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                </svg>
                <span>Hanya biota yang belum memiliki kartu yang ditampilkan.</span>
              </p>
            </FormField>

            <FormField id="nama" label="Nama Kartu" :error="errors.nama">
              <input
                id="nama"
                v-model="form.nama"
                type="text"
                placeholder="Contoh: Penjaga Terumbu — Penyu Hijau"
                :class="kelasInput"
              />
            </FormField>

            <FormField id="xp_syarat" label="Syarat XP untuk Membuka" :error="errors.xp_syarat">
              <input
                id="xp_syarat"
                v-model="form.xp_syarat"
                type="number"
                min="0"
                placeholder="Contoh: 100"
                :class="kelasInput"
              />
            </FormField>
          </div>
        </div>

        <!-- Bagian 2: Desain / Gambar Kartu -->
        <div class="border-t border-slate-100 pt-6">
          <h2 class="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Ilustrasi Kartu
          </h2>
          <ImageField
            v-model="form.gambar"
            :label="
              mode === 'ubah'
                ? 'Gambar kartu (kosongkan bila tidak diganti)'
                : 'Gambar kartu (wajib)'
            "
            :url-lama="detail?.gambar_url"
            :error="errors.gambar"
          />
        </div>

        <!-- Tombol Aksi Form -->
        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <RouterLink
            :to="{ name: 'admin-kartu' }"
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
            <span>{{ menyimpan ? 'Menyimpan...' : mode === 'ubah' ? 'Simpan Perubahan' : 'Simpan Kartu' }}</span>
          </button>
        </div>
      </form>
    </StateBlock>
  </section>
</template>