<template>
  <div class="app-shell">
    <div class="page-shell flex min-h-screen items-center py-10">
      <div class="grid w-full gap-10 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-center">
        <section class="max-w-2xl">
          <span class="eyebrow">欢迎回来</span>
          <h1 class="mt-5 text-4xl font-bold leading-tight text-surface-900 md:text-5xl">继续你的求职准备，而不是重新进入混乱。</h1>
          <p class="mt-5 text-base leading-8 text-surface-600">
            登录后你可以继续查看诊断结果、AI 面试记录和学习路径。这里延续产品的同一套视觉语言，不再是一个孤立的小白框。
          </p>

          <div class="mt-10 grid gap-5 sm:grid-cols-2">
            <div class="surface-subtle px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">继续诊断</p>
              <p class="mt-2 text-sm leading-6 text-surface-500">延续上一次的岗位对照和能力画像。</p>
            </div>
            <div class="surface-subtle px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">查看复盘</p>
              <p class="mt-2 text-sm leading-6 text-surface-500">回看模拟面试表现和改进建议。</p>
            </div>
          </div>
        </section>

        <section class="surface-panel px-6 py-7 md:px-8 md:py-8">
          <div>
            <p class="text-2xl font-bold text-surface-900">登录</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">进入 Offer 指南针，继续你的求职工作台。</p>
          </div>

          <div class="mt-6 flex rounded-2xl bg-surface-100 p-1">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              class="flex-1 rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors"
              :class="loginMode === tab.key ? 'bg-white text-primary-700 shadow-soft' : 'text-surface-500 hover:text-surface-800'"
              @click="loginMode = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>

          <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">账号</label>
              <input
                v-model="form.account"
                type="text"
                placeholder="手机号或邮箱"
                class="input-field"
                required
              />
            </div>

            <div v-if="loginMode === 'password'">
              <label class="mb-2 block text-sm font-medium text-surface-700">密码</label>
              <input
                v-model="form.password"
                type="password"
                placeholder="请输入密码"
                class="input-field"
                required
              />
            </div>

            <div v-else>
              <label class="mb-2 block text-sm font-medium text-surface-700">验证码</label>
              <div class="flex gap-3">
                <input
                  v-model="form.code"
                  type="text"
                  placeholder="请输入验证码"
                  class="input-field flex-1"
                  required
                />
                <button
                  type="button"
                  :disabled="sendingCode || countdown > 0"
                  class="btn-tonal shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                  @click="handleSendCode"
                >
                  {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
                </button>
              </div>
            </div>

            <p v-if="errorMsg" class="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{{ errorMsg }}</p>

            <button
              type="submit"
              :disabled="loading"
              class="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ loading ? '登录中...' : '登录' }}
            </button>
          </form>

          <div class="section-divider mt-6 pt-6 text-sm text-surface-500">
            还没有账号？
            <router-link to="/register" class="font-semibold text-primary-700">立即注册</router-link>
          </div>
          <router-link to="/" class="mt-4 inline-flex text-sm text-surface-500 hover:text-primary-700">返回首页</router-link>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
      countdown.value -= 1
      if (countdown.value <= 0) {
        clearInterval(countdownTimer)
        countdownTimer = null
      }
    }, 1000)
  } catch (error) {
    errorMsg.value = error.response?.data?.message || '发送验证码失败'
  } finally {
    sendingCode.value = false
  }
}

const handleLogin = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const response = loginMode.value === 'password'
      ? await login({ account: form.account, password: form.password })
      : await loginByCode({ account: form.account, code: form.code })

    if (response.code === 0 && response.data) {
      auth.login(response.data.access_token)
      await auth.fetchUser()
      router.push(route.query.redirect || '/')
      return
    }

    errorMsg.value = response.message || '登录失败'
  } catch (error) {
    errorMsg.value = error.response?.data?.message || '登录失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>
