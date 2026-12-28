<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'

const { load } = useLastRead()

type FilterType = 'all' | 'Makkiyah' | 'Madaniyah' | 'juz30'

const searchQuery = ref('')
const activeFilter = ref<FilterType>('all')
const searchInput = ref<HTMLInputElement | null>(null)
const isMinLoading = ref(true)

const filterOptions: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Semua' },
  // { value: 'Makkiyah', label: 'Makkiyah' },
  // { value: 'Madaniyah', label: 'Madaniyah' },
  { value: 'juz30', label: 'Juz 30' },
]

const { data, pending, error } = useFetch<any>('/api/surah', {
  key: 'surah-list',
  lazy: true,
})

const surahList = computed(() => {
  const all = data.value?.data || []
  const q = searchQuery.value.trim().toLowerCase()

  return all.filter((s: any) => {
    const matchesFilter =
      activeFilter.value === 'all' ||
      (activeFilter.value === 'juz30'
        ? s.nomor >= 78 && s.nomor <= 114
        : s.tempatTurun?.toLowerCase() === activeFilter.value.toLowerCase())

    if (!matchesFilter) return false
    if (!q) return true

    return (
      s.namaLatin?.toLowerCase().includes(q) ||
      s.arti?.toLowerCase().includes(q) ||
      s.nomor?.toString().includes(q)
    )
  })
})

const onSearchSubmit = () => {
  searchInput.value?.blur()
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  load()
  setTimeout(() => {
    isMinLoading.value = false
  }, 300)
})
</script>

<template>
  <div class="w-full max-w-md sm:max-w-2xl lg:max-w-4xl mx-auto flex-1 flex flex-col">
    <div class="flex-1 px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      <!-- Centered Editorial Header + Search -->
      <section class="flex flex-col items-center text-center gap-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <h1 class="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Daftar Surah Al-Qur'an
          </h1>
          <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-md mx-auto">
            114 Surah lengkap dengan terjemahan Indonesia dan audio murottal.
          </p>
        </div>

        <form
          role="search"
          @submit.prevent="onSearchSubmit"
          class="w-full sm:max-w-lg flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant focus-within:border-light-primary dark:focus-within:border-dark-primary transition-colors duration-state-change ease-state-change"
        >
          <span class="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true">search</span>
          <input
            ref="searchInput"
            v-model="searchQuery"
            type="search"
            aria-label="Cari Surah"
            placeholder="Cari surah, nomor, atau arti..."
            class="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:ring-0 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Cari"
            class="inline-flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0"
          >
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </button>
        </form>
      </section>

      <!-- Quick Resume Banner ("Terakhir Dibaca") -->
      <LastReadBanner />

      <!-- Filter Chips & Surah Grid -->
      <section aria-label="Filter Surah" class="flex flex-col gap-gutter-md">
        <div class="flex items-center justify-between gap-gutter-sm">
          <h2 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Pilih Surah
          </h2>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {{ surahList.length }} Surah
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <button
            v-for="option in filterOptions"
            :key="option.value"
            type="button"
            :aria-pressed="activeFilter === option.value"
            @click="activeFilter = option.value"
            class="inline-flex items-center px-gutter-md py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change ease-state-change"
            :class="
              activeFilter === option.value
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
            "
          >
            {{ option.label }}
          </button>
        </div>

        <!-- Loading Skeleton -->
        <div
          v-if="pending || isMinLoading"
          class="grid grid-cols-2 md:grid-cols-3 gap-gutter-md"
        >
          <div
            v-for="i in 6"
            :key="i"
            class="p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-gutter-md animate-pulse"
          >
            <div class="flex items-center justify-between gap-gutter-xs">
              <div class="w-7 h-7 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high" />
              <div class="h-5 w-16 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
            </div>
            <div class="flex flex-col gap-gutter-xs">
              <div class="h-4 w-24 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
              <div class="h-3 w-28 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high/60" />
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div
          v-else-if="error"
          class="py-gutter-xl text-center rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center gap-gutter-sm px-gutter-lg"
        >
          <span class="material-symbols-outlined text-headline-md text-light-error dark:text-dark-error" aria-hidden="true">error</span>
          <p class="font-body text-body-md text-light-error dark:text-dark-error">
            Gagal memuat data surah.
          </p>
        </div>

        <!-- Empty State -->
        <p
          v-else-if="surahList.length === 0"
          class="py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          Surah tidak ditemukan. Coba kata kunci lain seperti "Yasin" atau "18".
        </p>

        <!-- Responsive Surah Grid -->
        <div
          v-else
          class="grid grid-cols-2 md:grid-cols-3 gap-gutter-md items-stretch"
        >
          <SurahListItem
            v-for="surah in surahList"
            :key="surah.nomor"
            :surah="surah"
          />
        </div>
      </section>
    </div>

    <!-- Footer with Scroll-to-Top -->
    <footer class="px-page-margin py-gutter-xl border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-md">
      <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Qitab · Mushaf Digital Indonesia
      </p>
      <button
        type="button"
        @click="scrollToTop"
        aria-label="Kembali ke atas"
        class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change"
      >
        <span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_upward</span>
      </button>
    </footer>
  </div>
</template>
