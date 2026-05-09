import { ref } from 'vue'
import type { WinCondition } from '../types/mahjong'

const BASE = 'https://ai.pataimage.com/v1'
const MODEL = 'supergemma4-26b-uncensored-mlx-v2'
// const MODEL = 'gemma-4-e4b-uncensored-hauhaucs-aggressive'

const SYSTEM_PROMPT = `你是台灣麻將（16張）專家。請分析圖片中的麻將牌型，判斷符合哪些台數條件。

只回傳 JSON，格式如下：
{
  "conditions": ["condition_id", ...],
  "flowerCount": 0,
  "notes": "簡短說明"
}

可用的 condition_id 清單：
- zimo（自摸）
- menqianqing（門前清：全程無吃碰槓）
- pinghu（平胡：全順子+一對）
- duanyaojiu（斷么九：全部2-8數牌）
- qingqise（清一色：全同花色）
- hunqise（混一色：同花色+字牌）
- pengpenghu（碰碰胡：全刻子）
- dasangyuan（大三元：中發白各一刻）
- xiaosanyuan（小三元：中發白兩刻一對）
- dasizhi（大四喜：東南西北各一刻）
- xiaosizhi（小四喜：三風刻+一風對）
- ziyise（字一色：全字牌）
- qinglaotou（清老頭：全1、9刻子）
- sianke（四暗刻：四組暗刻）
- sananke（三暗刻：三組暗刻）
- haidilaoyue（海底撈月：最後一張自摸）
- hedilaoyu（河底撈魚：最後一張點炮）
- qianggang（搶槓）
- gangshanghua（槓上開花）
- tianhu（天胡）
- dihu（地胡）
- renhu（人胡）

flowerCount 填圖中可見的花牌張數（梅蘭菊竹春夏秋冬），看不清楚填 0。
只回傳 JSON，不要其他文字。`

export interface ScanResult {
  conditions: WinCondition[]
  flowerCount: number
  notes: string
}

export function useAIScan() {
  const scanning = ref(false)
  const error = ref<string | null>(null)

  async function scanImage(imageBase64: string, mimeType: string): Promise<ScanResult> {
    scanning.value = true
    error.value = null

    try {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: MODEL,
          temperature: 0.1,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            {
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
                { type: 'text', text: '請分析這手麻將牌型，判斷符合的台數條件。' },
              ],
            },
          ],
        }),
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(`API 錯誤 ${res.status}: ${text.slice(0, 100)}`)
      }

      const data = await res.json()
      const content: string = data.choices?.[0]?.message?.content ?? ''

      const match = content.match(/\{[\s\S]*\}/)
      if (!match) throw new Error('AI 回傳格式無法解析')

      const parsed = JSON.parse(match[0]) as ScanResult
      return {
        conditions: (parsed.conditions ?? []) as WinCondition[],
        flowerCount: parsed.flowerCount ?? 0,
        notes: parsed.notes ?? '',
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : '未知錯誤'
      throw e
    } finally {
      scanning.value = false
    }
  }

  function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        const comma = result.indexOf(',')
        const prefix = result.slice(0, comma)
        const base64 = result.slice(comma + 1)
        const mimeType = prefix.match(/:(.*?);/)?.[1] ?? 'image/jpeg'
        resolve({ base64, mimeType })
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  return { scanning, error, scanImage, fileToBase64 }
}
