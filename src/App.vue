<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { RouterLink } from 'vue-router'

const route = useRoute()

const navItems = [
  { path: '/calculator', label: '計算' },
  { path: '/rules', label: '規則' },
  { path: '/scoreboard', label: '記帳' },
]
</script>

<template>
  <div class="app">
    <main class="scroll-root">
      <RouterView />
    </main>

    <nav class="tab-bar" role="tablist">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="tab-item"
        :class="{ active: route.path === item.path }"
        role="tab"
      >
        <!-- Calculator icon -->
        <svg v-if="item.path === '/calculator'" class="tab-icon" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="4" y="3" width="20" height="22" rx="4"
            :fill="route.path === '/calculator' ? 'currentColor' : 'none'"
            stroke="currentColor" stroke-width="1.6"/>
          <rect x="8" y="7" width="12" height="4" rx="1.5"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'" opacity="0.9"/>
          <circle cx="9.5" cy="16" r="1.4"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'"/>
          <circle cx="14" cy="16" r="1.4"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'"/>
          <circle cx="18.5" cy="16" r="1.4"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'"/>
          <circle cx="9.5" cy="21" r="1.4"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'"/>
          <circle cx="14" cy="21" r="1.4"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'"/>
          <circle cx="18.5" cy="21" r="1.4"
            :fill="route.path === '/calculator' ? 'white' : 'currentColor'"/>
        </svg>

        <!-- Book icon -->
        <svg v-if="item.path === '/rules'" class="tab-icon" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M6 5C6 3.9 6.9 3 8 3h12a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V5z"
            :fill="route.path === '/rules' ? 'currentColor' : 'none'"
            stroke="currentColor" stroke-width="1.6"/>
          <line x1="9.5" y1="9" x2="18.5" y2="9"
            :stroke="route.path === '/rules' ? 'white' : 'currentColor'"
            stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
          <line x1="9.5" y1="13" x2="18.5" y2="13"
            :stroke="route.path === '/rules' ? 'white' : 'currentColor'"
            stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
          <line x1="9.5" y1="17" x2="15" y2="17"
            :stroke="route.path === '/rules' ? 'white' : 'currentColor'"
            stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
        </svg>

        <!-- Chart icon -->
        <svg v-if="item.path === '/scoreboard'" class="tab-icon" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
          <rect x="4" y="17" width="5" height="8" rx="1.5"
            :opacity="route.path === '/scoreboard' ? '1' : '0.5'"/>
          <rect x="11.5" y="11" width="5" height="14" rx="1.5"
            :opacity="route.path === '/scoreboard' ? '1' : '0.7'"/>
          <rect x="19" y="5" width="5" height="20" rx="1.5"/>
        </svg>

        <span class="tab-label">{{ item.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

<style>
/* ── iOS System Design Tokens (Dark) ── */
:root {
  /* Backgrounds */
  --sys-bg:           #F2F2F7;
  --sys-bg2:          #FFFFFF;
  --sys-bg3:          #F2F2F7;
  --sys-bg4:          #E5E5EA;

  /* Labels */
  --label:            #000000;
  --label2:           rgba(60,60,67,0.60);
  --label3:           rgba(60,60,67,0.30);
  --label4:           rgba(60,60,67,0.18);

  /* Fills */
  --fill1:            rgba(120,120,128,0.20);
  --fill2:            rgba(120,120,128,0.16);
  --fill3:            rgba(120,120,128,0.12);
  --fill4:            rgba(116,116,128,0.08);

  /* Separators */
  --sep:              rgba(60,60,67,0.29);
  --sep-opaque:       #C6C6C8;

  /* System colors (light-mode variants) */
  --blue:             #007AFF;
  --green:            #34C759;
  --red:              #FF3B30;
  --orange:           #FF9500;
  --yellow:           #FFCC00;
  --teal:             #5AC8FA;
  --indigo:           #5856D6;

  /* Tab bar */
  --tabbar-h:         49px;
  --tabbar-safe:      env(safe-area-inset-bottom, 0px);

  /* Nav bar */
  --navbar-h:         44px;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html { height: 100%; }

body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang TC',
               'Helvetica Neue', sans-serif;
  font-size: 17px;
  line-height: 1.294; /* 22/17 — iOS body line-height */
  background: var(--sys-bg);
  color: var(--label);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

#app { height: 100%; }

/* ── Layout ── */
.app {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 480px;
  margin: 0 auto;
}

.scroll-root {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  /* space for fixed tab bar */
  padding-bottom: calc(var(--tabbar-h) + var(--tabbar-safe));
}

/* ── Tab Bar (HIG: 49pt + safe area) ── */
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  height: calc(var(--tabbar-h) + var(--tabbar-safe));
  padding-bottom: var(--tabbar-safe);
  background: rgba(249,249,249,0.94);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-top: 0.5px solid var(--sep);
  display: flex;
  z-index: 500;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-decoration: none;
  color: var(--label3);
  transition: color 0.15s;
  padding-top: 4px;
}

.tab-item.active { color: var(--blue); }

.tab-icon {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
}

.tab-label {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1;
}

/* ── Shared view utilities ── */
.view { display: flex; flex-direction: column; min-height: 100%; }

/* Navigation bar (large title style) */
.nav-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(249,249,249,0.94);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 0.5px solid var(--sep);
}

.nav-bar-inner {
  height: var(--navbar-h);
  display: flex;
  align-items: center;
  padding: 0 16px;
}

.nav-large-title {
  padding: 4px 16px 16px;
}

.nav-large-title h1 {
  font-size: 34px;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.2;
}

/* Grouped section */
.grouped-section {
  padding: 0 16px;
  margin-bottom: 20px; /* HIG: 20pt between groups */
}

.section-header {
  padding: 0 4px 6px;
  font-size: 13px;
  font-weight: 400;
  color: var(--label2);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.section-footer {
  padding: 6px 4px 0;
  font-size: 13px;
  color: var(--label3);
  line-height: 1.4;
}

.list-group {
  background: var(--sys-bg2);
  border-radius: 10px;
  overflow: hidden;
}

.list-cell {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 11px 16px;
  background: var(--sys-bg2);
  border-bottom: 0.5px solid var(--sep-opaque);
  gap: 12px;
}

.list-cell:last-child { border-bottom: none; }

.cell-label { font-size: 17px; color: var(--label); }
.cell-value { font-size: 17px; color: var(--label2); margin-left: auto; }
.cell-chevron {
  color: var(--label3);
  font-size: 17px;
  font-weight: 300;
  line-height: 1;
}

/* Segmented control (HIG) */
.segmented {
  display: flex;
  background: var(--fill3);
  border-radius: 9px;
  padding: 2px;
  gap: 2px;
}

.seg-option {
  flex: 1;
  height: 32px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--label);
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.seg-option.active {
  background: var(--sys-bg3);
  box-shadow: 0 1px 3px rgba(0,0,0,0.4);
}

/* iOS-style toggle */
.ios-toggle { position: relative; width: 51px; height: 31px; flex-shrink: 0; }
.ios-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
.ios-toggle-track {
  position: absolute;
  inset: 0;
  border-radius: 16px;
  background: var(--fill2);
  transition: background 0.2s;
  cursor: pointer;
}
.ios-toggle input:checked + .ios-toggle-track { background: var(--green); }
.ios-toggle-thumb {
  position: absolute;
  top: 2px; left: 2px;
  width: 27px; height: 27px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
  pointer-events: none;
}
.ios-toggle input:checked ~ .ios-toggle-thumb { transform: translateX(20px); }
</style>
