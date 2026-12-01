<script setup>
import { computed, ref } from 'vue'
import { getKoleksi } from '@/api/koleksi'
import { useAsyncData } from '@/composables/useAsyncData'
import StateBlock from '@/components/ui/StateBlock.vue'

const { data, loading, error, muat } = useAsyncData(getKoleksi)
muat()

const gambarGagal = ref({})

const kartu = computed(() => data.value?.data.kartu ?? [])
const totalXp = computed(() => data.value?.data.total_xp ?? 0)
const jumlahTerbuka = computed(() => kartu.value.filter((k) => k.terbuka).length)

function punyaGambar(k) {
  return Boolean(k.gambar_url && String(k.gambar_url).trim() && !gambarGagal.value[k.id])
}

function tandaiGagal(id) {
  gambarGagal.value = { ...gambarGagal.value, [id]: true }
}
</script>

<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <h1 class="text-2xl font-bold text-primary">Koleksi Kartu</h1>

    <StateBlock
      :loading="loading"
      :error="error"
      :empty="!loading && !error && kartu.length === 0"
      empty-text="Belum ada kartu tersedia."
      @retry="muat()"
    >
      <p class="mt-2 text-slate-600">
        Kamu memiliki <strong>{{ jumlahTerbuka }}</strong> dari <strong>{{ kartu.length }}</strong> kartu. Total XP: <strong>{{ totalXp }}</strong>
      </p>

      <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <div
          v-for="k in kartu"
          :key="k.id"
          class="overflow-hidden rounded-lg bg-white text-center shadow"
          :class="k.terbuka ? '' : 'opacity-85'"
        >
          <div class="relative flex h-36 items-center justify-center overflow-hidden bg-black/5">
            <img
              v-if="punyaGambar(k)"
              :src="k.gambar_url"
              :alt="k.terbuka ? k.nama : 'Preview kartu terkunci'"
              class="absolute inset-0 h-full w-full object-cover transition duration-300"
              :class="k.terbuka ? '' : 'scale-105 blur-[2px] opacity-25'"
              @error="tandaiGagal(k.id)"
            />

            <!-- Fallback jika tidak ada gambar -->
            <span
              v-else-if="k.terbuka"
              class="relative z-10 text-5xl"
              aria-hidden="true"
            >
              🐢
            </span>

            <!-- Gembok di tengah depan saat kartu terkunci -->
            <span
              v-if="!k.terbuka"
              class="relative z-10 flex h-11 w-11 items-center justify-center text-4xl"
              aria-hidden="true"
            >
              🔒
            </span>
          </div>

          <div class="p-3">
            <h2 class="text-sm font-semibold" :class="k.terbuka ? 'text-primary' : 'text-slate-400'">
              {{ k.terbuka ? k.nama : 'Kartu Terkunci' }}
            </h2>
            <!-- <-- Kartu terkunci -->
            <p class="mt-1 text-xs text-slate-500">
              <template v-if="k.terbuka">{{ k.biota?.nama }}</template>
              <template v-else>Butuh {{ k.xp_syarat }} XP (kurang {{ Math.max(0, k.xp_syarat - totalXp) }})</template>
            </p>
          </div>
        </div>
      </div>
    </StateBlock>
  </section>
</template>