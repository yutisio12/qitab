import { ref } from 'vue'

export type LastRead = {
  surahId: number
  surahName: string
  ayat: number
  surahArab?: string
  arti?: string
  tempatTurun?: string
  jumlahAyat?: number
}

const lastRead = ref<LastRead | null>(null)

export function useLastRead() {
  function load() {
    if (process.client) {
      const saved = localStorage.getItem('lastRead')
      if (saved) {
        try {
          lastRead.value = JSON.parse(saved)
        } catch {
          lastRead.value = null
        }
      }
    }
  }

  function save(payload: LastRead) {
    lastRead.value = payload

    if (process.client) {
      localStorage.setItem('lastRead', JSON.stringify(payload))
    }
  }

  return {
    lastRead,
    load,
    save,
  }
}
