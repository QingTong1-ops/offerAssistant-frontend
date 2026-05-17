/** 用户认证 & 个人信息状态管理 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('access_token') || '')
  const user = ref(null)

  const isLoggedIn = computed(() => !!token.value)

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

  function logout() {
    setToken('')
    user.value = null
  }

  return { token, user, isLoggedIn, setToken, setUser, login, logout }
})
