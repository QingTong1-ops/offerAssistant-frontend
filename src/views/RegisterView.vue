<template>
  <div class="app-shell">
    <div class="page-shell flex min-h-screen items-center py-10">
      <div class="grid w-full gap-10 lg:grid-cols-[minmax(0,1fr)_480px] lg:items-center">
        <section class="max-w-2xl">
          <span class="eyebrow">创建账号</span>
          <h1 class="mt-5 text-4xl font-bold leading-tight text-surface-900 md:text-5xl">把求职准备装进一个更清晰的工作台里。</h1>
          <p class="mt-5 text-base leading-8 text-surface-600">
            使用邮箱注册，验证后即可开始使用。你也可以填写手机号方便后续登录。
          </p>

          <div class="mt-10 space-y-4">
            <div v-for="item in benefits" :key="item.title" class="flex items-start gap-4 rounded-[22px] border border-surface-200 bg-white/70 px-5 py-4">
              <div class="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
                <Icon :icon="item.icon" class="text-xl" />
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="surface-panel px-6 py-7 md:px-8 md:py-8">
          <div>
            <p class="text-2xl font-bold text-surface-900">注册</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">使用邮箱创建账号，验证后即可开始使用。</p>
          </div>

          <form class="mt-6 space-y-4" @submit.prevent="handleRegister">
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">邮箱 *</label>
              <input
                v-model="form.account"
                type="email"
                placeholder="请输入邮箱地址"
                class="input-field"
                required
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">手机号（选填）</label>
              <input
                v-model="form.phone"
                type="tel"
                placeholder="选填，绑定后可用手机号登录"
                class="input-field"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">密码</label>
              <input
                v-model="form.password"
                type="password"
                placeholder="至少 6 位"
                class="input-field"
                required
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">确认密码</label>
              <input
                v-model="form.confirmPassword"
                type="password"
                placeholder="再次输入密码"
                class="input-field"
                required
              />
              <p v-if="passwordMismatch" class="mt-2 text-sm text-rose-600">两次输入的密码不一致</p>
            </div>

            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">邮箱验证码</label>
              <div class="flex gap-3">
                <input
                  v-model="form.code"
                  type="text"
                  placeholder="请输入邮箱验证码"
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
              :disabled="loading || passwordMismatch"
              class="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ loading ? '注册中...' : '注册并开始使用' }}
            </button>
          </form>

          <div class="section-divider mt-6 pt-6 text-sm text-surface-500">
            已有账号？
            <router-link to="/login" class="font-semibold text-primary-700">去登录</router-link>
          </div>
          <router-link to="/" class="mt-4 inline-flex text-sm text-surface-500 hover:text-primary-700">返回首页</router-link>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { register, sendCode } from '@/api/auth'

const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const sendingCode = ref(false)
const countdown = ref(0)
const errorMsg = ref('')

const benefits = [
  { icon: 'mdi:chart-box-outline', title: '保存诊断结果', desc: '把你的岗位对照和能力差距留在工作台里，后续可以持续迭代。' },
  { icon: 'mdi:robot-outline', title: '保留面试记录', desc: '查看每次 AI 模拟面试的报告和关键词命中情况。' },
  { icon: 'mdi:map-marker-path', title: '形成学习路径', desc: '围绕目标岗位生成更有顺序的冲刺计划。' },
]

const form = reactive({
  account: '',
  phone: '',
  password: '',
  confirmPassword: '',
  code: '',
})

const passwordMismatch = computed(() => form.confirmPassword && form.password !== form.confirmPassword)

let countdownTimer = null

const handleSendCode = async () => {
  if (!form.account) {
    errorMsg.value = '请先输入邮箱'
    return
  }
  sendingCode.value = true
  errorMsg.value = ''
  try {
    await sendCode({ account: form.account, code_type: 'register' })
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

const handleRegister = async () => {
  if (passwordMismatch.value) return
  loading.value = true
  errorMsg.value = ''
  try {
    const payload = {
      account: form.account,
      password: form.password,
      code: form.code,
    }
    if (form.phone) payload.phone = form.phone

    const response = await register(payload)

    if (response.code === 0 && response.data) {
      auth.login(response.data.access_token)
      await auth.fetchUser()
      router.push('/')
      return
    }

    errorMsg.value = response.message || '注册失败'
  } catch (error) {
    errorMsg.value = error.response?.data?.message || '注册失败，请检查网络连接'
  } finally {
    loading.value = false
  }
}
</script>
