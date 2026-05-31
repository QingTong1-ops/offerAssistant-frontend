<template>
  <div class="min-h-screen bg-surface-50 flex items-center justify-center">
    <div class="bg-white rounded-2xl border border-surface-200 shadow-sm p-10 w-[420px]">
      <div class="text-center mb-8">
        <iconify-icon class="text-5xl text-primary-600 mb-4" icon="mdi:account-plus"></iconify-icon>
        <h2 class="text-xl font-bold">注册</h2>
        <p class="text-sm text-surface-400 mt-1">创建账号，开启求职之旅</p>
      </div>

      <!-- 注册方式 -->
      <div class="flex bg-surface-100 rounded-lg p-1 mb-6">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="['flex-1 py-2 text-sm font-medium rounded-md transition-colors',
            registerType === tab.key ? 'bg-white text-primary-600 shadow-sm' : 'text-surface-500 hover:text-surface-700']"
          @click="registerType = tab.key"
        >{{ tab.label }}</button>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <!-- 账号 -->
        <div>
          <label class="block text-sm font-medium text-surface-700 mb-1">账号</label>
          <input
            v-model="form.account"
            type="text"
            :placeholder="registerType === 'phone' ? '请输入手机号' : '请输入邮箱'"
            class="w-full px-4 py-2.5 border border-surface-300 rounded-lg text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-500"
            required
          />
        </div>

        <!-- 密码 -->
        <div>
          <label class="block text-sm font-medium text-surface-700 mb-1">密码</label>
          <input
            v-model="form.password"
            type="password"
            placeholder="请输入密码（至少6位）"
            class="w-full px-4 py-2.5 border border-surface-300 rounded-lg text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-500"
            required
          />
        </div>

        <!-- 确认密码 -->
        <div>
          <label class="block text-sm font-medium text-surface-700 mb-1">确认密码</label>
          <input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            class="w-full px-4 py-2.5 border border-surface-300 rounded-lg text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-500"
            required
          />
          <p v-if="passwordMismatch" class="text-xs text-rose-500 mt-1">两次输入的密码不一致</p>
        </div>

        <!-- 验证码 -->
        <div>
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
          :disabled="loading || passwordMismatch"
          class="w-full bg-primary-600 text-white py-2.5 rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >{{ loading ? '注册中...' : '注册' }}</button>
      </form>

      <p class="text-center text-sm text-surface-500 mt-6">
        已有账号？<router-link to="/login" class="text-primary-600 hover:underline">去登录</router-link>
      </p>
      <p class="text-center mt-3">
        <router-link to="/" class="text-sm text-surface-400 hover:underline">返回首页</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { register, sendCode } from '@/api/auth'

const router = useRouter()
const auth = useAuthStore()

const registerType = ref('phone')
const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const errorMsg = ref('')

const tabs = [
  { key: 'phone', label: '手机号注册' },
  { key: 'email', label: '邮箱注册' },
]

const form = reactive({
  account: '',
  password: '',
  confirmPassword: '',
  code: '',
})

const passwordMismatch = computed(() => {
  return form.confirmPassword && form.password !== form.confirmPassword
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
    await sendCode({ account: form.account, code_type: 'register' })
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

const handleRegister = async () => {
  if (passwordMismatch.value) return
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await register({
      register_type: registerType.value,
      account: form.account,
      password: form.password,
      code: form.code,
    })
    if (res.code === 0 && res.data) {
      auth.login(res.data.access_token)
      await auth.fetchUser()
      router.push('/')
    } else {
      errorMsg.value = res.message || '注册失败'
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.message || '注册失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>
