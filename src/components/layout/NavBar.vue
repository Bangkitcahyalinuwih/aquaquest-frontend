<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()

const menuBuka = ref(false)       // menu mobile
const dropdownBuka = ref(false)   // dropdown nama pengguna
const atTop = ref(true)           // status posisi scroll di paling atas

function cekScroll() {
  const posisiY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0
  atTop.value = posisiY < 20
}

onMounted(() => {
  cekScroll()
  window.addEventListener('scroll', cekScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', cekScroll)
})

// Daftar menu dihitung ulang otomatis (computed) setiap status login atau peran berubah.
const menu = computed(() => {
  if (auth.isAdmin) {
    return [
      { label: 'Dashboard Admin', to: { name: 'admin-dashboard' }, awalan: '/admin', persis: true },
      { label: 'Kelola Biota', to: { name: 'admin-biota' }, awalan: '/admin/biota' },
      { label: 'Kelola Edukasi', to: { name: 'admin-edukasi' }, awalan: '/admin/edukasi' },
      { label: 'Kelola Soal', to: { name: 'admin-soal' }, awalan: '/admin/soal' },
      { label: 'Kelola Kartu', to: { name: 'admin-kartu' }, awalan: '/admin/kartu' },
    ]
  }

  const daftar = [
    { label: 'Beranda', to: { name: 'home' }, awalan: '/', persis: true },
    { label: 'Ensiklopedia', to: { name: 'biota' }, awalan: '/biota' },
    { label: 'Materi Edukasi', to: { name: 'edukasi' }, awalan: '/edukasi' },
    { label: 'Kuis', to: { name: 'kuis' }, awalan: '/kuis' },
  ]

  if (auth.isLoggedIn) {
    daftar.push(
      { label: 'Koleksi', to: { name: 'koleksi' }, awalan: '/koleksi' },
      { label: 'Peringkat', to: { name: 'leaderboard' }, awalan: '/leaderboard' },
      { label: 'Dashboard', to: { name: 'dashboard' }, awalan: '/dashboard' },
    )
  }
  return daftar
})

function aktif(item) {
  return item.persis ? route.path === item.awalan : route.path.startsWith(item.awalan)
}

// Setiap pindah halaman, tutup menu mobile dan dropdown.
watch(
  () => route.fullPath,
  () => {
    menuBuka.value = false
    dropdownBuka.value = false
  },
)

async function keluar() {
  await auth.logout()
  toast.success('Kamu sudah keluar.')
  router.push({ name: 'home' })
}
</script>

<template>
  <nav
    class="sticky top-0 z-50 transition-all duration-300"
    :class="
      atTop
        ? 'border-b bg-white shadow-sm'
        : 'border-b border-white/20 bg-white/30 shadow-none backdrop-blur-md'
    "
  >
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
      <!-- Logo -->
      <RouterLink
        :to="auth.isAdmin ? { name: 'admin-dashboard' } : { name: 'home' }"
        class="flex items-center gap-2 text-xl font-bold text-primary sm:text-2xl"
      >
        <img
          src="/images/logo-aquaquest.png"
          alt="AquaQuest Logo"
          class="h-12 w-auto mix-blend-multiply drop-shadow-sm sm:h-16"
        />
        <span>AquaQuest</span>
      </RouterLink>

      <!-- Menu desktop -->
      <div class="hidden items-center gap-1 lg:flex">
        <RouterLink
          v-for="item in menu"
          :key="item.label"
          :to="item.to"
          class="rounded-md px-3 py-2 text-sm font-medium"
          :class="aktif(item) ? 'bg-secondary/10 text-primary' : 'text-slate-600 hover:bg-slate-50 hover:text-primary'"
        >
          {{ item.label }}
        </RouterLink>
      </div>

      <!-- Sisi kanan desktop -->
      <div class="hidden items-center gap-2 lg:flex">
        <template v-if="!auth.isLoggedIn">
          <RouterLink :to="{ name: 'login' }" class="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary">
            Masuk
          </RouterLink>
          <RouterLink
            :to="{ name: 'register' }"
            class="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-800"
          >
            Daftar
          </RouterLink>
        </template>

        <div v-else class="relative">
          <button
            type="button"
            class="flex items-center gap-1 px-3 py-2 text-sm font-medium text-slate-700 hover:text-primary"
            @click="dropdownBuka = !dropdownBuka"
          >
            {{ auth.user.name }}
            <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
            </svg>
          </button>

          <!-- Lapisan transparan: klik di luar dropdown menutupnya -->
          <div v-if="dropdownBuka" class="fixed inset-0 z-40" @click="dropdownBuka = false" />
          <div v-if="dropdownBuka" class="absolute right-0 z-50 mt-2 w-48 rounded-md border bg-white py-1 shadow-lg">
            <RouterLink
              v-if="auth.isAdmin"
              :to="{ name: 'home' }"
              class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Lihat Situs
            </RouterLink>
            <RouterLink
              v-else
              :to="{ name: 'profil' }"
              class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Profil
            </RouterLink>
            <button
              type="button"
              class="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              @click="keluar"
            >
              Keluar
            </button>
          </div>
        </div>
      </div>

      <!-- Tombol hamburger (mobile) -->
      <button
        type="button"
        class="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Buka menu"
        @click="menuBuka = !menuBuka"
      >
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path v-if="!menuBuka" stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16" />
          <path v-else stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <!-- Menu mobile -->
    <div v-if="menuBuka" class="space-y-1 border-t bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
      <RouterLink
        v-for="item in menu"
        :key="item.label"
        :to="item.to"
        class="block rounded-md px-3 py-2 text-base font-medium"
        :class="aktif(item) ? 'bg-secondary/10 text-primary' : 'text-slate-700 hover:bg-slate-50'"
      >
        {{ item.label }}
      </RouterLink>

      <template v-if="!auth.isLoggedIn">
        <RouterLink :to="{ name: 'login' }" class="block px-3 py-2 text-base font-medium text-slate-700">
          Masuk
        </RouterLink>
        <RouterLink :to="{ name: 'register' }" class="block px-3 py-2 text-base font-semibold text-primary">
          Daftar
        </RouterLink>
      </template>
      <template v-else>
        <RouterLink
          v-if="auth.isAdmin"
          :to="{ name: 'home' }"
          class="block px-3 py-2 text-base font-medium text-slate-700"
        >
          Lihat Situs
        </RouterLink>
        <RouterLink
          v-else
          :to="{ name: 'profil' }"
          class="block px-3 py-2 text-base font-medium text-slate-700"
        >
          Profil
        </RouterLink>
        <button
          type="button"
          class="block w-full px-3 py-2 text-left text-base font-medium text-slate-700"
          @click="keluar"
        >
          Keluar
        </button>
      </template>
    </div>
  </nav>
</template>