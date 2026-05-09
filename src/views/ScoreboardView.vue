<script setup lang="ts">
import { ref, computed } from 'vue'
import { useScoreboardStore } from '../stores/scoreboard'

const store = useScoreboardStore()
const showAddSheet = ref(false)
const newScores = ref<number[]>([0, 0, 0, 0])
const newNote = ref('')

const playerColors = ['#FF453A', '#FF9F0A', '#30D158', '#0A84FF']

function submitRecord() {
  store.addRecord([...newScores.value], newNote.value || undefined)
  newScores.value = [0, 0, 0, 0]
  newNote.value = ''
  showAddSheet.value = false
}

function confirmClear() {
  if (confirm('確定清除所有記錄？')) store.clearAll()
}

const rankOrder = computed(() =>
  store.totals
    .map((s, i) => ({ i, s }))
    .sort((a, b) => b.s - a.s)
    .map(x => x.i)
)

function getTotal(i: number): number { return store.totals[i] ?? 0 }
function getScore(i: number): number { return newScores.value[i] ?? 0 }

function adjScore(i: number, delta: number) {
  newScores.value = newScores.value.map((v, j) => j === i ? v + delta : v)
}

const scoreSum = computed(() => newScores.value.reduce((a, b) => a + b, 0))

const medalLabel = ['🥇', '🥈', '🥉', '']
</script>

<template>
  <div class="view">
    <!-- Navigation Bar -->
    <header class="nav-bar">
      <div class="nav-bar-inner">
        <span class="nav-inline-title">計分記帳</span>
        <div class="nav-actions">
          <button v-if="store.records.length" class="nav-text-btn danger" @click="confirmClear">清除</button>
          <button class="nav-text-btn primary" @click="showAddSheet = true">新增</button>
        </div>
      </div>
      <div class="nav-large-title">
        <h1>計分記帳</h1>
      </div>
    </header>

    <div class="content">

      <!-- Player Names -->
      <div class="grouped-section" style="margin-top:16px">
        <div class="section-header">玩家名稱</div>
        <div class="list-group player-grid">
          <div
            v-for="(_, i) in store.players"
            :key="i"
            class="player-cell"
            :style="{ '--dot': playerColors[i] }"
          >
            <div class="player-dot"></div>
            <input
              v-model="store.players[i]"
              class="player-name-input"
              maxlength="6"
              :placeholder="`玩家 ${i + 1}`"
            />
          </div>
        </div>
        <div class="section-footer">點擊名稱可以修改</div>
      </div>

      <!-- Totals / Ranking -->
      <div class="grouped-section">
        <div class="section-header">排行榜</div>
        <div class="list-group">
          <div
            v-for="(idx, rank) in rankOrder"
            :key="idx"
            class="list-cell rank-cell"
          >
            <span class="rank-medal">{{ medalLabel[rank] || (rank + 1) }}</span>
            <div class="rank-name-wrap">
              <div class="rank-dot" :style="{ background: playerColors[idx] }"></div>
              <span class="rank-name">{{ store.players[idx] }}</span>
            </div>
            <span
              class="rank-score"
              :class="{ pos: getTotal(idx) >= 0, neg: getTotal(idx) < 0 }"
            >
              {{ getTotal(idx) >= 0 ? '+' : '' }}{{ getTotal(idx) }}
            </span>
          </div>
        </div>
      </div>

      <!-- History -->
      <div class="grouped-section">
        <div class="section-header">歷史記錄</div>

        <div v-if="!store.records.length" class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 48 48" width="48" height="48" fill="none">
              <rect x="8" y="10" width="32" height="28" rx="4"
                stroke="var(--label3)" stroke-width="1.5"/>
              <line x1="14" y1="18" x2="34" y2="18"
                stroke="var(--label3)" stroke-width="1.5" stroke-linecap="round"/>
              <line x1="14" y1="24" x2="34" y2="24"
                stroke="var(--label3)" stroke-width="1.5" stroke-linecap="round"/>
              <line x1="14" y1="30" x2="26" y2="30"
                stroke="var(--label3)" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <p class="empty-label">尚無記錄</p>
          <p class="empty-desc">點選右上角「新增」開始記帳</p>
        </div>

        <div v-else class="record-list">
          <div
            v-for="record in store.records"
            :key="record.id"
            class="record-card list-group"
          >
            <div class="record-meta">
              <span class="record-date">{{ record.date }}</span>
              <div class="record-meta-right">
                <span v-if="record.note" class="record-note-pill">{{ record.note }}</span>
                <button class="delete-btn" @click="store.deleteRecord(record.id)" aria-label="刪除">
                  <svg viewBox="0 0 22 22" width="16" height="16" fill="none">
                    <circle cx="11" cy="11" r="10" fill="var(--fill1)"/>
                    <line x1="7" y1="7" x2="15" y2="15" stroke="var(--label2)"
                      stroke-width="1.8" stroke-linecap="round"/>
                    <line x1="15" y1="7" x2="7" y2="15" stroke="var(--label2)"
                      stroke-width="1.8" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>
            <div class="record-scores-grid">
              <div
                v-for="(score, i) in record.scores"
                :key="i"
                class="record-score-cell"
              >
                <span class="rs-name" :style="{ color: playerColors[i] }">
                  {{ record.players[i] }}
                </span>
                <span class="rs-val" :class="{ pos: score >= 0, neg: score < 0 }">
                  {{ score >= 0 ? '+' : '' }}{{ score }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style="height: 20px"></div>
    </div>

    <!-- Add Record Sheet -->
    <Transition name="sheet">
      <div v-if="showAddSheet" class="sheet-overlay" @click.self="showAddSheet = false">
        <div class="sheet-card" role="dialog" aria-modal="true">
          <div class="sheet-handle"></div>
          <div class="sheet-content">
            <div class="sheet-title-row">
              <h2 class="sheet-heading">新增一局</h2>
              <button class="sheet-cancel" @click="showAddSheet = false">取消</button>
            </div>

            <div class="add-scores">
              <div
                v-for="(_, i) in store.players"
                :key="i"
                class="add-score-row"
              >
                <div class="add-player">
                  <div class="player-dot" :style="{ '--dot': playerColors[i] }"></div>
                  <span class="add-player-name">{{ store.players[i] }}</span>
                </div>
                <div class="score-stepper">
                  <button class="stepper-btn" @click="adjScore(i, -1)">
                    <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
                      <rect x="3" y="9" width="14" height="2" rx="1"/>
                    </svg>
                  </button>
                  <input
                    :value="getScore(i)"
                    @input="(e) => adjScore(i, (parseInt((e.target as HTMLInputElement).value) || 0) - getScore(i))"
                    type="number"
                    class="score-input"
                    inputmode="numeric"
                  />
                  <button class="stepper-btn" @click="adjScore(i, 1)">
                    <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
                      <rect x="3" y="9" width="14" height="2" rx="1"/>
                      <rect x="9" y="3" width="2" height="14" rx="1"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Sum indicator -->
            <div class="sum-row">
              <span class="sum-label">總和</span>
              <span class="sum-value" :class="{ ok: scoreSum === 0, err: scoreSum !== 0 }">
                {{ scoreSum >= 0 ? '+' : '' }}{{ scoreSum }}
              </span>
              <span v-if="scoreSum !== 0" class="sum-hint">建議為 0</span>
            </div>

            <!-- Note -->
            <input
              v-model="newNote"
              class="note-field"
              placeholder="備註（選填）"
              maxlength="30"
            />

            <button class="submit-btn" @click="submitRecord">確認新增</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.content { padding-top: 4px; }

/* Nav actions */
.nav-bar-inner { justify-content: space-between; }
.nav-inline-title { font-size: 17px; font-weight: 600; }
.nav-actions { display: flex; gap: 8px; }

.nav-text-btn {
  background: transparent;
  border: none;
  font-size: 17px;
  font-family: inherit;
  cursor: pointer;
  padding: 0 4px;
}

.nav-text-btn.primary { color: var(--blue); font-weight: 400; }
.nav-text-btn.danger { color: var(--red); font-weight: 400; }

/* Players grid */
.player-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.player-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  border-bottom: 0.5px solid var(--sep-opaque);
  border-right: 0.5px solid var(--sep-opaque);
}

.player-cell:nth-child(even) { border-right: none; }
.player-cell:nth-child(3), .player-cell:nth-child(4) { border-bottom: none; }

.player-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--dot);
  flex-shrink: 0;
}

.player-name-input {
  background: transparent;
  border: none;
  color: var(--label);
  font-size: 17px;
  font-family: inherit;
  width: 100%;
  outline: none;
}

.player-name-input::placeholder { color: var(--label3); }

/* Ranking */
.rank-cell { gap: 10px; }

.rank-medal {
  font-size: 20px;
  width: 28px;
  text-align: center;
  flex-shrink: 0;
}

.rank-name-wrap { display: flex; align-items: center; gap: 8px; flex: 1; }
.rank-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.rank-name { font-size: 17px; }

.rank-score { font-size: 20px; font-weight: 600; }
.pos { color: var(--green); }
.neg { color: var(--red); }

/* Empty state */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 20px;
  gap: 8px;
}

.empty-icon { opacity: 0.4; margin-bottom: 4px; }
.empty-label { font-size: 17px; font-weight: 600; color: var(--label2); }
.empty-desc { font-size: 15px; color: var(--label3); text-align: center; }

/* Record cards */
.record-list { display: flex; flex-direction: column; gap: 10px; }

.record-card { overflow: hidden; }

.record-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 0.5px solid var(--sep-opaque);
}

.record-date { font-size: 12px; color: var(--label2); }

.record-meta-right { display: flex; align-items: center; gap: 8px; }

.record-note-pill {
  font-size: 12px;
  color: var(--orange);
  background: rgba(255,159,10,0.12);
  padding: 2px 10px;
  border-radius: 10px;
}

.delete-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  display: flex;
}

.record-scores-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.record-score-cell {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 0.5px solid var(--sep-opaque);
  border-right: 0.5px solid var(--sep-opaque);
}

.record-score-cell:nth-child(even) { border-right: none; }
.record-score-cell:nth-child(3), .record-score-cell:nth-child(4) { border-bottom: none; }

.rs-name { font-size: 13px; font-weight: 500; }
.rs-val { font-size: 17px; font-weight: 600; }

/* Add sheet */
.sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 600;
  display: flex;
  align-items: flex-end;
}

.sheet-card {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  background: var(--sys-bg2);
  border-radius: 12px 12px 0 0;
  padding-bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px) + 16px);
  max-height: 90vh;
  overflow-y: auto;
}

.sheet-handle {
  width: 36px;
  height: 5px;
  background: var(--fill1);
  border-radius: 3px;
  margin: 8px auto 0;
}

.sheet-content { padding: 16px 20px 24px; }

.sheet-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.sheet-heading { font-size: 20px; font-weight: 700; }

.sheet-cancel {
  background: transparent;
  border: none;
  color: var(--blue);
  font-size: 17px;
  font-family: inherit;
  cursor: pointer;
}

/* Score stepper in sheet */
.add-scores { display: flex; flex-direction: column; gap: 4px; margin-bottom: 16px; }

.add-score-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
}

.add-player { display: flex; align-items: center; gap: 10px; }
.add-player-name { font-size: 17px; }

.score-stepper {
  display: flex;
  align-items: center;
  background: var(--fill3);
  border-radius: 8px;
  overflow: hidden;
}

.stepper-btn {
  width: 40px;
  height: 36px;
  border: none;
  background: transparent;
  color: var(--blue);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stepper-btn:active { background: var(--fill2); }

.score-input {
  width: 60px;
  background: transparent;
  border: none;
  border-left: 0.5px solid var(--sep-opaque);
  border-right: 0.5px solid var(--sep-opaque);
  color: var(--label);
  font-size: 17px;
  font-family: inherit;
  text-align: center;
  padding: 6px 4px;
  -moz-appearance: textfield;
}

.score-input::-webkit-inner-spin-button { display: none; }
.score-input:focus { outline: none; background: var(--fill4); }

/* Sum row */
.sum-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  border-top: 0.5px solid var(--sep-opaque);
  margin-bottom: 12px;
}

.sum-label { font-size: 15px; color: var(--label2); }
.sum-value { font-size: 17px; font-weight: 600; }
.sum-value.ok { color: var(--green); }
.sum-value.err { color: var(--red); }
.sum-hint { font-size: 13px; color: var(--label3); }

/* Note field */
.note-field {
  width: 100%;
  background: var(--sys-bg3);
  border: none;
  border-radius: 10px;
  color: var(--label);
  font-size: 15px;
  font-family: inherit;
  padding: 12px 14px;
  margin-bottom: 14px;
  outline: none;
}

.note-field::placeholder { color: var(--label3); }

/* Submit */
.submit-btn {
  width: 100%;
  padding: 16px;
  background: var(--blue);
  border: none;
  border-radius: 12px;
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: opacity 0.15s;
}

.submit-btn:active { opacity: 0.8; }

/* Sheet transition */
.sheet-enter-active, .sheet-leave-active { transition: opacity 0.25s; }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }

.sheet-enter-active .sheet-card,
.sheet-leave-active .sheet-card { transition: transform 0.3s cubic-bezier(0.32,0.72,0,1); }
.sheet-enter-from .sheet-card,
.sheet-leave-to .sheet-card { transform: translateY(100%); }
</style>
