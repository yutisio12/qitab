<script setup lang="ts">
const colorMode = useColorMode()
const route = useRoute()
const isHome = computed(() => route.path === '/')

const isDark = computed(() => colorMode.value === 'dark')
const toggleColorMode = () => {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}
</script>

<template>
  <div class="min-h-[100dvh] flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
    <!-- Sticky Top Utility Bar (Home / Daftar Surah) -->
    <header
      v-if="isHome"
      class="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div class="max-w-md sm:max-w-2xl lg:max-w-4xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
        <NuxtLink to="/" class="flex items-baseline gap-gutter-sm">
          <span class="font-headline text-headline-md text-light-primary dark:text-dark-primary">Qitab</span>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Baca Al-Qur'an</span>
        </NuxtLink>

        <button
          type="button"
          @click="toggleColorMode"
          aria-label="Ganti tema gelap atau terang"
          class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change"
        >
          <span class="material-symbols-outlined text-title-lg" aria-hidden="true">
            {{ isDark ? 'light_mode' : 'dark_mode' }}
          </span>
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col">
      <slot />
    </main>
  </div>
</template>
