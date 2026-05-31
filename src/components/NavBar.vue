<template>
  <nav class="bg-white/80 backdrop-blur-md border-b border-surface-200 sticky top-0 z-50">
    <div class="max-w-[1440px] mx-auto h-14 flex items-center px-6 sm:px-10">
      <router-link to="/" class="flex items-center gap-2.5 shrink-0">
        <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
          <iconify-icon class="text-white text-lg" icon="mdi:compass-outline"></iconify-icon>
        </div>
        <span class="text-base font-bold tracking-tight text-surface-900">Offer指南针</span>
        <span class="hidden sm:inline text-[11px] text-surface-500 ml-1">985/211 SE</span>
      </router-link>

      <div class="flex-1 flex items-center justify-center gap-1">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="relative px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors"
          :class="isActiveRoute(item.path)
            ? 'text-primary-600'
            : 'text-surface-500 hover:text-surface-700 hover:bg-surface-100'"
        >
          {{ item.name }}
          <span
            v-if="isActiveRoute(item.path)"
            class="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-primary-600 rounded-full"
          ></span>
        </router-link>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <template v-if="auth.isLoggedIn">
          <img :src="avatarSrc" class="w-7 h-7 rounded-full object-cover ring-2 ring-surface-100" alt="">
          <span class="hidden md:inline text-sm text-surface-700">你好，<strong>{{ auth.displayName }}</strong></span>
          <slot name="actions">
            <router-link class="text-sm text-surface-500 hover:text-primary-600 transition-colors flex items-center gap-1" to="/profile">
              <iconify-icon icon="mdi:account-circle-outline" class="text-lg"></iconify-icon>
              <span class="hidden sm:inline">个人中心</span>
            </router-link>
          </slot>
          <button class="text-sm text-surface-400 hover:text-rose-500 transition-colors" @click="handleLogout">退出</button>
        </template>
        <template v-else>
          <router-link to="/login" class="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors px-3 py-1.5">登录</router-link>
          <router-link to="/register" class="text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 px-4 py-1.5 rounded-lg transition-colors">注册</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

defineProps({
  title: { type: String, default: '' }
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const BASE_URL = 'http://localhost:8000'

const avatarSrc = computed(() => {
  if (auth.user?.avatar_url) return BASE_URL + auth.user.avatar_url
  const initial = encodeURIComponent(auth.displayName[0] || '?')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect fill="%234F46E5" width="32" height="32" rx="16"/><text x="16" y="22" text-anchor="middle" fill="white" font-size="16" font-family="sans-serif">${initial}</text></svg>`
})

onMounted(() => {
  if (auth.isLoggedIn && !auth.user) {
    auth.fetchUser()
  }
})

const navItems = [
  { path: '/', name: '首页' },
  { path: '/diagnose', name: '诊断' },
  { path: '/ai-interview', name: 'AI面试' },
  { path: '/interview-practice', name: '练习' },
  { path: '/skills', name: '训练营' },
  { path: '/roadmap', name: '学习路径' },
  { path: '/interview-history', name: '面试记录' },
  { path: '/profile', name: '个人中心' },
]

const isActiveRoute = (path) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const handleLogout = () => {
  auth.logout()
  router.push('/')
}
</script>
