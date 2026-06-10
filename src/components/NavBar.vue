<template>
  <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-xl backdrop-saturate-150" style="border-bottom: 1px solid rgba(221, 227, 236, 0.5); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.02);">
    <div class="page-shell">
      <div class="flex min-h-[72px] items-center gap-8">
        <!-- Logo -->
        <router-link to="/" class="group flex items-center gap-3 shrink-0">
          <div class="flex h-11 w-11 items-center justify-center rounded-2xl text-white transition-all duration-300 group-hover:scale-105" style="background: linear-gradient(145deg, #3F73E0, #315FD6); box-shadow: 0 2px 8px rgba(49, 95, 214, 0.3), inset 0 1px 0 rgba(255,255,255,0.15);">
            <Icon icon="mdi:compass-rose" class="text-[22px]" />
          </div>
          <div>
            <p class="text-base font-bold text-surface-900 transition-colors group-hover:text-primary-700">Offer 指南针</p>
            <p class="text-xs text-surface-500">计算机专业求职助手</p>
          </div>
        </router-link>

        <!-- Desktop Navigation -->
        <nav class="hidden lg:flex items-center gap-1">
          <!-- 首页 -->
          <router-link
            to="/"
            :class="['nav-item', isActiveRoute('/') ? 'nav-item-active' : '']"
          >
            <Icon icon="mdi:home-outline" class="text-base" />
            <span>首页</span>
          </router-link>

          <!-- 求职准备 下拉组 -->
          <div
            class="relative"
            @mouseenter="openDropdown('prepare')"
            @mouseleave="closeDropdown('prepare')"
          >
            <button
              :class="['nav-item', isPrepareActive ? 'nav-item-active' : '']"
            >
              <Icon icon="mdi:target" class="text-base" />
              <span>求职准备</span>
              <Icon icon="mdi:chevron-down" :class="['text-sm transition-transform duration-300', dropdowns.prepare ? 'rotate-180' : '']" />
            </button>
            <Transition name="dropdown">
              <div v-show="dropdowns.prepare" class="nav-dropdown">
                <router-link
                  v-for="item in prepareItems"
                  :key="item.path"
                  :to="item.path"
                  :class="['nav-dropdown-item', isActiveRoute(item.path) ? 'nav-dropdown-item-active' : '']"
                >
                  <Icon :icon="item.icon" class="text-lg" />
                  <div>
                    <p class="font-medium text-sm">{{ item.name }}</p>
                    <p class="text-xs text-surface-400 mt-0.5">{{ item.desc }}</p>
                  </div>
                </router-link>
              </div>
            </Transition>
          </div>

          <!-- 面试实战 下拉组 -->
          <div
            class="relative"
            @mouseenter="openDropdown('interview')"
            @mouseleave="closeDropdown('interview')"
          >
            <button
              :class="['nav-item', isInterviewActive ? 'nav-item-active' : '']"
            >
              <Icon icon="mdi:microphone-outline" class="text-base" />
              <span>面试实战</span>
              <Icon icon="mdi:chevron-down" :class="['text-sm transition-transform duration-300', dropdowns.interview ? 'rotate-180' : '']" />
            </button>
            <Transition name="dropdown">
              <div v-show="dropdowns.interview" class="nav-dropdown">
                <router-link
                  v-for="item in interviewItems"
                  :key="item.path"
                  :to="item.path"
                  :class="['nav-dropdown-item', isActiveRoute(item.path) ? 'nav-dropdown-item-active' : '']"
                >
                  <Icon :icon="item.icon" class="text-lg" />
                  <div>
                    <p class="font-medium text-sm">{{ item.name }}</p>
                    <p class="text-xs text-surface-400 mt-0.5">{{ item.desc }}</p>
                  </div>
                </router-link>
              </div>
            </Transition>
          </div>

          <!-- 简历优化 独立项 -->
          <router-link
            to="/resume"
            :class="['nav-item', isActiveRoute('/resume') ? 'nav-item-active' : '']"
          >
            <Icon icon="mdi:file-document-edit-outline" class="text-base" />
            <span>简历优化</span>
          </router-link>
        </nav>

        <!-- Right Section -->
        <div class="ml-auto flex items-center gap-3 shrink-0">
          <router-link to="/community" class="hidden sm:inline-flex items-center justify-center h-10 w-10 rounded-full transition-all duration-300 hover:bg-surface-100 hover:scale-110" title="社区">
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

    <!-- Mobile Navigation -->
    <div class="lg:hidden" style="border-top: 1px solid rgba(221, 227, 236, 0.4); background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px);">
      <div class="page-shell">
        <nav class="flex gap-2 overflow-x-auto py-3">
          <router-link
            v-for="item in mobileNavItems"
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
import { computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

defineProps({
  title: { type: String, default: '' },
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const BASE_URL = '/api'

const prepareItems = [
  { path: '/diagnose', name: '求职诊断', desc: '评估求职竞争力', icon: 'mdi:stethoscope' },
  { path: '/job-requirements', name: '岗位门槛', desc: '了解目标岗位要求', icon: 'mdi:briefcase-search-outline' },
  { path: '/roadmap', name: '学习路径', desc: '个性化学习计划', icon: 'mdi:map-marker-path' },
  // { path: '/skills', name: '技能库', desc: '技术栈知识图谱', icon: 'mdi:lightbulb-on-outline' },
]

const interviewItems = [
  { path: '/ai-interview', name: 'AI 模拟面试', desc: '智能模拟真实面试', icon: 'mdi:robot-outline' },
  { path: '/interview-history', name: '面试记录', desc: '查看历史面试表现', icon: 'mdi:history' },
  { path: '/questions', name: '题库', desc: '高频面试题练习', icon: 'mdi:book-open-page-variant-outline' },
  { path: '/mock-answer', name: '答题训练', desc: '限时答题模拟', icon: 'mdi:timer-outline' },
]

const mobileNavItems = [
  { path: '/', name: '首页' },
  { path: '/diagnose', name: '诊断' },
  { path: '/job-requirements', name: '岗位门槛' },
  { path: '/roadmap', name: '学习路径' },
  { path: '/ai-interview', name: 'AI 面试' },
  { path: '/interview-history', name: '面试记录' },
  { path: '/resume', name: '简历优化' },
  { path: '/questions', name: '题库' },
  { path: '/mock-answer', name: '答题训练' },
  // { path: '/skills', name: '技能库' },
]

const dropdowns = reactive({ prepare: false, interview: false })
let closeTimers = {}

const openDropdown = (key) => {
  clearTimeout(closeTimers[key])
  dropdowns[key] = true
}

const closeDropdown = (key) => {
  closeTimers[key] = setTimeout(() => {
    dropdowns[key] = false
  }, 150)
}

const isPrepareActive = computed(() =>
  prepareItems.some(item => isActiveRoute(item.path))
)

const isInterviewActive = computed(() =>
  interviewItems.some(item => isActiveRoute(item.path))
)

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

<style scoped>
.nav-item {
  @apply inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-surface-600 cursor-pointer transition-all duration-300;
  border: 1px solid transparent;
}

.nav-item:hover {
  @apply text-primary-700;
  background: rgba(49, 95, 214, 0.05);
  border-color: rgba(49, 95, 214, 0.08);
  transform: scale(1.05);
}

.nav-item-active {
  @apply text-primary-700;
  background: linear-gradient(135deg, rgba(49, 95, 214, 0.08), rgba(49, 95, 214, 0.04));
  border-color: rgba(49, 95, 214, 0.1);
}

.nav-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  min-width: 240px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(221, 227, 236, 0.7);
  border-radius: 16px;
  box-shadow:
    0 4px 6px rgba(15, 23, 42, 0.03),
    0 12px 32px rgba(15, 23, 42, 0.08),
    0 0 0 1px rgba(255, 255, 255, 0.5) inset;
}

.nav-dropdown-item {
  @apply flex items-center gap-3 rounded-xl px-3.5 py-3 text-surface-600 transition-all duration-300;
}

.nav-dropdown-item:hover {
  @apply text-primary-700;
  background: rgba(49, 95, 214, 0.05);
  transform: translateX(4px);
}

.nav-dropdown-item-active {
  @apply text-primary-700;
  background: linear-gradient(135deg, rgba(49, 95, 214, 0.08), rgba(49, 95, 214, 0.03));
}

/* Dropdown transition */
.dropdown-enter-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.dropdown-leave-active {
  transition: all 0.15s ease-in;
}

.dropdown-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-8px) scale(0.96);
}

.dropdown-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-4px) scale(0.98);
}

.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  transform: translateX(-50%) translateY(0) scale(1);
}
</style>
