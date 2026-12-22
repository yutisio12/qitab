<script setup lang="ts">
defineProps<{ surah: any }>()

const formatNomor = (nomor: number) => String(nomor).padStart(2, '0')
</script>

<template>
  <NuxtLink
    :to="`/surah/${surah.nomor}`"
    class="h-full p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm"
  >
    <header class="flex items-center justify-between gap-gutter-xs">
      <span class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-label text-label-sm tabular-nums shrink-0">
        {{ formatNomor(surah.nomor) }}
      </span>
      <span dir="rtl" lang="ar" class="arabic-quran text-arabic-md text-light-on-surface dark:text-dark-on-surface leading-[1.6] truncate">
        {{ surah.nama }}
      </span>
    </header>

    <div class="flex flex-col gap-gutter-xs min-w-0">
      <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
        {{ surah.namaLatin }}
      </h3>
      <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums truncate">
        {{ surah.arti }} · {{ surah.jumlahAyat }} Ayat
      </p>
    </div>
  </NuxtLink>
</template>
