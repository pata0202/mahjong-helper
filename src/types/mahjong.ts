export type Suit = 'wan' | 'tong' | 'suo' | 'wind' | 'dragon' | 'flower'

export interface Tile {
  suit: Suit
  value: number // 1-9 for wan/tong/suo, 1-4 for wind, 1-3 for dragon, 1-8 for flower
  id: string
}

export interface Meld {
  type: 'chi' | 'pong' | 'kong' | 'pair' | 'sequence'
  tiles: Tile[]
  concealed: boolean
}

export type WinType = 'zimo' | 'dianpao'
export type WinCondition =
  | 'zimo'        // 自摸
  | 'menqianqing' // 門前清
  | 'pinghu'      // 平胡
  | 'duanyaojiu'  // 斷么九
  | 'qingqise'    // 清一色
  | 'hunqise'     // 混一色
  | 'pengpenghu'  // 碰碰胡
  | 'dasangyuan'  // 大三元
  | 'xiaosanyuan' // 小三元
  | 'dasizhi'     // 大四喜
  | 'xiaosizhi'   // 小四喜
  | 'ziyise'      // 字一色
  | 'qinglaotou'  // 清老頭
  | 'sianke'      // 四暗刻
  | 'sananke'     // 三暗刻
  | 'haidilaoyue' // 海底撈月
  | 'hedilaoyu'   // 河底撈魚
  | 'qianggang'   // 搶槓
  | 'gangshanghua'// 槓上開花
  | 'tianhu'      // 天胡
  | 'dihu'        // 地胡
  | 'renhu'       // 人胡
  | 'huahu'       // 花胡

export interface ScoringRule {
  id: WinCondition
  name: string
  tai: number
  description: string
  example: string
  exclusive?: WinCondition[] // 與這些役不相容
}

export interface HandState {
  winType: WinType
  conditions: Set<WinCondition>
  flowerCount: number
  isDealer: boolean
}

export interface GameRecord {
  id: string
  date: string
  players: string[]
  scores: number[]
  note?: string
}
