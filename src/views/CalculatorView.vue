<script setup lang="ts">
import { ref } from 'vue'
import { useCalculatorStore } from '../stores/calculator'
import { SCORING_RULES, RULE_GROUPS } from '../data/rules'
import type { WinCondition } from '../types/mahjong'
import { useAIScan } from '../composables/useAIScan'
import type { ScanResult } from '../composables/useAIScan'

const store = useCalculatorStore()
const { scanning, error: scanError, scanImage, fileToBase64 } = useAIScan()

const scanResult = ref<ScanResult | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const cameraInputRef = ref<HTMLInputElement | null>(null)
const showScanSheet = ref(false)
const previewUrl = ref<string | null>(null)

function getRuleById(id: WinCondition) {
  return SCORING_RULES.find(r => r.id === id)!
}

async function handleFile(file: File) {
  previewUrl.value = URL.createObjectURL(file)
  showScanSheet.value = true
  scanResult.value = null
  scanError.value = null

  try {
    const { base64, mimeType } = await fileToBase64(file)
    scanResult.value = await scanImage(base64, mimeType)
  } catch {
    // error already set in composable
  }
}

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) handleFile(file)
}

function applyResult() {
  if (!scanResult.value) return
  store.reset()
  scanResult.value.conditions.forEach(c => store.toggleCondition(c))
  store.flowerCount = scanResult.value.flowerCount
  showScanSheet.value = false
}

function closeSheet() {
  showScanSheet.value = false
  previewUrl.value = null
  scanResult.value = null
  scanError.value = null
  if (fileInputRef.value) fileInputRef.value.value = ''
  if (cameraInputRef.value) cameraInputRef.value.value = ''
}
</script>

<template>
  <div class="view">
    <!-- Navigation Bar -->
    <header class="nav-bar" style="position:static; backdrop-filter:none; -webkit-backdrop-filter:none; background:transparent; border-bottom:none;">
      <div class="nav-large-title title-row">
        <h1>台數計算</h1>
        <div class="scan-btns">
          <button class="scan-btn" @click="cameraInputRef?.click()" title="拍照辨識">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </button>
          <button class="scan-btn" @click="fileInputRef?.click()" title="上傳圖片">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M3 15l5-5 4 4 3-3 6 6"/>
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Hidden file inputs -->
    <input ref="cameraInputRef" type="file" accept="image/*" capture="environment" style="display:none" @change="onFileChange" />
    <input ref="fileInputRef" type="file" accept="image/*" style="display:none" @change="onFileChange" />

    <!-- AI Scan Sheet -->
    <Transition name="sheet">
      <div v-if="showScanSheet" class="sheet-overlay" @click.self="closeSheet">
        <div class="sheet-card scan-sheet">
          <div class="sheet-handle"></div>
          <div class="scan-sheet-content">
            <div class="scan-header">
              <span class="scan-title">AI 辨識牌型</span>
              <button class="sheet-close-btn" @click="closeSheet">
                <svg viewBox="0 0 22 22" width="28" height="28" fill="none">
                  <circle cx="11" cy="11" r="10" fill="var(--fill1)"/>
                  <line x1="7" y1="7" x2="15" y2="15" stroke="var(--label2)" stroke-width="1.8" stroke-linecap="round"/>
                  <line x1="15" y1="7" x2="7" y2="15" stroke="var(--label2)" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </button>
            </div>

            <!-- Image preview -->
            <div class="preview-wrap" v-if="previewUrl">
              <img :src="previewUrl" class="preview-img" alt="預覽圖" />
            </div>

            <!-- Loading -->
            <div v-if="scanning" class="scan-status">
              <div class="spinner"></div>
              <span>Gemma 4 辨識中…</span>
            </div>

            <!-- Error -->
            <div v-else-if="scanError" class="scan-error">
              <span class="error-icon">⚠️</span>
              <div>
                <div class="error-title">辨識失敗</div>
                <div class="error-msg">{{ scanError }}</div>
                <div class="error-hint">請確認 LM Studio 已啟動並載入支援視覺的模型</div>
              </div>
            </div>

            <!-- Result -->
            <div v-else-if="scanResult" class="scan-result">
              <div class="result-chips">
                <span
                  v-for="c in scanResult.conditions"
                  :key="c"
                  class="result-chip"
                >
                  {{ getRuleById(c).name }}
                  <span class="chip-tai">{{ getRuleById(c).tai }}台</span>
                </span>
                <span v-if="scanResult.flowerCount" class="result-chip flower">
                  花牌 ×{{ scanResult.flowerCount }}
                </span>
                <span v-if="!scanResult.conditions.length && !scanResult.flowerCount" class="no-result">
                  未偵測到特殊台數
                </span>
              </div>
              <div v-if="scanResult.notes" class="ai-notes">{{ scanResult.notes }}</div>
              <div class="ai-disclaimer">AI 辨識僅供參考，請自行確認</div>
              <button class="apply-btn" @click="applyResult">套用結果</button>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Content -->
    <div class="content">

      <!-- Win Type — Segmented Control -->
      <div class="grouped-section" style="margin-top:16px">
        <div class="section-header">胡牌方式</div>
        <div class="segmented">
          <button
            class="seg-option"
            :class="{ active: store.winType === 'zimo' }"
            @click="store.setWinType('zimo')"
          >自摸</button>
          <button
            class="seg-option"
            :class="{ active: store.winType === 'dianpao' }"
            @click="store.setWinType('dianpao')"
          >點炮</button>
        </div>

        <!-- Dealer toggle — only shown for 點炮 -->
        <div v-if="store.winType === 'dianpao'" class="list-group" style="margin-top:10px">
          <div class="list-cell">
            <span class="cell-label">莊家放槍（雙倍）</span>
            <label class="ios-toggle" style="margin-left:auto">
              <input type="checkbox" v-model="store.isDealer" />
              <div class="ios-toggle-track"></div>
              <div class="ios-toggle-thumb"></div>
            </label>
          </div>
        </div>
      </div>

      <!-- Flower Count — Stepper -->
      <div class="grouped-section">
        <div class="section-header">花牌（梅蘭菊竹・春夏秋冬）</div>
        <div class="list-group">
          <div class="list-cell">
            <span class="cell-label">花牌數量</span>
            <div class="stepper" style="margin-left:auto">
              <button
                class="stepper-btn"
                :disabled="store.flowerCount === 0"
                @click="store.flowerCount = Math.max(0, store.flowerCount - 1)"
                aria-label="減少"
              >
                <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
                  <rect x="3" y="9" width="14" height="2" rx="1"/>
                </svg>
              </button>
              <span class="stepper-value">{{ store.flowerCount }}</span>
              <button
                class="stepper-btn"
                :disabled="store.flowerCount === 8"
                @click="store.flowerCount = Math.min(8, store.flowerCount + 1)"
                aria-label="增加"
              >
                <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
                  <rect x="3" y="9" width="14" height="2" rx="1"/>
                  <rect x="9" y="3" width="2" height="14" rx="1"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div class="section-footer">
          每張花牌計 1 台，不含東南西北<span v-if="store.flowerCount > 0">，目前 {{ store.flowerCount }} 台</span>
        </div>
      </div>

      <!-- Role Groups -->
      <div
        v-for="group in RULE_GROUPS"
        :key="group.name"
        class="grouped-section"
      >
        <div class="section-header">{{ group.name }}</div>
        <div class="list-group">
          <button
            v-for="id in group.ids"
            :key="id"
            class="list-cell role-cell"
            :class="{ selected: store.selectedConditions.has(id as WinCondition) }"
            @click="store.toggleCondition(id as WinCondition)"
          >
            <!-- Checkmark -->
            <div class="checkmark-circle" :class="{ on: store.selectedConditions.has(id as WinCondition) }">
              <svg v-if="store.selectedConditions.has(id as WinCondition)"
                viewBox="0 0 16 16" width="14" height="14" fill="none">
                <polyline points="3,8 6.5,12 13,4" stroke="white" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>

            <div class="role-info">
              <span class="role-name">{{ getRuleById(id as WinCondition).name }}</span>
              <span class="role-desc">{{ getRuleById(id as WinCondition).description }}</span>
            </div>

            <span class="tai-badge">{{ getRuleById(id as WinCondition).tai }} 台</span>
          </button>
        </div>
      </div>

      <!-- Bottom spacer for result bar -->
      <div style="height: 100px"></div>
    </div>

    <!-- Result Bar — fixed above tab bar -->
    <div class="result-panel" :class="{ 'has-result': store.totalTai > 0 }">
      <div class="result-top-row">
        <div class="result-tai-label">
          <span class="result-num">{{ store.totalTai }}</span>
          <span class="result-unit"> 台</span>
        </div>
        <button class="reset-pill" @click="store.reset()" aria-label="重設">重設</button>
      </div>
      <div class="result-breakdown" v-if="store.breakdown.length">
        {{ store.breakdown.map(b => b.name).join('・') }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.content { padding-top: 4px; }

/* Title row with scan buttons */
.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.scan-btns { display: flex; gap: 8px; }

.scan-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: var(--fill3);
  color: var(--blue);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}

.scan-btn:active { background: var(--fill2); }

/* Scan sheet */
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
  max-height: 90vh;
  overflow-y: auto;
  padding-bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px) + 16px);
}

.sheet-handle {
  width: 36px;
  height: 5px;
  background: var(--fill1);
  border-radius: 3px;
  margin: 8px auto 0;
}

.scan-sheet-content { padding: 16px 20px; }

.scan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.scan-title { font-size: 17px; font-weight: 600; }

.sheet-close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
}

.preview-wrap {
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
  background: var(--sys-bg3);
}

.preview-img {
  width: 100%;
  max-height: 280px;
  object-fit: contain;
  display: block;
}

/* Loading */
.scan-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 0;
  color: var(--label2);
  font-size: 15px;
}

.spinner {
  width: 22px;
  height: 22px;
  border: 2px solid var(--fill2);
  border-top-color: var(--blue);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* Error */
.scan-error {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: rgba(255,59,48,0.08);
  border-radius: 12px;
  margin-bottom: 12px;
}

.error-icon { font-size: 20px; flex-shrink: 0; }
.error-title { font-size: 15px; font-weight: 600; color: var(--red); margin-bottom: 4px; }
.error-msg { font-size: 13px; color: var(--label2); margin-bottom: 4px; word-break: break-all; }
.error-hint { font-size: 12px; color: var(--label3); }

/* Result */
.scan-result { display: flex; flex-direction: column; gap: 12px; }

.result-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.result-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(0,122,255,0.10);
  color: var(--blue);
  border: 1px solid rgba(0,122,255,0.25);
  font-size: 14px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 20px;
}

.result-chip.flower {
  background: rgba(255,149,0,0.10);
  color: var(--orange);
  border-color: rgba(255,149,0,0.25);
}

.chip-tai {
  font-size: 11px;
  opacity: 0.7;
}

.no-result { font-size: 15px; color: var(--label3); }

.ai-notes {
  font-size: 14px;
  color: var(--label2);
  line-height: 1.5;
  background: var(--sys-bg3);
  border-radius: 10px;
  padding: 10px 12px;
}

.ai-disclaimer {
  font-size: 12px;
  color: var(--label3);
}

.apply-btn {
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
}

.apply-btn:active { opacity: 0.8; }

/* Sheet transition */
.sheet-enter-active, .sheet-leave-active { transition: opacity 0.25s; }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-active .sheet-card,
.sheet-leave-active .sheet-card { transition: transform 0.3s cubic-bezier(0.32,0.72,0,1); }
.sheet-enter-from .sheet-card,
.sheet-leave-to .sheet-card { transform: translateY(100%); }

/* Role cell */
.role-cell {
  width: 100%;
  border: none;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: background 0.12s;
}

.role-cell:active { background: var(--sys-bg3); }

.checkmark-circle {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid var(--label3);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.15s, border-color 0.15s;
}

.checkmark-circle.on {
  background: var(--blue);
  border-color: var(--blue);
}

.role-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
}

.role-name { font-size: 17px; color: var(--label); }
.role-desc { font-size: 13px; color: var(--label2); line-height: 1.4; }

.tai-badge {
  font-size: 15px;
  color: var(--label2);
  flex-shrink: 0;
}

.role-cell.selected .tai-badge { color: var(--blue); }

/* Stepper */
.stepper {
  display: flex;
  align-items: center;
  gap: 0;
  background: var(--fill3);
  border-radius: 8px;
  overflow: hidden;
}

.stepper-btn {
  width: 36px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--blue);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.1s;
}

.stepper-btn:disabled { color: var(--label3); }
.stepper-btn:not(:disabled):active { background: var(--fill2); }

.stepper-value {
  width: 36px;
  text-align: center;
  font-size: 17px;
  font-weight: 400;
  color: var(--label);
  border-left: 0.5px solid var(--sep-opaque);
  border-right: 0.5px solid var(--sep-opaque);
}

/* Result panel */
.result-panel {
  position: fixed;
  bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px) + 8px);
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: calc(480px - 32px);
  background: rgba(255,255,255,0.97);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 0.5px solid var(--sep);
  border-radius: 16px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 200;
  transition: box-shadow 0.3s;
}

.result-panel.has-result {
  box-shadow: 0 4px 20px rgba(0,0,0,0.10);
  border-color: var(--sep);
}

.result-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.result-tai-label { display: flex; align-items: baseline; gap: 2px; }
.result-num { font-size: 28px; font-weight: 700; color: var(--label); }
.result-unit { font-size: 15px; color: var(--label2); }

.result-breakdown {
  font-size: 13px;
  color: var(--label2);
  line-height: 1.5;
  word-break: break-all;
}

.reset-pill {
  background: var(--fill2);
  border: none;
  color: var(--label2);
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  padding: 6px 14px;
  border-radius: 20px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s;
}

.reset-pill:active { background: var(--fill1); }
</style>
