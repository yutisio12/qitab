<script setup lang="ts">
import { computed, ref, nextTick, onMounted } from 'vue'
import { useAudioStore } from '~/stores/audio'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

const confirm = useConfirm()
const toast = useToast()
const route = useRoute()
const surahId = computed(() => parseInt(route.params.id as string, 10))

interface Ayat {
  nomorAyat: number
  teksArab: string
  teksLatin: string
  teksIndonesia: string
  audio: Record<string, string>
}

interface SurahData {
  nomor: number
  nama: string
  namaLatin: string
  arti: string
  tempatTurun: string
  jumlahAyat: number
  ayat: Ayat[]
}

interface SurahResponse {
  data: SurahData
}

const { data, pending, error } = useFetch<SurahResponse>(() => `/api/surah/${surahId.value}`, {
  key: `surah-${route.params.id}`,
  server: false,
  lazy: true,
})

const prevId = computed(() => (surahId.value > 1 ? surahId.value - 1 : null))
const nextId = computed(() => (surahId.value < 114 ? surahId.value + 1 : null))

const { data: surahPrev } = useFetch<SurahResponse>(() => `/api/surah/${prevId.value}`, {
  key: `surah-prev-${route.params.id}`,
  server: false,
  lazy: true,
  immediate: !!prevId.value,
})

const { data: surahNext } = useFetch<SurahResponse>(() => `/api/surah/${nextId.value}`, {
  key: `surah-next-${route.params.id}`,
  server: false,
  lazy: true,
  immediate: !!nextId.value,
})

const surahData = computed(() => data.value?.data || null)
const { save, load, lastRead } = useLastRead()
const audioStore = useAudioStore()

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const toggleColorMode = () => {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const showLatin = ref(true)

const isBookmarked = (nomorAyat: number) =>
  lastRead.value?.surahId === surahId.value && lastRead.value?.ayat === nomorAyat

const isSurahPlaying = computed(
  () =>
    audioStore.isPlayingContinue &&
    !audioStore.isPaused &&
    Boolean(audioStore.currentAyah?.startsWith(`${surahId.value}-`)),
)

const isSurahPaused = computed(
  () =>
    audioStore.isPlayingContinue &&
    audioStore.isPaused &&
    Boolean(audioStore.currentAyah?.startsWith(`${surahId.value}-`)),
)

const isAyahActive = (nomorAyat: number) =>
  audioStore.currentAyah === `${surahId.value}-${nomorAyat}` &&
  (audioStore.isPlaying || audioStore.isPlayingContinue)

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

const audioTimestamp = computed(
  () => `${formatTime(audioStore.currentTime)} / ${formatTime(audioStore.duration)}`,
)

function playContinuous(index: number) {
  const ayat = surahData.value?.ayat[index]
  if (!ayat) return
  const audioUrl = ayat.audio?.['05'] || Object.values(ayat.audio || {})[0]
  if (!audioUrl) return

  const target = document.getElementById(`ayat-${ayat.nomorAyat}`)
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' })

  audioStore.continuePlay(audioUrl, `${surahId.value}-${ayat.nomorAyat}`, () => {
    if (surahData.value && index + 1 < surahData.value.ayat.length) {
      playContinuous(index + 1)
    }
  })
}

function toggleSurahMurottal() {
  if (!surahData.value?.ayat?.length) return
  if (isSurahPlaying.value) {
    audioStore.pause()
  } else if (isSurahPaused.value) {
    audioStore.resume()
  } else {
    playContinuous(0)
  }
}

function playSingleAyah(ayat: Ayat) {
  const audioUrl = ayat.audio?.['05'] || Object.values(ayat.audio || {})[0]
  if (!audioUrl) return
  audioStore.toggle(audioUrl, `${surahId.value}-${ayat.nomorAyat}`)
}

function saveLastRead(ayat: Ayat) {
  if (!surahData.value) return
  confirm.require({
    message: `Tandai ${surahData.value.namaLatin} ayat ${ayat.nomorAyat} sebagai terakhir dibaca?`,
    header: 'Tandai Terakhir Dibaca',
    icon: 'pi pi-bookmark',
    acceptLabel: 'Simpan',
    rejectLabel: 'Batal',
    accept: () => {
      if (!surahData.value) return
      save({
        surahId: surahData.value.nomor,
        surahName: surahData.value.namaLatin,
        ayat: ayat.nomorAyat,
        surahArab: surahData.value.nama,
        arti: surahData.value.arti,
        tempatTurun: surahData.value.tempatTurun,
        jumlahAyat: surahData.value.jumlahAyat,
      })
      toast.add({
        severity: 'success',
        summary: 'Tersimpan!',
        detail: `${surahData.value.namaLatin} ayat ${ayat.nomorAyat} ditandai`,
        life: 3000,
      })
    },
  })
}

onMounted(async () => {
  load()
  const hashAyat = route.hash?.startsWith('#ayat-')
    ? parseInt(route.hash.replace('#ayat-', ''), 10)
    : null
  const targetAyat =
    hashAyat ||
    (lastRead.value?.surahId === surahId.value ? lastRead.value.ayat : null)

  if (!targetAyat) return
  await nextTick()
  setTimeout(() => {
    const target = document.getElementById(`ayat-${targetAyat}`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, 400)
})
</script>

<template>
  <div class="min-h-[100dvh] flex flex-col bg-light-surface dark:bg-dark-surface">
    <!-- Contextual Reader Header -->
    <header class="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div class="w-full max-w-md sm:max-w-2xl lg:max-w-3xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary dark:text-dark-primary hover:text-light-primary-container transition-colors duration-state-change ease-state-change shrink-0"
        >
          <span class="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_back</span>
          <span>Daftar Surah</span>
        </NuxtLink>

        <span class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
          <template v-if="surahData">{{ surahData.nomor }}. {{ surahData.namaLatin }}</template>
          <template v-else>Surah {{ surahId }}</template>
        </span>

        <button
          type="button"
          @click="toggleColorMode"
          aria-label="Ganti tema gelap atau terang"
          class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change shrink-0"
        >
          <span class="material-symbols-outlined text-title-lg" aria-hidden="true">
            {{ isDark ? 'light_mode' : 'dark_mode' }}
          </span>
        </button>
      </div>
    </header>

    <!-- Main Reader Content -->
    <div class="flex-1 w-full max-w-md sm:max-w-2xl lg:max-w-3xl mx-auto px-page-margin py-gutter-xl pb-24 flex flex-col gap-gutter-xl">
      <!-- Loading Skeleton -->
      <div v-if="pending && !surahData" class="flex flex-col gap-gutter-xl animate-pulse">
        <div class="p-gutter-lg rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center gap-gutter-md">
          <div class="h-8 w-36 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
          <div class="h-6 w-48 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
          <div class="h-4 w-40 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
          <div class="flex gap-gutter-sm">
            <div class="h-10 w-36 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
            <div class="h-10 w-28 rounded bg-light-surface-container dark:bg-dark-surface-container-high" />
          </div>
        </div>
        <div class="flex flex-col gap-gutter-md">
          <div
            v-for="i in 3"
            :key="i"
            class="h-40 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          />
        </div>
      </div>

      <!-- Error State -->
      <div
        v-else-if="error"
        class="py-gutter-xl text-center rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center gap-gutter-sm px-gutter-lg"
      >
        <span class="material-symbols-outlined text-headline-md text-light-error dark:text-dark-error" aria-hidden="true">error</span>
        <p class="font-body text-body-md text-light-error dark:text-dark-error">
          Gagal memuat surah.
        </p>
      </div>

      <!-- Loaded Content -->
      <template v-else-if="surahData">
        <!-- Surah Title & Controls Banner -->
        <section class="p-gutter-lg rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center text-center gap-gutter-md">
          <span
            dir="rtl"
            lang="ar"
            class="arabic-quran text-arabic-lg text-light-primary dark:text-dark-primary"
          >
            سورة {{ surahData.nama }}
          </span>

          <div class="flex flex-col gap-gutter-xs">
            <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {{ surahData.namaLatin }}
            </h1>
            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {{ surahData.arti }} · {{ surahData.tempatTurun }} · {{ surahData.jumlahAyat }} Ayat
            </p>
          </div>

          <div class="w-full flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              @click="toggleSurahMurottal"
              class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-state-change ease-state-change"
            >
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">
                {{ isSurahPlaying ? 'pause' : 'play_arrow' }}
              </span>
              <span>{{ isSurahPlaying ? 'Jeda Murottal' : 'Putar Murottal' }}</span>
            </button>

            <button
              type="button"
              :aria-pressed="showLatin"
              @click="showLatin = !showLatin"
              class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              <span>{{ showLatin ? 'Latin: Aktif' : 'Latin: Sembunyi' }}</span>
            </button>
          </div>
        </section>

        <!-- Ayah List -->
        <section aria-label="Daftar Ayat" class="flex flex-col gap-gutter-md">
          <article
            v-for="ayat in surahData.ayat"
            :key="ayat.nomorAyat"
            :id="`ayat-${ayat.nomorAyat}`"
            class="p-gutter-lg rounded-md border flex flex-col gap-gutter-md transition-colors duration-state-change ease-state-change"
            :class="
              isBookmarked(ayat.nomorAyat)
                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-primary dark:border-dark-primary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            "
          >
            <header class="flex items-center justify-between gap-gutter-sm">
              <div class="flex items-center gap-gutter-sm">
                <span
                  class="inline-flex items-center justify-center w-8 h-8 rounded-full font-label text-label-sm tabular-nums shrink-0"
                  :class="
                    isBookmarked(ayat.nomorAyat)
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary'
                  "
                >
                  {{ ayat.nomorAyat }}
                </span>
                <span
                  v-if="isBookmarked(ayat.nomorAyat)"
                  class="font-label text-label-sm text-light-primary dark:text-dark-primary"
                >
                  Terakhir Dibaca
                </span>
              </div>

              <div class="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  :aria-label="`Putar ayat ${ayat.nomorAyat}`"
                  @click="playSingleAyah(ayat)"
                  class="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-state-change ease-state-change"
                  :class="
                    isAyahActive(ayat.nomorAyat)
                      ? 'text-light-primary dark:text-dark-primary bg-light-surface-container dark:bg-dark-surface-container-high'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                  "
                >
                  <span class="material-symbols-outlined text-title-md" aria-hidden="true">
                    {{ isAyahActive(ayat.nomorAyat) && !audioStore.isPaused ? 'pause' : 'volume_up' }}
                  </span>
                </button>

                <button
                  type="button"
                  :aria-label="
                    isBookmarked(ayat.nomorAyat)
                      ? `Hapus tanda ayat ${ayat.nomorAyat}`
                      : `Tandai ayat ${ayat.nomorAyat}`
                  "
                  @click="saveLastRead(ayat)"
                  class="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-state-change ease-state-change"
                  :class="
                    isBookmarked(ayat.nomorAyat)
                      ? 'text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
                  "
                >
                  <span
                    class="material-symbols-outlined text-title-md"
                    :style="isBookmarked(ayat.nomorAyat) ? { fontVariationSettings: `'FILL' 1` } : undefined"
                    aria-hidden="true"
                  >
                    {{ isBookmarked(ayat.nomorAyat) ? 'bookmark' : 'bookmark_border' }}
                  </span>
                </button>
              </div>
            </header>

            <!-- Arabic Text (Local Misbah Font) -->
            <p
              dir="rtl"
              lang="ar"
              class="arabic-quran text-arabic-lg text-light-on-surface dark:text-dark-on-surface text-right leading-[2.2]"
            >
              {{ ayat.teksArab }}
            </p>

            <!-- Latin & Indonesian Translation -->
            <div class="flex flex-col gap-gutter-xs">
              <p
                v-show="showLatin"
                class="font-body text-body-md text-light-primary dark:text-dark-primary"
              >
                {{ ayat.teksLatin }}
              </p>
              <p
                class="font-body text-body-md text-pretty"
                :class="
                  isBookmarked(ayat.nomorAyat)
                    ? 'text-light-on-surface dark:text-dark-on-surface'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                "
              >
                {{ ayat.teksIndonesia }}
              </p>
            </div>
          </article>
        </section>
      </template>
    </div>

    <!-- Sticky Bottom Surah Navigation & Audio Dock -->
    <footer class="sticky bottom-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div class="w-full max-w-md sm:max-w-2xl lg:max-w-3xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
        <NuxtLink
          v-if="prevId"
          :to="`/surah/${prevId}`"
          class="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-state-change ease-state-change min-w-0"
        >
          <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">chevron_left</span>
          <span class="truncate">{{ surahPrev?.data?.namaLatin || `Surah ${prevId}` }}</span>
        </NuxtLink>
        <span v-else class="w-16" aria-hidden="true" />

        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
          Mishary · {{ audioTimestamp }}
        </span>

        <NuxtLink
          v-if="nextId"
          :to="`/surah/${nextId}`"
          class="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary dark:text-dark-primary hover:text-light-primary-container transition-colors duration-state-change ease-state-change min-w-0"
        >
          <span class="truncate">{{ surahNext?.data?.namaLatin || `Surah ${nextId}` }}</span>
          <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">chevron_right</span>
        </NuxtLink>
        <span v-else class="w-16" aria-hidden="true" />
      </div>
    </footer>
  </div>
</template>
