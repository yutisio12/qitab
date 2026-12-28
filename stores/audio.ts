import { defineStore } from 'pinia'

export const useAudioStore = defineStore('audio', () => {
  const audio = ref<HTMLAudioElement | null>(null)
  const currentAyah = ref<string | null>(null)
  const isPlaying = ref(false)
  const isPlayingContinue = ref(false)
  const isPaused = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)

  function stop() {
    if (audio.value) {
      audio.value.pause()
      audio.value.currentTime = 0
      audio.value = null
    }
    currentAyah.value = null
    isPlaying.value = false
    isPlayingContinue.value = false
    isPaused.value = false
    currentTime.value = 0
    duration.value = 0
  }

  function attachListeners(el: HTMLAudioElement) {
    el.ontimeupdate = () => {
      currentTime.value = el.currentTime || 0
    }
    el.onloadedmetadata = () => {
      duration.value = Number.isFinite(el.duration) ? el.duration : 0
    }
  }

  function pause() {
    if (audio.value) {
      audio.value.pause()
      isPaused.value = true
    }
  }

  function resume() {
    if (audio.value) {
      audio.value.play()
      isPaused.value = false
    }
  }

  function toggle(url: string, ayahKey: string) {
    if (currentAyah.value === ayahKey && audio.value && isPlaying.value) {
      stop()
      return
    }

    stop()

    const el = new Audio(url)
    attachListeners(el)
    audio.value = el
    currentAyah.value = ayahKey
    isPlaying.value = true
    isPaused.value = false

    el.play()

    el.onended = () => {
      stop()
    }
  }

  function continuePlay(url: string, ayahKey: string, onNext?: () => void) {
    if (currentAyah.value === ayahKey && audio.value && isPlayingContinue.value) {
      if (isPaused.value) {
        resume()
      } else {
        pause()
      }
      return
    }

    if (audio.value) {
      audio.value.pause()
      audio.value.currentTime = 0
    }

    const el = new Audio(url)
    attachListeners(el)
    audio.value = el
    currentAyah.value = ayahKey
    isPlaying.value = false
    isPlayingContinue.value = true
    isPaused.value = false
    currentTime.value = 0
    duration.value = 0

    el.play()

    el.onended = () => {
      if (onNext) {
        onNext()
      } else {
        stop()
      }
    }
  }

  return {
    audio,
    currentAyah,
    isPlaying,
    isPlayingContinue,
    isPaused,
    currentTime,
    duration,
    toggle,
    continuePlay,
    pause,
    resume,
    stop,
  }
})
