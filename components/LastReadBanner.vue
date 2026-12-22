<script setup lang="ts">
const { lastRead } = useLastRead()

const metaSubtitle = computed(() => {
  if (!lastRead.value) return ''
  const parts = [lastRead.value.arti, lastRead.value.tempatTurun].filter(Boolean)
  return parts.join(' · ')
})
</script>

<template>
  <section v-if="lastRead" aria-label="Terakhir dibaca">
    <article
      class="w-full p-gutter-lg rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
    >
      <header class="flex items-center justify-between gap-gutter-sm">
        <span class="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-primary dark:text-dark-primary">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">bookmark</span>
          Terakhir Dibaca
        </span>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          <template v-if="lastRead.jumlahAyat">
            Ayat {{ lastRead.ayat }} dari {{ lastRead.jumlahAyat }}
          </template>
          <template v-else>
            Ayat {{ lastRead.ayat }}
          </template>
        </span>
      </header>

      <div class="flex items-center justify-between gap-gutter-md">
        <div class="min-w-0">
          <h2 class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
            {{ lastRead.surahName }}
          </h2>
          <p
            v-if="metaSubtitle"
            class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
          >
            {{ metaSubtitle }}
          </p>
        </div>
        <span
          v-if="lastRead.surahArab"
          dir="rtl"
          lang="ar"
          class="arabic-quran text-arabic-lg text-light-primary dark:text-dark-primary shrink-0"
        >
          {{ lastRead.surahArab }}
        </span>
      </div>

      <footer>
        <NuxtLink
          :to="`/surah/${lastRead.surahId}#ayat-${lastRead.ayat}`"
          class="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-state-change ease-state-change"
        >
          <span>Lanjutkan Membaca</span>
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
        </NuxtLink>
      </footer>
    </article>
  </section>
</template>
