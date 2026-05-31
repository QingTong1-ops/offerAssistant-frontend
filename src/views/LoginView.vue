<template>
  <div class="min-h-screen bg-surface-50 flex items-center justify-center">
    <div class="bg-white rounded-2xl border border-surface-200 shadow-sm p-10 w-[420px]">
      <div class="text-center mb-8">
        <iconify-icon class="text-5xl text-primary-600 mb-4" icon="mdi:account-circle"></iconify-icon>
        <h2 class="text-xl font-bold">登录</h2>
        <p class="text-sm text-surface-400 mt-1">登录 Offer 指南针，开启求职之旅</p>
      </div>

      <!-- 登录方式切换 -->
      <div class="flex bg-surface-100 rounded-lg p-1 mb-6">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="['flex-1 py-2 text-sm font-medium rounded-md transition-colors',
            loginMode === tab.key ? 'bg-white text-primary-600 shadow-sm' : 'text-surface-500 hover:text-surface-700']"
          @click="loginMode = tab.key"
        >{{ tab.label }}</button>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <!-- 账号 -->
        <div>
          <label class="block text-sm font-medium text-surface-700 mb-1">账号</label>
          <input
            v-model="form.account"
            type="text"
            placeholder="手机号 / 邮箱"
            class="w-full px-4 py-2.5 border border-surface-300 rounded-lg text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-500"
            required
          />
        </div>

        <!-- 密码模式 -->
        <div v-if="loginMode === 'password'">
          <label class="block text-sm font-medium text-surface-700 mb-1">密码</label>
          <input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            class="w-full px-4 py-2.5 border border-surface-300 rounded-lg text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-500"
            required
          />
        </div>

        <!-- 验证码模式 -->
        <div v-else>
          <label class="block text-sm font-medium text-surface-700 mb-1">验证码</label>
          <div class="flex gap-3">
            <input
              v-model="form.code"
              type="text"
              placeholder="请输入验证码"
              class="flex-1 px-4 py-2.5 border border-surface-300 rounded-lg text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-500"
              required
            />
            <button
              type="button"
              :disabled="sendingCode || countdown > 0"
              class="px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors disabled:cursor-not-allowed"
              :class="countdown > 0 ? 'bg-surface-100 text-surface-400' : 'bg-primary-600 text-white hover:bg-primary-700'"
              @click="handleSendCode"
            >{{ countdown > 0 ? `${countdown}s` : '发送验证码' }}</button>
          </div>
        </div>

        <!-- 错误提示 -->
        <p v-if="errorMsg" class="text-sm text-rose-500">{{ errorMsg }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-primary-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >{{ loading ? '登录中...' : '登录' }}</button>
      </form>

      <p class="text-center text-sm text-surface-500 mt-6">
        还没有账号？<router-link to="/register" class="text-primary-600 hover:underline">立即注册</router-link>
      </p>
      <p class="text-center mt-3">
        <router-link to="/" class="text-sm text-surface-400 hover:underline">返回首页</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { login, loginByCode, sendCode } from '@/api/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const loginMode = ref('password')
const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const errorMsg = ref('')

const tabs = [
  { key: 'password', label: '密码登录' },
  { key: 'code', label: '验证码登录' },
]

const form = reactive({
  account: '',
  password: '',
  code: '',
})

let countdownTimer = null

const handleSendCode = async () => {
  if (!form.account) {
    errorMsg.value = '请先输入账号'
    return
  }
  sendingCode.value = true
  errorMsg.value = ''
  try {
    await sendCode({ account: form.account, code_type: 'login' })
    countdown.value = 60
    countdownTimer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
    }, 1000)
  } catch (e) {
    errorMsg.value = e.response?.data?.message || '发送验证码失败'
  } finally {
    sendingCode.value = false
  }
}

const handleLogin = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    let res
    if (loginMode.value === 'password') {
      res = await login({ account: form.account, password: form.password })
    } else {
      res = await loginByCode({ account: form.account, code: form.code })
    }
    // res = { code, message, data: { access_token, token_type, expires_in } }
    if (res.code === 0 && res.data) {
      auth.login(res.data.access_token)
      await auth.fetchUser()
      const redirect = route.query.redirect || '/'
      router.push(redirect)
    } else {
      errorMsg.value = res.message || '登录失败'
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.message || '登录失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>
