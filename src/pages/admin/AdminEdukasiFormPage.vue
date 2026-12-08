<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { biotaAdmin } from '@/api/adminBiota'
import { edukasiAdmin } from '@/api/adminEdukasi'
import { useAdminForm } from '@/composables/useAdminForm'
import FormField from '@/components/ui/FormField.vue'
import ImageField from '@/components/ui/ImageField.vue'
import StateBlock from '@/components/ui/StateBlock.vue'

const { mode, form, errors, memuat, menyimpan, galatMuat, detail, simpan, muatData } = useAdminForm(
  {
    api: edukasiAdmin,
    rutDaftar: 'admin-edukasi',
    awal: { judul: '', isi: '', biota_id: '', gambar: null },
  },
)

// Pilihan biota untuk <select> (kosong = artikel umum)
const daftarBiota = ref([])
biotaAdmin
  .opsi()
  .then((body) => (daftarBiota.value = body.data))
  .catch(() => (daftarBiota.value = []))

const kelasInput =
  'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20'
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-8 sm:px-6">
    <!-- Header Form + Tombol Kembali -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-800">
          {{ mode === 'ubah' ? 'Ubah Artikel' : 'Tambah Artikel' }}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Susun materi edukasi ekosistem laut dan hubungkan dengan spesies biota bila relevan.
        </p>
      </div>

      <RouterLink
        :to="{ name: 'admin-edukasi' }"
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
        <!-- Bagian 1: Informasi Artikel -->
        <div>
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Informasi Artikel
          </h2>
          <div class="mt-4 space-y-4">
            <FormField id="judul" label="Judul Artikel" :error="errors.judul">
              <input
                id="judul"
                v-model="form.judul"
                type="text"
                placeholder="Contoh: Mengapa Terumbu Karang Penting bagi Ekosistem Laut?"
                :class="kelasInput"
              />
            </FormField>

            <FormField id="biota_id" label="Biota Terkait (Opsional)" :error="errors.biota_id">
              <select id="biota_id" v-model="form.biota_id" :class="kelasInput">
                <option value="">Artikel umum (tidak terkait biota)</option>
                <option v-for="b in daftarBiota" :key="b.id" :value="b.id">{{ b.nama }}</option>
              </select>
            </FormField>
          </div>
        </div>

        <!-- Bagian 2: Isi Materi -->
        <div class="border-t border-slate-100 pt-6">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Konten Edukasi
          </h2>
          <div class="mt-4">
            <FormField id="isi" label="Isi Artikel" :error="errors.isi">
              <textarea
                id="isi"
                v-model="form.isi"
                rows="12"
                placeholder="Tuliskan isi lengkap materi edukasi di sini..."
                :class="kelasInput"
              ></textarea>
            </FormField>
          </div>
        </div>

        <!-- Bagian 3: Gambar Sampul -->
        <div class="border-t border-slate-100 pt-6">
          <h2 class="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Gambar Sampul
          </h2>
          <ImageField v-model="form.gambar" :url-lama="detail?.gambar_url" :error="errors.gambar" />
        </div>

        <!-- Tombol Aksi Form -->
        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <RouterLink
            :to="{ name: 'admin-edukasi' }"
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
            <span>{{ menyimpan ? 'Menyimpan...' : mode === 'ubah' ? 'Simpan Perubahan' : 'Simpan Artikel' }}</span>
          </button>
        </div>
      </form>
    </StateBlock>
  </section>
</template>