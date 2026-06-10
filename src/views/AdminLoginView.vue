<template>
  <div class="login-page">
    <!-- 动态背景层 -->
    <div class="bg-layer">
      <div class="orb orb-a"></div>
      <div class="orb orb-b"></div>
      <div class="orb orb-c"></div>
      <div class="orb orb-d"></div>
      <div class="grid"></div>
    </div>

    <!-- 内容 -->
    <div class="center">
      <!-- Logo -->
      <div class="brand">
        <div class="logo">
          <Icon icon="mdi:shield-account" />
        </div>
        <span>管理后台</span>
      </div>

      <!-- 卡片 -->
      <div class="card">
        <h1>欢迎回来</h1>
        <p>登录以继续管理系统</p>

        <form @submit.prevent="handleSubmit">
          <!-- 账号 -->
          <div class="field" :class="{ focused: f === 'u' }">
            <label>账号</label>
            <span class="wrap">
              <Icon icon="mdi:account-outline" class="ico" />
              <input v-model="form.username" type="text" placeholder="管理员用户名" required autocomplete="username"
                @focus="f = 'u'" @blur="f = null" />
            </span>
          </div>

          <!-- 密码 -->
          <div class="field" :class="{ focused: f === 'p' }">
            <label>密码</label>
            <span class="wrap">
              <Icon icon="mdi:lock-outline" class="ico" />
              <input v-model="form.password" :type="show ? 'text' : 'password'" placeholder="管理员密码" required
                autocomplete="current-password" @focus="f = 'p'" @blur="f = null" />
              <button type="button" class="eye" @click="show = !show" tabindex="-1">
                <Icon :icon="show ? 'mdi:eye-off-outline' : 'mdi:eye-outline'" />
              </button>
            </span>
          </div>

          <!-- 错误 -->
          <Transition name="err">
            <div v-if="error" class="err">
              <Icon icon="mdi:alert-circle" />
              {{ error }}
            </div>
          </Transition>

          <!-- 按钮 -->
          <button type="submit" class="btn" :disabled="loading">
            <span v-if="loading" class="spinner"></span>
            <Icon v-else icon="mdi:arrow-right" />
            {{ loading ? '验证中...' : '登录' }}
          </button>
        </form>
      </div>

      <p class="foot">
        需要权限？请联系系统管理员获取账号。
      </p>
      <p class="foot" style="margin-top: 12px;">
        <router-link to="/login" class="text-sm font-medium text-surface-400 transition-colors hover:text-primary-600">← 返回普通登录</router-link>
        <span style="margin: 0 8px; color: #e2e8f0;">|</span>
        <router-link to="/" class="text-sm font-medium text-surface-400 transition-colors hover:text-primary-600">返回首页</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { adminLogin } from '@/api/admin'
import { Icon } from '@iconify/vue'

const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const error = ref('')
const show = ref(false)
const f = ref(null)

const form = reactive({ username: '', password: '' })

async function handleSubmit() {
  loading.value = true
  error.value = ''
  try {
    const res = await adminLogin({ username: form.username, password: form.password })
    if (res.code === 0 && res.data) {
      auth.setAdminToken(res.data.access_token)
      router.push('/admin')
    } else {
      error.value = res.message || '登录失败'
    }
  } catch (err) {
    error.value = err?.response?.data?.message || '登录失败，请检查账号密码'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ═══════════ 页面 ═══════════ */
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f5f9;
  overflow: hidden;
}

/* ═══════════ 动态背景 ═══════════ */
.bg-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  will-change: transform;
}

.orb-a {
  width: 600px;
  height: 600px;
  background: #d4e0ff;
  opacity: 0.55;
  top: -20%;
  right: -10%;
  animation: drift-a 14s ease-in-out infinite;
}

.orb-b {
  width: 500px;
  height: 500px;
  background: #d0f0e6;
  opacity: 0.45;
  bottom: -22%;
  left: -12%;
  animation: drift-b 18s ease-in-out infinite;
}

.orb-c {
  width: 350px;
  height: 350px;
  background: #e8ecf6;
  opacity: 0.4;
  top: 40%;
  left: 55%;
  animation: drift-c 12s ease-in-out infinite;
}

.orb-d {
  width: 250px;
  height: 250px;
  background: #fef0d0;
  opacity: 0.35;
  top: 15%;
  left: 20%;
  animation: drift-d 16s ease-in-out infinite;
}

@keyframes drift-a {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(-60px, 40px) scale(1.08); }
  50% { transform: translate(20px, -30px) scale(0.94); }
  75% { transform: translate(50px, 20px) scale(1.04); }
}

@keyframes drift-b {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(50px, -30px) scale(1.06); }
  50% { transform: translate(-30px, 20px) scale(0.92); }
  75% { transform: translate(-40px, -20px) scale(1.05); }
}

@keyframes drift-c {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(-20px, -40px) scale(1.1); }
  66% { transform: translate(30px, 15px) scale(0.93); }
}

@keyframes drift-d {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(40px, -20px) scale(1.12); }
}

.grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(49, 95, 214, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(49, 95, 214, 0.03) 1px, transparent 1px);
  background-size: 64px 64px;
}

/* ═══════════ 内容 ═══════════ */
.center {
  position: relative;
  z-index: 1;
  width: 400px;
  max-width: calc(100vw - 40px);
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* ═══════════ 品牌 ═══════════ */
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 36px;
  animation: enter 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.logo {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: linear-gradient(135deg, #3867e8, #2348c8);
  color: #fff;
  font-size: 24px;
  box-shadow: 0 4px 16px rgba(49, 95, 214, 0.35);
}

.brand span {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
}

/* ═══════════ 卡片 ═══════════ */
.card {
  width: 100%;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-radius: 28px;
  padding: 44px 36px 40px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 8px 28px rgba(15, 23, 42, 0.07),
    0 32px 64px rgba(15, 23, 42, 0.07);
  animation: enter 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
}

.card h1 {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.03em;
  margin: 0 0 6px;
}

.card p {
  font-size: 14px;
  color: #94a3b8;
  margin: 0 0 36px;
}

/* ═══════════ 表单 ═══════════ */
form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.ico {
  position: absolute;
  left: 15px;
  font-size: 19px;
  color: #c5ced9;
  pointer-events: none;
  transition: color 0.25s;
  z-index: 1;
}

.field.focused .ico {
  color: #5e90f2;
}

.wrap input {
  width: 100%;
  height: 50px;
  padding: 0 15px 0 44px;
  font-size: 14px;
  color: #0f172a;
  background: #f8fafc;
  border: 1.5px solid #e8ecf2;
  border-radius: 16px;
  outline: none;
  transition: border-color 0.25s, box-shadow 0.25s, background 0.25s;
}

.wrap input::placeholder {
  color: #c5ced9;
}

.wrap input:focus {
  background: #fff;
  border-color: #93b7ff;
  box-shadow: 0 0 0 4px rgba(49, 95, 214, 0.07), 0 0 0 1px rgba(49, 95, 214, 0.06);
}

.eye {
  position: absolute;
  right: 8px;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #c5ced9;
  cursor: pointer;
  border-radius: 10px;
  font-size: 19px;
  transition: color 0.15s, background 0.15s;
}

.eye:hover {
  color: #64748b;
  background: rgba(0, 0, 0, 0.03);
}

/* ═══════════ 错误 ═══════════ */
.err {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 13px;
  color: #dc2626;
  background: #fef2f2;
  border-radius: 14px;
  border: 1px solid #fecaca;
  line-height: 1.4;
}

.err-enter-active { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.err-leave-active { transition: all 0.2s ease-in; }
.err-enter-from { opacity: 0; transform: translateY(-10px); max-height: 0; margin-bottom: -22px; }
.err-leave-to   { opacity: 0; transform: translateY(-4px); }

/* ═══════════ 按钮 ═══════════ */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 50px;
  margin-top: 6px;
  border: none;
  border-radius: 16px;
  background: linear-gradient(135deg, #3867e8, #1e40d0);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  letter-spacing: 0.01em;
  box-shadow:
    0 2px 4px rgba(49, 95, 214, 0.26),
    0 6px 16px rgba(49, 95, 214, 0.16);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  overflow: hidden;
}

.btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg,
      transparent 0%,
      rgba(255, 255, 255, 0.12) 50%,
      transparent 100%);
  transform: translateX(-100%);
  transition: transform 0.55s ease;
}

.btn:hover::after {
  transform: translateX(100%);
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 4px 8px rgba(49, 95, 214, 0.3),
    0 12px 28px rgba(49, 95, 214, 0.22);
}

.btn:active {
  transform: scale(0.975);
  transition: transform 0.1s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn:disabled:hover {
  transform: none;
  box-shadow: 0 2px 4px rgba(49, 95, 214, 0.26), 0 6px 16px rgba(49, 95, 214, 0.16);
}

.btn:disabled::after {
  display: none;
}

/* ═══════════ 旋转器 ═══════════ */
.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* ═══════════ 底部 ═══════════ */
.foot {
  margin-top: 28px;
  font-size: 12px;
  color: #c5ced9;
  animation: enter 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
}

/* ═══════════ 关键帧 ═══════════ */
@keyframes enter {
  from { opacity: 0; transform: translateY(24px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
