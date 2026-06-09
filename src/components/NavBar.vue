<template>
  <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-xl backdrop-saturate-150" style="border-bottom: 1px solid rgba(221, 227, 236, 0.5); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.02);">
    <div class="page-shell">
      <div class="flex min-h-[72px] items-center gap-6">
        <router-link to="/" class="group flex items-center gap-3 shrink-0">
          <div class="flex h-11 w-11 items-center justify-center rounded-2xl text-white transition-all duration-300 group-hover:scale-105" style="background: linear-gradient(145deg, #3F73E0, #315FD6); box-shadow: 0 2px 8px rgba(49, 95, 214, 0.3), inset 0 1px 0 rgba(255,255,255,0.15);">
            <Icon icon="mdi:compass-rose" class="text-[22px]" />
          </div>
          <div>
            <p class="text-base font-bold text-surface-900 transition-colors group-hover:text-primary-700">Offer 指南针</p>
            <p class="text-xs text-surface-500">计算机专业求职助手</p>
          </div>
        </router-link>

        <nav class="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="['nav-link shrink-0', isActiveRoute(item.path) ? 'nav-link-active' : '']"
          >
            {{ item.name }}
          </router-link>
        </nav>

        <div class="ml-auto flex items-center gap-3 shrink-0">
          <!-- 社区入口 -->
          <router-link to="/community" class="hidden sm:inline-flex items-center justify-center h-10 w-10 rounded-full transition-colors hover:bg-surface-100" title="社区">
            <iconify-icon icon="mdi:forum-outline" class="text-xl text-surface-500 hover:text-primary-600"></iconify-icon>
          </router-link>

          <template v-if="auth.isLoggedIn">
            <router-link to="/profile" class="group hidden items-center gap-3 rounded-full px-3 py-2 transition-all duration-300 hover:bg-surface-50 md:flex" style="border: 1px solid rgba(221, 227, 236, 0.6);">
              <img :src="avatarSrc" class="h-9 w-9 rounded-full object-cover ring-2 ring-white shadow-sm" alt="用户头像">
              <div class="text-left">
                <p class="text-sm font-semibold text-surface-900 transition-colors group-hover:text-primary-700">{{ auth.displayName }}</p>
                <p class="text-xs text-surface-500">继续完善你的求职资料</p>
              </div>
            </router-link>
            <button class="btn-tonal hidden sm:inline-flex" @click="handleLogout">退出登录</button>
          </template>
          <template v-else>
            <router-link to="/login" class="btn-secondary hidden sm:inline-flex">登录</router-link>
            <router-link to="/register" class="btn-primary">开始使用</router-link>
          </template>
        </div>
      </div>
    </div>

    <div class="lg:hidden" style="border-top: 1px solid rgba(221, 227, 236, 0.4); background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px);">
      <div class="page-shell">
        <nav class="flex gap-2 overflow-x-auto py-3">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            :class="['nav-link shrink-0', isActiveRoute(item.path) ? 'nav-link-active' : '']"
          >
            {{ item.name }}
          </router-link>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

defineProps({
  title: { type: String, default: '' },
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const BASE_URL = 'http://localhost:8000'

const navItems = [
  { path: '/', name: '首页' },
  { path: '/diagnose', name: '诊断' },
  { path: '/job-requirements', name: '岗位门槛' },
  { path: '/roadmap', name: '学习路径' },
  { path: '/ai-interview', name: 'AI 面试' },
  { path: '/interview-history', name: '面试记录' },
  { path: '/resume', name: '简历优化' },
  { path: '/questions', name: '题库' },
  { path: '/mock-answer', name: '答题训练' },
  { path: '/skills', name: '技能库' },
]

const avatarSrc = computed(() => {
  if (auth.user?.avatar_url) return BASE_URL + auth.user.avatar_url
  const initial = encodeURIComponent(auth.displayName?.[0] || '求')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect fill="%23315FD6" width="48" height="48" rx="24"/><text x="24" y="31" text-anchor="middle" fill="white" font-size="20" font-family="sans-serif">${initial}</text></svg>`
})

onMounted(() => {
  if (auth.isLoggedIn && !auth.user) {
    auth.fetchUser()
  }
})

const isActiveRoute = (path) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const handleLogout = () => {
  auth.logout()
  router.push('/')
}
</script>
