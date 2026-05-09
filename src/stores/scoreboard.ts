import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameRecord } from '../types/mahjong'

const STORAGE_KEY = 'mahjong-scoreboard'

function load(): GameRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function save(records: GameRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

export const useScoreboardStore = defineStore('scoreboard', () => {
  const records = ref<GameRecord[]>(load())
  const players = ref<string[]>(['玩家一', '玩家二', '玩家三', '玩家四'])

  function addRecord(scores: number[], note?: string) {
    const record: GameRecord = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('zh-TW'),
      players: [...players.value],
      scores,
      note,
    }
    records.value.unshift(record)
    save(records.value)
  }

  function deleteRecord(id: string) {
    records.value = records.value.filter(r => r.id !== id)
    save(records.value)
  }

  function clearAll() {
    records.value = []
    save([])
  }

  const totals = computed(() => {
    const sums = [0, 0, 0, 0]
    for (const r of records.value) {
      r.scores.forEach((s, i) => { sums[i] = (sums[i] ?? 0) + s })
    }
    return sums
  })

  return { records, players, totals, addRecord, deleteRecord, clearAll }
})
