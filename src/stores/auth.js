/** 用户认证 & 管理员认证状态管理 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { getProfile } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  // ── 用户认证 ──
  const token = ref(localStorage.getItem('access_token') || '')
  const user = ref(null)

  const isLoggedIn = computed(() => !!token.value)
  const displayName = computed(() => {
    if (user.value?.name) return user.value.name
    if (user.value?.phone) return user.value.phone
    if (user.value?.email) return user.value.email
    return '用户'
  })

  function setToken(newToken) {
    token.value = newToken
    if (newToken) {
      localStorage.setItem('access_token', newToken)
    } else {
      localStorage.removeItem('access_token')
    }
  }

  function setUser(userInfo) {
    user.value = userInfo
  }

  function login(newToken, userInfo) {
    setToken(newToken)
    setUser(userInfo)
  }

  async function fetchUser() {
    if (!token.value) return
    try {
      const res = await getProfile()
      if (res.code === 0 && res.data) {
        user.value = res.data
      }
    } catch {
      // 获取用户信息失败时静默处理
    }
  }

  function logout() {
    setToken('')
    user.value = null
  }

  // ── 管理员认证 ──
  const adminToken = ref(localStorage.getItem('admin_token') || '')
  const isAdmin = computed(() => !!adminToken.value)

  function setAdminToken(newToken) {
    adminToken.value = newToken
    if (newToken) {
      localStorage.setItem('admin_token', newToken)
    } else {
      localStorage.removeItem('admin_token')
    }
  }

  function adminLogout() {
    setAdminToken('')
  }

  return {
    token, user, isLoggedIn, displayName, setToken, setUser, login, fetchUser, logout,
    adminToken, isAdmin, setAdminToken, adminLogout,
  }
})
