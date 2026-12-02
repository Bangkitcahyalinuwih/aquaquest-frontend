<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useKuis } from '@/composables/useKuis'

const {
  status,
  soal,
  indeks,
  soalSekarang,
  progres,
  waktuTampil,
  sisaDetik,
  terkunci,
  pilihan,
  jawabanBenar,
  hasil,
  pesanError,
  mulai,
  jawab,
} = useKuis()

// Info ringkas di layar awal (sesuaikan angka default dengan konfigurasi kuis)
const info = ref({ soal: 5, menit: 5 })
const opsiHuruf = ['a', 'b', 'c', 'd']

// Warna opsi: hijau untuk jawaban benar (dari server), merah untuk pilihan pemain yang salah.
function kelasOpsi(opsi) {
  if (pilihan.value === null) {
    return 'border-slate-200 bg-white text-slate-700 hover:border-cyan-400 hover:bg-cyan-50/50 hover:shadow-md cursor-pointer'
  }
  if (opsi === jawabanBenar.value) {
    return 'z-10 border-emerald-500 bg-emerald-50 text-emerald-900 shadow-sm shadow-emerald-100 cursor-default'
  }
  if (opsi === pilihan.value) {
    return 'z-10 border-red-400 bg-red-50 text-red-900 shadow-sm shadow-red-100 cursor-default'
  }
  return 'border-slate-100 bg-slate-50 text-slate-400 opacity-50 grayscale-[50%] cursor-default'
}

function kelasHuruf(opsi) {
  if (pilihan.value === null) return 'text-slate-600'
  if (opsi === jawabanBenar.value) return 'border-emerald-300 text-emerald-600'
  if (opsi === pilihan.value) return 'border-red-300 text-red-500'
  return 'text-slate-600'
}
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6">
    <div class="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-cyan-900/5">
      <!-- STATE 0: LAYAR AWAL -->
      <div v-if="status === 'awal'" class="p-8 text-center sm:p-12">
        <div class="mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-cyan-100 shadow-inner">
          <svg class="h-10 w-10 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
          </svg>
        </div>
        <h1 class="text-2xl font-extrabold text-slate-800 sm:text-3xl">Siap menguji pengetahuanmu?</h1>
        <p class="mt-2 text-slate-500">Jawab soal tentang biota perairan sebelum waktu habis.</p>

        <div class="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
          <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Jumlah soal</p>
            <p class="mt-1 text-xl font-black text-slate-800">{{ info.soal }} soal</p>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Waktu</p>
            <p class="mt-1 text-xl font-black text-slate-800">{{ info.menit }} menit</p>
          </div>
          <div class="rounded-2xl border border-cyan-100 bg-cyan-50 p-4">
            <p class="text-xs font-bold uppercase tracking-wider text-cyan-600">XP</p>
            <p class="mt-1 text-sm font-semibold text-cyan-800">Dihitung untuk kuis pertama tiap hari</p>
          </div>
        </div>

        <ul class="mx-auto mt-6 max-w-md list-disc space-y-1 pl-5 text-left text-sm text-slate-500">
          <li>Jawaban yang sudah dikirim tidak bisa diubah.</li>
          <li>Soal yang tidak dijawab tidak mendapat poin.</li>
        </ul>

        <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            class="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 px-8 py-3 font-semibold text-white transition-all hover:shadow-lg hover:shadow-cyan-500/30 sm:w-auto"
            @click="mulai"
          >
            Mulai Kuis
          </button>
          <RouterLink
            :to="{ name: 'dashboard' }"
            class="w-full rounded-xl border-2 border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 sm:w-auto"
          >
            Kembali ke Dashboard
          </RouterLink>
        </div>
      </div>

      <!-- Memuat -->
      <div v-else-if="status === 'memuat'" class="flex flex-col items-center justify-center py-24">
        <svg class="mb-4 h-10 w-10 animate-spin text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p class="animate-pulse text-lg font-medium text-slate-500">Mempersiapkan soal kuis...</p>
      </div>

      <!-- Gagal (misalnya belum ada soal) -->
      <div v-else-if="status === 'gagal'" class="px-6 py-20 text-center">
        <div class="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <svg class="h-8 w-8 text-red-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p class="mb-2 text-lg font-bold text-slate-800">{{ pesanError }}</p>
        <p class="mb-6 text-sm text-slate-500">Terjadi kendala saat memuat kuis.</p>
        <div class="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            class="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-cyan-500/30 sm:w-auto"
            @click="mulai"
          >
            Coba lagi
          </button>
          <RouterLink
            :to="{ name: 'home' }"
            class="w-full rounded-xl border-2 border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 sm:w-auto"
          >
            Beranda
          </RouterLink>
        </div>
      </div>

      <!-- Sedang mengerjakan -->
      <div v-else-if="status === 'berjalan'" class="p-6 sm:p-8 md:p-10">
        <div class="mb-5 flex items-end justify-between">
          <div>
            <p class="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">Pertanyaan</p>
            <p class="text-xl font-black text-slate-800">
              <span class="text-cyan-600">{{ indeks + 1 }}</span>
              <span class="mx-1 text-slate-400">/</span>
              <span>{{ soal.length }}</span>
            </p>
          </div>

          <div
            class="flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-lg font-bold shadow-sm transition-colors duration-300"
            :class="sisaDetik <= 10 ? 'animate-pulse border-red-200 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'"
          >
            <svg class="h-5 w-5" :class="sisaDetik <= 10 ? 'text-red-500' : 'text-slate-400'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ waktuTampil }}</span>
          </div>
        </div>

        <div class="mb-7 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner">
          <div
            class="h-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-cyan-600 transition-all duration-500 ease-out"
            :style="{ width: progres + '%' }"
          />
        </div>

        <!-- Soal tebak gambar -->
        <div
          v-if="soalSekarang.tipe === 'gambar' && soalSekarang.gambar_url"
          class="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm"
        >
          <img
            :src="soalSekarang.gambar_url"
            alt="Gambar soal"
            class="mx-auto max-h-64 w-full rounded-xl object-contain"
          />
        </div>

        <h1 class="mb-8 text-xl font-bold leading-snug text-slate-800 sm:text-2xl">
          {{ soalSekarang.pertanyaan }}
        </h1>

        <div class="grid grid-cols-1 gap-3 sm:gap-4">
          <button
            v-for="opsi in opsiHuruf"
            :key="opsi"
            type="button"
            :disabled="terkunci"
            class="group flex min-h-[44px] w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all duration-200"
            :class="kelasOpsi(opsi)"
            @click="jawab(opsi)"
          >
            <span
              class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white font-bold shadow-sm transition-colors group-hover:border-cyan-300"
              :class="kelasHuruf(opsi)"
            >
              {{ opsi.toUpperCase() }}
            </span>
            <span class="text-[15px] font-medium leading-tight sm:text-base">
              {{ soalSekarang['opsi_' + opsi] }}
            </span>
          </button>
        </div>

        <p v-if="pesanError" class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-center text-sm text-red-600">
          {{ pesanError }}
        </p>
      </div>

      <!-- Selesai -->
      <div v-else-if="status === 'selesai'" class="p-8 text-center sm:p-10">
        <div class="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-cyan-100 shadow-inner">
          <span class="text-4xl">🏆</span>
        </div>
        <h1 class="mb-2 bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-2xl font-extrabold text-transparent sm:text-3xl">
          Kuis Selesai!
        </h1>
        <p class="mb-6 font-medium text-slate-500">Kerja bagus! Berikut adalah hasil akhirmu.</p>

        <div class="mx-auto mb-6 grid max-w-sm grid-cols-2 gap-4">
          <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p class="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">Jawaban Benar</p>
            <p class="text-2xl font-black text-slate-800">
              <span>{{ hasil.jumlah_benar }}</span>
              <span class="mx-1 text-lg text-slate-400">/</span>
              <span class="text-lg text-slate-500">{{ soal.length }}</span>
            </p>
          </div>
          <div class="rounded-2xl border border-cyan-100 bg-cyan-50 p-4">
            <p class="mb-1 text-xs font-bold uppercase tracking-wider text-cyan-600">XP Didapat</p>
            <p class="text-2xl font-black text-cyan-800">+{{ hasil.xp_didapat }}</p>
          </div>
        </div>

        <p class="mb-2 font-medium text-slate-700">
          Level sekarang: <strong class="text-lg text-cyan-700">{{ hasil.level }}</strong>
        </p>

        <div
          v-if="hasil.sudah_main_hari_ini"
          class="mx-auto mb-4 max-w-sm rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700"
        >
          XP tidak bertambah karena kamu sudah mendapat XP hari ini. Sesi ini hanya latihan.
        </div>

        <div
          v-if="hasil.kartu_baru && hasil.kartu_baru.length"
          class="mx-auto mt-4 max-w-sm rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-4 text-white shadow-lg"
        >
          <p class="mb-1 text-xs font-bold uppercase tracking-wider text-indigo-100">✨ Kartu baru terbuka!</p>
          <p class="font-semibold">{{ hasil.kartu_baru.join(', ') }}</p>
        </div>

        <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            class="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-cyan-500/30 sm:w-auto"
            @click="mulai"
          >
            Main lagi
          </button>
          <RouterLink
            :to="{ name: 'koleksi' }"
            class="w-full rounded-xl border-2 border-cyan-500 bg-white px-6 py-3 text-sm font-semibold text-cyan-700 transition-all hover:bg-cyan-50 sm:w-auto"
          >
            Lihat Koleksi
          </RouterLink>
          <RouterLink
            :to="{ name: 'dashboard' }"
            class="w-full rounded-xl border-2 border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 sm:w-auto"
          >
            Dashboard
          </RouterLink>
        </div>
      </div>

      <!-- Waktu habis -->
      <div v-else-if="status === 'habis_waktu'" class="px-6 py-16 text-center">
        <div class="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <span class="text-5xl">⏰</span>
        </div>
        <h1 class="mb-2 text-2xl font-extrabold text-red-600 sm:text-3xl">Waktu Habis!</h1>
        <p class="mx-auto mb-8 max-w-sm font-medium text-slate-600">
          Sesi ini tidak dihitung. Coba lagi dan jawab lebih cepat.
        </p>
        <button
          type="button"
          class="inline-block rounded-xl bg-red-500 px-8 py-3 font-semibold text-white shadow-md transition-all hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/30"
          @click="mulai"
        >
          Coba lagi
        </button>
      </div>
    </div>
  </section>
</template>