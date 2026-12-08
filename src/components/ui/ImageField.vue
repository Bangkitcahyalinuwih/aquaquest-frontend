<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: [File, Object, null],
    default: null,
  },
  urlLama: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: 'Gambar',
  },
  error: {
    type: [String, Array],
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])

const inputRef = ref(null)
const previewBaru = ref('')

const pesanError = computed(() =>
  Array.isArray(props.error) ? props.error[0] : props.error,
)

const urlTampil = computed(() => previewBaru.value || props.urlLama)

watch(
  () => props.modelValue,
  (file) => {
    if (previewBaru.value) {
      URL.revokeObjectURL(previewBaru.value)
      previewBaru.value = ''
    }
    if (file instanceof File) {
      previewBaru.value = URL.createObjectURL(file)
    } else if (inputRef.value) {
      inputRef.value.value = ''
    }
  },
)

onBeforeUnmount(() => {
  if (previewBaru.value) URL.revokeObjectURL(previewBaru.value)
})

function bukaPemilih() {
  inputRef.value?.click()
}

function saatPilihFile(event) {
  const file = event.target.files?.[0] ?? null
  emit('update:modelValue', file)
}

function hapusPilihan() {
  emit('update:modelValue', null)
  if (inputRef.value) inputRef.value.value = ''
}
</script>

<template>
  <div class="space-y-2">
    <label class="block text-sm font-medium text-slate-700">
      {{ label }}
    </label>

    <!-- Input File Asli (Disembunyikan) -->
    <input
      ref="inputRef"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      class="hidden"
      @change="saatPilihFile"
    />

    <!-- Tombol Upload File Bergaya Input Group -->
    <div
      role="button"
      tabindex="0"
      class="group flex w-full cursor-pointer items-stretch overflow-hidden rounded-lg border bg-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-primary/20"
      :class="
        pesanError
          ? 'border-rose-400 focus:border-rose-500'
          : 'border-slate-300 hover:border-slate-400 focus:border-primary'
      "
      @click="bukaPemilih"
      @keydown.enter.prevent="bukaPemilih"
      @keydown.space.prevent="bukaPemilih"
    >
      <!-- Blok Kiri: Upload file: -->
      <span class="inline-flex shrink-0 items-center gap-2 bg-slate-600 px-4 py-2.5 text-sm font-medium text-white transition group-hover:bg-slate-700">
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
        <span>Upload file:</span>
      </span>

      <!-- Blok Kanan: Choose file / Nama file terpilih -->
      <div class="flex min-w-0 flex-1 items-center justify-between px-3.5 py-2.5 text-sm">
        <span
          v-if="modelValue?.name"
          class="truncate font-medium text-slate-800"
        >
          {{ modelValue.name }}
        </span>
        <span v-else class="truncate text-slate-400">
          Choose file
        </span>

        <button
          v-if="modelValue"
          type="button"
          title="Batalkan pilihan file"
          class="ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600"
          @click.stop="hapusPilihan"
        >
          <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <p class="text-xs text-slate-500">
      JPG, PNG, atau WebP. Maksimal 2 MB.
    </p>

    <p v-if="pesanError" class="text-xs font-medium text-rose-600">
      {{ pesanError }}
    </p>

    <!-- Pratinjau Gambar Lama / Baru -->
    <div
      v-if="urlTampil"
      class="mt-3 inline-flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
    >
      <img
        :src="urlTampil"
        alt="Pratinjau gambar"
        class="h-32 w-48 rounded-lg object-cover ring-1 ring-slate-200"
      />
      <span class="text-[11px] font-medium text-slate-500">
        {{ previewBaru ? 'Pratinjau foto baru' : 'Foto tersimpan saat ini' }}
      </span>
    </div>
  </div>
</template>