/** 管理员认证状态管理 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', () => {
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

  return { adminToken, isAdmin, setAdminToken, adminLogout }
})
