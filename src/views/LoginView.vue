<template>
  <div class="app-shell relative overflow-hidden">
    <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(ellipse at 70% 30%, rgba(49, 95, 214, 0.04) 0%, transparent 50%), radial-gradient(ellipse at 20% 80%, rgba(23, 128, 107, 0.03) 0%, transparent 40%);"></div>

    <div class="page-shell relative flex min-h-screen items-center py-10">
      <div class="grid w-full gap-12 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-center">
        <section class="max-w-2xl animate-fade-up opacity-0">
          <span class="eyebrow">欢迎回来</span>
          <h1 class="mt-6 text-4xl font-bold leading-tight text-surface-900 md:text-5xl" style="letter-spacing: -0.03em;">继续你的求职准备，而不是重新进入混乱。</h1>
          <p class="mt-5 text-base leading-8 text-surface-600 text-pretty">
            登录后你可以继续查看诊断结果、AI 面试记录和学习路径。这里延续产品的同一套视觉语言，不再是一个孤立的小白框。
          </p>

          <div class="mt-10 grid gap-5 sm:grid-cols-2">
            <div class="surface-subtle px-5 py-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
              <p class="text-sm font-semibold text-surface-900">继续诊断</p>
              <p class="mt-2 text-sm leading-6 text-surface-500">延续上一次的岗位对照和能力画像。</p>
            </div>
            <div class="surface-subtle px-5 py-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft">
              <p class="text-sm font-semibold text-surface-900">查看复盘</p>
              <p class="mt-2 text-sm leading-6 text-surface-500">回看模拟面试表现和改进建议。</p>
            </div>
          </div>
        </section>

        <section class="surface-panel px-6 py-7 md:px-8 md:py-8 animate-scale-in opacity-0 stagger-2">
          <div>
            <p class="text-2xl font-bold text-surface-900" style="letter-spacing: -0.02em;">登录</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">进入 Offer 指南针，继续你的求职工作台。</p>
          </div>

          <div class="mt-6 flex rounded-2xl p-1" style="background: linear-gradient(145deg, #F3F5FA, #EEF1F6);">
            <button
              v-for="role in roles"
              :key="role.key"
              class="flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300"
              :class="userRole === role.key ? 'bg-white text-primary-700' : 'text-surface-500 hover:text-surface-800'"
              :style="userRole === role.key ? 'box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 12px rgba(15, 23, 42, 0.04);' : ''"
              @click="switchRole(role.key)"
            >
              {{ role.label }}
            </button>
          </div>

          <template v-if="userRole === 'user'">
            <div class="mt-6 flex rounded-2xl p-1" style="background: linear-gradient(145deg, #F3F5FA, #EEF1F6);">
              <button
                v-for="tab in tabs"
                :key="tab.key"
                class="flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300"
                :class="loginMode === tab.key ? 'bg-white text-primary-700' : 'text-surface-500 hover:text-surface-800'"
                :style="loginMode === tab.key ? 'box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 12px rgba(15, 23, 42, 0.04);' : ''"
                @click="loginMode = tab.key"
              >
                {{ tab.label }}
              </button>
            </div>
          </template>

          <form class="mt-6 space-y-4" @submit.prevent="handleSubmit">
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">{{ userRole === 'admin' ? '管理员用户名' : '账号' }}</label>
              <input
                v-model="form.account"
                type="text"
                :placeholder="userRole === 'admin' ? '请输入管理员用户名' : '手机号或邮箱'"
                class="input-field"
                required
              />
            </div>

            <div v-if="userRole === 'admin'">
              <label class="mb-2 block text-sm font-medium text-surface-700">密码</label>
              <input
                v-model="form.password"
                type="password"
                placeholder="请输入管理员密码"
                class="input-field"
                required
              />
            </div>

            <template v-else>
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
            </template>

            <p v-if="errorMsg" class="rounded-2xl px-4 py-3 text-sm text-rose-600" style="background: linear-gradient(135deg, rgba(194, 65, 93, 0.06), rgba(194, 65, 93, 0.03)); border: 1px solid rgba(194, 65, 93, 0.1);">{{ errorMsg }}</p>

            <button
              type="submit"
              :disabled="loading"
              class="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ loading ? '登录中...' : '登录' }}
            </button>
          </form>

          <div v-if="userRole !== 'admin'" class="mt-6 pt-6 text-sm text-surface-500" style="border-top: 1px solid rgba(221, 227, 236, 0.5);">
            还没有账号？
            <router-link to="/register" class="font-semibold text-primary-700 transition-colors hover:text-primary-600">立即注册</router-link>
          </div>
          <router-link to="/" class="mt-4 inline-flex text-sm text-surface-500 transition-colors hover:text-primary-700">返回首页</router-link>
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
import { adminLogin } from '@/api/admin'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const loginMode = ref('password')
const userRole = ref('user')
const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const errorMsg = ref('')

const tabs = [
  { key: 'password', label: '密码登录' },
  { key: 'code', label: '验证码登录' },
]

const roles = [
  { key: 'user', label: '普通用户' },
  { key: 'admin', label: '管理员' },
]

const form = reactive({
  account: '',
  password: '',
  code: '',
})

let countdownTimer = null

const switchRole = (role) => {
  userRole.value = role
  errorMsg.value = ''
  form.password = ''
  form.code = ''
  if (role === 'admin') {
    loginMode.value = 'password'
  }
}

const handleAdminLogin = async () => {
  const res = await adminLogin({ username: form.account, password: form.password })
  if (res.code === 0 && res.data) {
    auth.setAdminToken(res.data.access_token)
    router.push('/admin')
    return true
  }
  errorMsg.value = res.message || '管理员登录失败'
  return false
}

const handleSubmit = async () => {
  loading.value = true
  try {
    if (userRole.value === 'admin') {
      await handleAdminLogin()
    } else {
      await handleLogin()
    }
  } finally {
    loading.value = false
  }
}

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
  }
}
</script>
