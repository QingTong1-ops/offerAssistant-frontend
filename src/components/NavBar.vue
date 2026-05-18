<template>
  <nav class="bg-white border-b border-gray-200 sticky top-0 z-50">
    <div class="max-w-[1440px] mx-auto h-16 flex items-center">
      <div class="flex items-center gap-2 px-8">
        <router-link to="/" class="w-8 h-8 bg-[#165DFF] flex items-center justify-center rounded-sm">
          <iconify-icon class="text-white text-xl" icon="mdi:compass-outline"></iconify-icon>
        </router-link>
        <span class="text-lg font-bold tracking-tight">Offer指南针 <span class="text-xs font-normal text-gray-400 ml-2">985/211 SE Edition</span></span>
      </div>
      <div class="flex-1 overflow-x-auto whitespace-nowrap" style="scrollbar-width: none; -ms-overflow-style: none;">
        <div class="flex items-center gap-8 text-sm font-medium px-4">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="py-5 whitespace-nowrap"
            :class="isActiveRoute(item.path) ? 'text-[#165DFF] border-b-2 border-[#165DFF]' : 'text-gray-500 hover:text-[#165DFF]'"
          >
            {{ item.name }}
          </router-link>
        </div>
      </div>
      <div class="flex items-center gap-4 px-8">
        <template v-if="auth.isLoggedIn">
          <img :src="avatarSrc" class="w-8 h-8 rounded-full object-cover border-2 border-gray-100" alt="">
          <span class="text-sm text-gray-700">你好，<strong>{{ auth.displayName }}</strong></span>
          <slot name="actions">
            <router-link class="flex items-center gap-2 text-sm text-gray-600 border border-gray-200 px-3 py-1.5 rounded hover:bg-gray-50 transition-colors" to="/profile">
              <iconify-icon icon="mdi:account-circle-outline"></iconify-icon>
              <span>个人中心</span>
            </router-link>
          </slot>
          <button class="text-sm text-gray-400 hover:text-red-500 transition-colors" @click="handleLogout">退出</button>
        </template>
        <template v-else>
          <router-link to="/login" class="text-sm text-[#165DFF] border border-[#165DFF] px-4 py-1.5 rounded hover:bg-blue-50 transition-colors">登录</router-link>
          <router-link to="/register" class="text-sm text-white bg-[#165DFF] px-4 py-1.5 rounded hover:bg-blue-700 transition-colors">注册</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  title: {
    type: String,
    default: ''
  }
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const BASE_URL = 'http://localhost:8000'

const avatarSrc = computed(() => {
  if (auth.user?.avatar_url) return BASE_URL + auth.user.avatar_url
  const initial = encodeURIComponent(auth.displayName[0] || '?')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect fill="%23165DFF" width="32" height="32"/><text x="16" y="22" text-anchor="middle" fill="white" font-size="16" font-family="sans-serif">${initial}</text></svg>`
})

onMounted(() => {
  if (auth.isLoggedIn && !auth.user) {
    auth.fetchUser()
  }
})

const navItems = [
  { path: '/', name: '首页' },
  { path: '/diagnose', name: '诊断' },
  { path: '/roadmap', name: '路径规划' },
  { path: '/interview-practice', name: '结构化练习' },
  { path: '/skills', name: '训练营' },
  { path: '/ai-interview', name: 'AI面试' },
  { path: '/interview-history', name: '面试记录' },
  { path: '/profile', name: '个人中心' }
]

const isActiveRoute = (path) => {
  return route.path === path
}

const handleLogout = () => {
  auth.logout()
  router.push('/')
}
</script>
