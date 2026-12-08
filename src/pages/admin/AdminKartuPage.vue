<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { kartuAdmin } from '@/api/adminKartu'
import { useAdminList } from '@/composables/useAdminList'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import StateBlock from '@/components/ui/StateBlock.vue'

const { items, meta, loading, error, muatUlang, keHalaman, dihapus, menghapus, konfirmasiHapus } =
  useAdminList(kartuAdmin)

const pesanHapus = computed(() =>
  dihapus.value
    ? `Hapus kartu "${dihapus.value.nama}"? Kartu ini juga hilang dari koleksi pemain yang sudah memilikinya.`
    : '',
)
</script>

<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <!-- Header Halaman -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-800">Kelola Kartu</h1>
        <p class="mt-1 text-sm text-slate-500">
          Daftar kartu koleksi biota laut beserta syarat total XP untuk membukanya.
        </p>
      </div>

      <RouterLink
        :to="{ name: 'admin-kartu-baru' }"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 active:scale-[0.99]"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span>Tambah Kartu</span>
      </RouterLink>
    </div>

    <StateBlock
      :loading="loading"
      :error="error"
      :empty="!loading && !error && items.length === 0"
      empty-text="Belum ada kartu."
      @retry="muatUlang"
    >
      <!-- Tabel Kartu Koleksi -->
      <div class="mt-6 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead class="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th class="px-4 py-3.5">Gambar</th>
                <th class="px-4 py-3.5">Nama Kartu</th>
                <th class="px-4 py-3.5">Biota</th>
                <th class="px-4 py-3.5 text-center">Syarat XP</th>
                <th class="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 bg-white">
              <tr
                v-for="k in items"
                :key="k.id"
                class="transition-colors hover:bg-cyan-50/40"
              >
                <!-- Gambar / Fallback -->
                <td class="px-4 py-3">
                  <img
                    v-if="k.gambar_url"
                    :src="k.gambar_url"
                    :alt="k.nama"
                    class="h-12 w-16 rounded-lg object-cover ring-1 ring-slate-200"
                  />
                  <div
                    v-else
                    class="flex h-12 w-16 items-center justify-center rounded-lg bg-slate-100 text-slate-400 ring-1 ring-slate-200/80"
                  >
                    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                    </svg>
                  </div>
                </td>

                <!-- Nama Kartu -->
                <td class="px-4 py-3">
                  <p class="font-semibold text-slate-800">{{ k.nama }}</p>
                </td>

                <!-- Biota Terkait Pill -->
                <td class="whitespace-nowrap px-4 py-3">
                  <span
                    v-if="k.biota?.nama"
                    class="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-700 ring-1 ring-cyan-200/80"
                  >
                    <span class="h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
                    {{ k.biota.nama }}
                  </span>
                  <span v-else class="text-xs text-slate-400">-</span>
                </td>

                <!-- Syarat XP Pill -->
                <td class="whitespace-nowrap px-4 py-3 text-center">
                  <span class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200/80">
                    <svg class="h-3.5 w-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                    </svg>
                    <span>{{ k.xp_syarat }} XP</span>
                  </span>
                </td>

                <!-- Tombol Aksi Berikon -->
                <td class="whitespace-nowrap px-4 py-3 text-right">
                  <div class="inline-flex items-center justify-end gap-2">
                    <RouterLink
                      :to="{ name: 'admin-kartu-edit', params: { id: k.id } }"
                      class="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/80 transition hover:bg-sky-100"
                    >
                      <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                      </svg>
                      <span>Ubah</span>
                    </RouterLink>

                    <button
                      type="button"
                      class="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200/80 transition hover:bg-rose-100"
                      @click="dihapus = k"
                    >
                      <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                      <span>Hapus</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="mt-4">
        <PaginationBar :meta="meta" @ubah="keHalaman" />
      </div>
    </StateBlock>

    <ConfirmDialog
      :buka="dihapus !== null"
      :pesan="pesanHapus"
      :loading="menghapus"
      @ya="konfirmasiHapus"
      @batal="dihapus = null"
    />
  </section>
</template>