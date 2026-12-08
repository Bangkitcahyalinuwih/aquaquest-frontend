<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { getAdminDashboard } from '@/api/adminDashboard'
import { useAsyncData } from '@/composables/useAsyncData'
import StateBlock from '@/components/ui/StateBlock.vue'

const { data, loading, error, muat } = useAsyncData(getAdminDashboard)
muat()

const d = computed(() => data.value?.data)

const statistik = computed(() =>
  d.value
    ? [
        {
          label: 'Total Biota',
          angka: d.value.jumlah_biota,
          iconBg: 'bg-cyan-50 text-cyan-600 ring-cyan-100',
          icon: 'biota',
        },
        {
          label: 'Materi Edukasi',
          angka: d.value.jumlah_edukasi,
          iconBg: 'bg-sky-50 text-sky-600 ring-sky-100',
          icon: 'edukasi',
        },
        {
          label: 'Bank Soal',
          angka: d.value.jumlah_soal,
          iconBg: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
          icon: 'soal',
        },
        {
          label: 'Koleksi Kartu',
          angka: d.value.jumlah_kartu,
          iconBg: 'bg-amber-50 text-amber-600 ring-amber-100',
          icon: 'kartu',
        },
        {
          label: 'Total Pemain',
          angka: d.value.jumlah_pemain,
          iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
          icon: 'pemain',
        },
        {
          label: 'Sesi Selesai',
          angka: d.value.sesi_selesai,
          iconBg: 'bg-purple-50 text-purple-600 ring-purple-100',
          icon: 'sesi',
        },
      ]
    : [],
)

const rtf = new Intl.RelativeTimeFormat('id', { numeric: 'auto' })
function waktuRelatif(iso) {
  const menit = Math.round((new Date(iso) - new Date()) / 60000)
  if (Math.abs(menit) < 60) return rtf.format(menit, 'minute')
  if (Math.abs(menit) < 60 * 24) return rtf.format(Math.round(menit / 60), 'hour')
  return rtf.format(Math.round(menit / 60 / 24), 'day')
}

const pintasan = [
  {
    label: 'Tambah Biota',
    to: { name: 'admin-biota-baru' },
    icon: 'biota',
    badgeClass: 'bg-cyan-50 text-cyan-600 ring-cyan-200 group-hover:bg-cyan-600 group-hover:text-white',
    hoverBorder: 'hover:border-cyan-300',
  },
  {
    label: 'Tambah Edukasi',
    to: { name: 'admin-edukasi-baru' },
    icon: 'edukasi',
    badgeClass: 'bg-sky-50 text-sky-600 ring-sky-200 group-hover:bg-sky-600 group-hover:text-white',
    hoverBorder: 'hover:border-sky-300',
  },
  {
    label: 'Tambah Soal',
    to: { name: 'admin-soal-baru' },
    icon: 'soal',
    badgeClass: 'bg-indigo-50 text-indigo-600 ring-indigo-200 group-hover:bg-indigo-600 group-hover:text-white',
    hoverBorder: 'hover:border-indigo-300',
  },
  {
    label: 'Tambah Kartu',
    to: { name: 'admin-kartu-baru' },
    icon: 'kartu',
    badgeClass: 'bg-amber-50 text-amber-600 ring-amber-200 group-hover:bg-amber-500 group-hover:text-white',
    hoverBorder: 'hover:border-amber-300',
  },
]

function warnaPeringkat(index) {
  if (index === 0) return 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
  if (index === 1) return 'bg-slate-200 text-slate-700 ring-1 ring-slate-300'
  if (index === 2) return 'bg-orange-100 text-orange-800 ring-1 ring-orange-300'
  return 'bg-slate-100 text-slate-600'
}

function warnaSkor(benar) {
  if (benar >= 4) return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
  if (benar >= 3) return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
  return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
}
</script>

<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <!-- Header Bersih -->
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-800">Dashboard Admin</h1>
      <p class="mt-1 text-sm text-slate-500">
        Ringkasan konten biota laut, materi edukasi, dan aktivitas kuis pemain.
      </p>
    </div>

    <StateBlock :loading="loading" :error="error" @retry="muat()">
      <div v-if="d" class="mt-6 space-y-6">
        <!-- Kartu Statistik 6 Kolom -->
        <div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          <div
            v-for="item in statistik"
            :key="item.label"
            class="group rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div class="flex items-center justify-between">
              <div
                class="flex h-10 w-10 items-center justify-center rounded-lg ring-1"
                :class="item.iconBg"
              >
                <!-- Ikon Biota -->
                <svg v-if="item.icon === 'biota'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 12c-2.5-3.5-6-5.25-10.5-5.25-2.7 0-5.1.85-7.1 2.25L4.5 12l-1.85 3c2 1.4 4.4 2.25 7.1 2.25 4.5 0 8-1.75 10.5-5.25z" />
                  <circle cx="15.5" cy="11.5" r="1" fill="currentColor" />
                </svg>
                <!-- Ikon Edukasi -->
                <svg v-else-if="item.icon === 'edukasi'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
                <!-- Ikon Soal -->
                <svg v-else-if="item.icon === 'soal'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                </svg>
                <!-- Ikon Kartu -->
                <svg v-else-if="item.icon === 'kartu'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                </svg>
                <!-- Ikon Pemain -->
                <svg v-else-if="item.icon === 'pemain'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                <!-- Ikon Sesi -->
                <svg v-else class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span class="text-2xl font-extrabold text-slate-800">{{ item.angka }}</span>
            </div>
            <p class="mt-3 text-xs font-medium text-slate-500">{{ item.label }}</p>
          </div>
        </div>

        <!-- Panel 2 Kolom: Pemain Teratas & Sesi Terbaru -->
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <!-- Pemain Teratas -->
          <div class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
              <div class="flex items-center gap-2">
                <svg class="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
                </svg>
                <h2 class="font-semibold text-slate-800">Pemain Teratas</h2>
              </div>
              <span class="text-xs font-medium text-slate-400">Top 5 XP</span>
            </div>

            <div class="divide-y divide-slate-100 px-5">
              <p v-if="!d.pemain_teratas.length" class="py-8 text-center text-sm text-slate-500">
                Belum ada pemain terdaftar.
              </p>
              <div
                v-for="(p, i) in d.pemain_teratas"
                :key="p.id"
                class="flex items-center justify-between py-3 transition hover:bg-slate-50/60"
              >
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                    :class="warnaPeringkat(i)"
                  >
                    {{ i + 1 }}
                  </span>
                  <span class="font-medium text-slate-700">{{ p.name }}</span>
                </div>

                <div class="flex items-center gap-2 text-xs">
                  <span class="rounded-full bg-cyan-50 px-2.5 py-0.5 font-semibold text-cyan-700 ring-1 ring-cyan-200/70">
                    Level {{ p.level }}
                  </span>
                  <span class="font-semibold text-slate-600">{{ p.total_xp }} XP</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Sesi Kuis Terbaru -->
          <div class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
              <div class="flex items-center gap-2">
                <svg class="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 class="font-semibold text-slate-800">Sesi Kuis Terbaru</h2>
              </div>
              <span class="text-xs font-medium text-slate-400">Aktivitas Terkini</span>
            </div>

            <div class="divide-y divide-slate-100 px-5">
              <p v-if="!d.sesi_terbaru.length" class="py-8 text-center text-sm text-slate-500">
                Belum ada sesi kuis yang selesai.
              </p>
              <div
                v-for="(s, i) in d.sesi_terbaru"
                :key="i"
                class="flex items-center justify-between py-3 transition hover:bg-slate-50/60"
              >
                <div class="flex items-center gap-2.5">
                  <span class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                    {{ s.pemain?.charAt(0)?.toUpperCase() || '?' }}
                  </span>
                  <div>
                    <p class="text-sm font-medium text-slate-700">{{ s.pemain }}</p>
                    <p class="text-xs text-slate-400">{{ waktuRelatif(s.selesai_at) }}</p>
                  </div>
                </div>

                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="warnaSkor(s.jumlah_benar)"
                >
                  {{ s.jumlah_benar }}/5 benar
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Pintasan Tambah Konten (4 Kolom Sejajar di Bawah Card) -->
        <div>
          <h2 class="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pintasan Tambah Konten
          </h2>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <RouterLink
              v-for="p in pintasan"
              :key="p.label"
              :to="p.to"
              class="group flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              :class="p.hoverBorder"
            >
              <div class="flex items-center gap-3">
                <span
                  class="flex h-8 w-8 items-center justify-center rounded-lg ring-1 transition-colors"
                  :class="p.badgeClass"
                >
                  <!-- Ikon Biota -->
                  <svg v-if="p.icon === 'biota'" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 12c-2.5-3.5-6-5.25-10.5-5.25-2.7 0-5.1.85-7.1 2.25L4.5 12l-1.85 3c2 1.4 4.4 2.25 7.1 2.25 4.5 0 8-1.75 10.5-5.25z" />
                    <circle cx="15.5" cy="11.5" r="1" fill="currentColor" />
                  </svg>
                  <!-- Ikon Edukasi -->
                  <svg v-else-if="p.icon === 'edukasi'" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                  </svg>
                  <!-- Ikon Soal -->
                  <svg v-else-if="p.icon === 'soal'" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                  </svg>
                  <!-- Ikon Kartu -->
                  <svg v-else class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
                  </svg>
                </span>
                <span>{{ p.label }}</span>
              </div>

              <span class="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 transition-colors group-hover:bg-primary group-hover:text-white">
                +
              </span>
            </RouterLink>
          </div>
        </div>
      </div>
    </StateBlock>
  </section>
</template>