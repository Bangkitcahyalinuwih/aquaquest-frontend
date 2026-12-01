<script setup>
import { reactive, ref } from 'vue'
import FormField from '@/components/ui/FormField.vue'
import { updateProfil } from '@/api/profil'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { errorMessage, validationErrors } from '@/utils/errors'

const auth = useAuthStore()
const toast = useToastStore()

const form = reactive({
  name: auth.user.name,
  current_password: '',
  password: '',
  password_confirmation: '',
})
const errors = ref({})
const loading = ref(false)

async function submit() {
  loading.value = true
  errors.value = {}

  // Kirim kolom kata sandi hanya bila pengguna mengisinya (kontrak: ketiganya harus ada bersama).
  const payload = { name: form.name }
  if (form.password) {
    payload.current_password = form.current_password
    payload.password = form.password
    payload.password_confirmation = form.password_confirmation
  }

  try {
    const body = await updateProfil(payload)
    auth.updateUser(body.data) // navbar langsung memakai nama baru
    form.current_password = form.password = form.password_confirmation = ''
    toast.success('Profil berhasil diperbarui.')
  } catch (e) {
    errors.value = validationErrors(e)
    if (!Object.keys(errors.value).length) toast.error(errorMessage(e))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    <!-- Kartu Header Profil & Statistik -->
    <div class="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-sm">
      <div class="bg-gradient-to-r from-[#0E7490] via-[#0284C7] to-[#0D9488] px-6 py-6 text-white">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-4">
            <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold ring-1 ring-white/30">
              {{ (form.name || auth.user.name || 'P').charAt(0).toUpperCase() }}
            </div>
            <div class="min-w-0">
              <p class="text-xs font-medium uppercase tracking-wider text-cyan-100">Profil Pengguna</p>
              <h1 class="truncate text-2xl font-bold">{{ form.name || auth.user.name }}</h1>
              <p class="truncate text-sm text-cyan-100">{{ auth.user.email }}</p>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2.5 sm:min-w-[270px]">
            <div class="rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
              <p class="text-lg font-bold leading-tight">{{ auth.user.level }}</p>
              <p class="text-[11px] text-cyan-100">Level</p>
            </div>
            <div class="rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
              <p class="text-lg font-bold leading-tight">{{ auth.user.total_xp }}</p>
              <p class="text-[11px] text-cyan-100">Total XP</p>
            </div>
            <div class="rounded-xl bg-white/15 px-3 py-2 text-center backdrop-blur-sm">
              <p class="truncate text-xs font-semibold leading-tight pt-1">{{ auth.user.email }}</p>
              <p class="mt-0.5 text-[11px] text-cyan-100">Email</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Form Edit Profil & Ganti Kata Sandi -->
    <form class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2" @submit.prevent="submit">
      <!-- Kartu Kiri: Informasi Akun -->
      <div class="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div class="space-y-4">
          <div class="border-b border-slate-100 pb-3">
            <h2 class="text-base font-semibold text-primary">Informasi Akun</h2>
            <p class="text-xs text-slate-500">Nama baru akan langsung diperbarui di navbar dan profilmu.</p>
          </div>

          <FormField id="name" label="Nama" :error="errors.name">
            <input
              id="name"
              v-model="form.name"
              type="text"
              required
              class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-primary"
            />
          </FormField>
        </div>

        <div class="mt-6 border-t border-slate-100 pt-4">
          <button
            type="submit"
            :disabled="loading"
            class="w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 disabled:opacity-60 sm:w-auto"
          >
            {{ loading ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </div>

      <!-- Kartu Kanan: Ganti Kata Sandi -->
      <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div class="border-b border-slate-100 pb-3">
          <h2 class="text-base font-semibold text-primary">Ganti Kata Sandi</h2>
          <p class="text-xs text-slate-500">Kosongkan bila tidak ingin mengganti kata sandi.</p>
        </div>

        <div class="mt-4 space-y-4">
          <FormField id="current_password" label="Kata sandi saat ini" :error="errors.current_password">
            <input
              id="current_password"
              v-model="form.current_password"
              type="password"
              autocomplete="current-password"
              class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-primary"
            />
          </FormField>

          <FormField id="password" label="Kata sandi baru (minimal 8 karakter)" :error="errors.password">
            <input
              id="password"
              v-model="form.password"
              type="password"
              autocomplete="new-password"
              class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-primary"
            />
          </FormField>

          <FormField id="password_confirmation" label="Ulangi kata sandi baru" :error="errors.password_confirmation">
            <input
              id="password_confirmation"
              v-model="form.password_confirmation"
              type="password"
              autocomplete="new-password"
              class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-primary"
            />
          </FormField>
        </div>
      </div>
    </form>
  </section>
</template>