import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WinCondition, WinType } from '../types/mahjong'
import { SCORING_RULES } from '../data/rules'

export const useCalculatorStore = defineStore('calculator', () => {
  const winType = ref<WinType>('zimo')
  const selectedConditions = ref<Set<WinCondition>>(new Set())
  const flowerCount = ref(0)
  const isDealer = ref(false)
  const baseUnit = ref(1) // 底台金額

  function toggleCondition(id: WinCondition) {
    const rule = SCORING_RULES.find(r => r.id === id)
    if (!rule) return

    if (selectedConditions.value.has(id)) {
      selectedConditions.value.delete(id)
    } else {
      // 移除互斥的役
      rule.exclusive?.forEach(ex => selectedConditions.value.delete(ex))
      selectedConditions.value.add(id)
    }

    // 自摸/點炮同步 winType
    if (id === 'zimo') {
      winType.value = selectedConditions.value.has('zimo') ? 'zimo' : 'dianpao'
    }
  }

  function setWinType(type: WinType) {
    winType.value = type
    if (type === 'zimo') {
      if (!selectedConditions.value.has('zimo')) {
        selectedConditions.value.add('zimo')
      }
    } else {
      selectedConditions.value.delete('zimo')
    }
  }

  const totalTai = computed(() => {
    let total = 0
    for (const id of selectedConditions.value) {
      const rule = SCORING_RULES.find(r => r.id === id)
      if (rule && rule.id !== 'huahu') total += rule.tai
    }
    total += flowerCount.value
    return total
  })

  const breakdown = computed(() => {
    const items: { name: string; tai: number }[] = []
    for (const id of selectedConditions.value) {
      const rule = SCORING_RULES.find(r => r.id === id)
      if (!rule) continue
      if (rule.id === 'huahu') {
        if (flowerCount.value > 0) items.push({ name: `花胡 x${flowerCount.value}`, tai: flowerCount.value })
      } else {
        items.push({ name: rule.name, tai: rule.tai })
      }
    }
    return items
  })

  const paymentInfo = computed(() => {
    const tai = totalTai.value
    const unit = baseUnit.value
    const amount = unit * Math.pow(2, tai)

    if (winType.value === 'zimo') {
      return {
        type: '自摸',
        perPlayer: amount,
        total: amount * 3,
        description: `每人付 ${amount} 元，共收 ${amount * 3} 元`,
      }
    } else {
      const pay = isDealer.value ? amount * 2 : amount
      return {
        type: '點炮',
        perPlayer: pay,
        total: pay,
        description: isDealer.value
          ? `莊家點炮付 ${pay} 元（雙倍）`
          : `點炮者付 ${pay} 元`,
      }
    }
  })

  function reset() {
    selectedConditions.value = new Set()
    flowerCount.value = 0
    winType.value = 'zimo'
  }

  return {
    winType,
    selectedConditions,
    flowerCount,
    isDealer,
    baseUnit,
    totalTai,
    breakdown,
    paymentInfo,
    toggleCondition,
    setWinType,
    reset,
  }
})
