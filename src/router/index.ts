import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/calculator' },
    { path: '/calculator', component: () => import('../views/CalculatorView.vue') },
    { path: '/rules', component: () => import('../views/RulesView.vue') },
    { path: '/scoreboard', component: () => import('../views/ScoreboardView.vue') },
  ],
})

export default router
