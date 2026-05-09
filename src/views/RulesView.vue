<script setup lang="ts">
import { ref } from 'vue'
import { SCORING_RULES, RULE_GROUPS } from '../data/rules'
import type { WinCondition } from '../types/mahjong'

const selected = ref<WinCondition | null>(null)

function getRuleById(id: string) {
  return SCORING_RULES.find(r => r.id === id)!
}

function openRule(id: WinCondition) { selected.value = id }
function closeSheet() { selected.value = null }

const taiColors: Record<number, string> = {
  8: 'var(--red)',
  4: 'var(--orange)',
  2: 'var(--yellow)',
  1: 'var(--blue)',
}
</script>

<template>
  <div class="view">
    <!-- Navigation Bar -->
    <header class="nav-bar">
      <div class="nav-large-title">
        <h1>規則手冊</h1>
      </div>
    </header>

    <div class="content">
      <!-- Role groups -->
      <div
        v-for="group in RULE_GROUPS"
        :key="group.name"
        class="grouped-section"
        :style="{ marginTop: group === RULE_GROUPS[0] ? '16px' : '0' }"
      >
        <div class="section-header">{{ group.name }}</div>
        <div class="list-group">
          <button
            v-for="id in group.ids"
            :key="id"
            class="list-cell rule-row"
            @click="openRule(id as WinCondition)"
          >
            <!-- Tai color dot -->
            <div class="tai-dot" :style="{ background: taiColors[getRuleById(id).tai] }"></div>

            <div class="rule-info">
              <span class="cell-label">{{ getRuleById(id).name }}</span>
              <span class="rule-preview">{{ getRuleById(id).description.slice(0, 22) }}…</span>
            </div>

            <div class="rule-row-right">
              <span class="tai-label" :style="{ color: taiColors[getRuleById(id).tai] }">
                {{ getRuleById(id).tai }} 台
              </span>
              <svg class="cell-chevron-icon" viewBox="0 0 12 20" width="7" height="12" fill="none">
                <polyline points="1,1 11,10 1,19" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </button>
        </div>
      </div>

      <div style="height: 20px"></div>
    </div>

    <!-- Bottom Sheet -->
    <Transition name="sheet">
      <div v-if="selected" class="sheet-overlay" @click.self="closeSheet">
        <div class="sheet-card" role="dialog" aria-modal="true">
          <!-- Grab handle -->
          <div class="sheet-handle"></div>

          <div class="sheet-content">
            <!-- Header -->
            <div class="sheet-header">
              <div>
                <span class="sheet-tai"
                  :style="{ color: taiColors[getRuleById(selected).tai] }">
                  {{ getRuleById(selected).tai }} 台
                </span>
                <h2 class="sheet-title">{{ getRuleById(selected).name }}</h2>
              </div>
              <button class="sheet-close" @click="closeSheet" aria-label="關閉">
                <svg viewBox="0 0 22 22" width="18" height="18" fill="none">
                  <circle cx="11" cy="11" r="10" fill="var(--fill1)"/>
                  <line x1="7" y1="7" x2="15" y2="15" stroke="var(--label2)"
                    stroke-width="1.8" stroke-linecap="round"/>
                  <line x1="15" y1="7" x2="7" y2="15" stroke="var(--label2)"
                    stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </button>
            </div>

            <!-- Description -->
            <p class="sheet-desc">{{ getRuleById(selected).description }}</p>

            <!-- Example -->
            <div class="sheet-section-label">範例</div>
            <div class="sheet-example">{{ getRuleById(selected).example }}</div>

            <!-- Exclusions -->
            <template v-if="getRuleById(selected).exclusive?.length">
              <div class="sheet-section-label">不可同時計算</div>
              <div class="excl-chips">
                <span
                  v-for="ex in getRuleById(selected).exclusive"
                  :key="ex"
                  class="excl-chip"
                >{{ getRuleById(ex).name }}</span>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.content { padding-top: 4px; }

/* Rule row */
.rule-row {
  width: 100%;
  border: none;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
}

.rule-row:active { background: var(--sys-bg3); }

.tai-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.rule-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.rule-preview {
  font-size: 12px;
  color: var(--label2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rule-row-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.tai-label { font-size: 15px; font-weight: 500; }

.cell-chevron-icon { color: var(--label3); }

/* Bottom Sheet */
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
  max-height: 85vh;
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

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.sheet-tai {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.sheet-title {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.01em;
  margin-top: 2px;
  color: var(--label);
}

.sheet-close {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  margin-top: 2px;
  flex-shrink: 0;
}

.sheet-desc {
  font-size: 17px;
  line-height: 1.5;
  color: var(--label);
  margin-bottom: 20px;
}

.sheet-section-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--label2);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 8px;
}

.sheet-example {
  background: var(--sys-bg3);
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 15px;
  color: var(--label);
  font-family: 'SF Mono', 'Fira Code', monospace;
  margin-bottom: 20px;
  line-height: 1.5;
}

.excl-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.excl-chip {
  background: var(--fill2);
  color: var(--label2);
  font-size: 13px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 20px;
}

/* Sheet transition */
.sheet-enter-active, .sheet-leave-active { transition: opacity 0.25s; }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }

.sheet-enter-active .sheet-card,
.sheet-leave-active .sheet-card { transition: transform 0.3s cubic-bezier(0.32,0.72,0,1); }
.sheet-enter-from .sheet-card,
.sheet-leave-to .sheet-card { transform: translateY(100%); }
</style>
