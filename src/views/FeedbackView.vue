<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <!-- Header with illustration feel -->
      <div class="overflow-hidden rounded-[32px] border border-surface-200 bg-white px-6 py-8 md:px-10 md:py-10" style="box-shadow: 0 1px 3px rgba(15,23,42,0.03), 0 8px 24px rgba(15,23,42,0.04);">
        <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div class="eyebrow mb-3">帮助中心</div>
            <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">帮助与反馈</h1>
            <p class="mt-2 max-w-md text-sm leading-6 text-surface-500">
              产品还在持续打磨中，你的每一条反馈都在让它变得更好。
            </p>
          </div>
          <div class="hidden md:flex md:gap-3">
            <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
              <p class="text-2xl font-bold text-primary-600">24h</p>
              <p class="text-xs text-surface-500">平均响应</p>
            </div>
            <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
              <p class="text-2xl font-bold text-secondary-600">92%</p>
              <p class="text-xs text-surface-500">解决率</p>
            </div>
            <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
              <p class="text-2xl font-bold text-amber-500">v1.2.0</p>
              <p class="text-xs text-surface-500">当前版本</p>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <!-- Left: Feedback form -->
        <section class="surface-panel px-6 py-6 md:px-10 md:py-8">
          <div class="flex items-center gap-3 mb-6">
            <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50">
              <Icon icon="mdi:message-edit-outline" class="text-xl text-primary-600" />
            </div>
            <div>
              <h2 class="text-lg font-bold text-surface-900">提交反馈</h2>
              <p class="text-xs text-surface-500">认真描述，我们更快定位问题</p>
            </div>
          </div>

          <!-- Success toast -->
          <Transition name="toast">
            <div v-if="successMsg" class="mb-6 flex items-center gap-3 rounded-2xl border border-secondary-200 bg-secondary-50 px-5 py-4">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-100">
                <Icon icon="mdi:check-circle" class="text-xl text-secondary-600" />
              </div>
              <div>
                <p class="text-sm font-semibold text-secondary-800">提交成功</p>
                <p class="text-xs text-secondary-600">{{ successMsg }}</p>
              </div>
            </div>
          </Transition>

          <form class="space-y-5" @submit.prevent="handleSubmit">
            <!-- Type selector -->
            <div>
              <label class="mb-3 block text-sm font-semibold text-surface-700">反馈类型</label>
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <button
                  v-for="opt in typeOptions"
                  :key="opt.value"
                  type="button"
                  @click="form.type = opt.value"
                  :class="[
                    'group flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-4 text-sm font-medium transition-all duration-200',
                    form.type === opt.value
                      ? 'border-primary-400 bg-primary-50 text-primary-700 shadow-sm'
                      : 'border-surface-200 bg-surface-50 text-surface-500 hover:border-surface-300 hover:bg-surface-100 hover:text-surface-700'
                  ]"
                >
                  <div class="flex h-10 w-10 items-center justify-center rounded-xl transition-colors" :class="form.type === opt.value ? 'bg-primary-100' : 'bg-surface-200 group-hover:bg-surface-300'">
                    <Icon :icon="opt.icon" class="text-xl" />
                  </div>
                  <span>{{ opt.label }}</span>
                </button>
              </div>
            </div>

            <!-- Title -->
            <div>
              <label class="mb-2 block text-sm font-semibold text-surface-700">
                标题 <span class="text-red-400">*</span>
                <span class="ml-2 text-xs font-normal text-surface-400">{{ form.title.length }}/100</span>
              </label>
              <input v-model="form.title" type="text" class="input-field" placeholder="用一句话概括你的反馈..." maxlength="100" required />
            </div>

            <!-- Content -->
            <div>
              <label class="mb-2 block text-sm font-semibold text-surface-700">
                详细描述 <span class="text-red-400">*</span>
                <span class="ml-2 text-xs font-normal text-surface-400">{{ form.content.length }}/2000</span>
              </label>
              <textarea
                v-model="form.content"
                class="textarea-field"
                rows="5"
                placeholder="请尽量详细地描述：&#10;• 问题发生的具体场景和操作步骤&#10;• 期望的效果和实际看到的效果&#10;• 如果有截图链接，请在正文中附上"
                required
              ></textarea>
            </div>

            <!-- Version + Device -->
            <div class="grid gap-4 rounded-2xl bg-surface-50 p-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-surface-500">APP 版本</label>
                <input v-model="form.app_version" type="text" class="input-field text-sm" placeholder="如 1.2.0" />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-semibold text-surface-500">设备环境</label>
                <input v-model="form.device_info" type="text" class="input-field text-sm" :placeholder="devicePlaceholder" />
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-between pt-2">
              <button type="button" class="text-sm text-surface-400 underline-offset-2 hover:text-surface-600 hover:underline" @click="resetForm">
                清空重填
              </button>
              <button type="submit" class="btn-primary px-8" :disabled="submitting">
                <Icon v-if="submitting" icon="mdi:loading" class="animate-spin text-lg" />
                {{ submitting ? '提交中...' : '提交反馈' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Right: My feedbacks -->
        <aside>
          <div class="surface-panel px-6 py-5">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-100">
                <Icon icon="mdi:history" class="text-lg text-surface-500" />
              </div>
              <div>
                <h2 class="text-base font-bold text-surface-900">我的反馈记录</h2>
                <p class="text-xs text-surface-500">共 {{ feedbacks.length }} 条</p>
              </div>
            </div>
          </div>

          <!-- Filter chips -->
          <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="f in statusFilters"
              :key="f.value"
              @click="statusFilter = f.value"
              :class="[
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
                statusFilter === f.value ? 'bg-surface-900 text-white' : 'bg-surface-100 text-surface-500 hover:bg-surface-200'
              ]"
            >
              {{ f.label }}
            </button>
          </div>

          <div class="mt-4 space-y-2.5">
            <!-- Loading -->
            <div v-if="loading" class="space-y-3 py-6">
              <div v-for="n in 3" :key="'s'+n" class="surface-panel animate-pulse px-5 py-4">
                <div class="flex gap-3">
                  <div class="h-8 w-8 rounded-full bg-surface-200"></div>
                  <div class="flex-1 space-y-2">
                    <div class="h-4 w-3/4 rounded bg-surface-200"></div>
                    <div class="h-3 w-full rounded bg-surface-100"></div>
                    <div class="h-4 w-16 rounded-full bg-surface-100"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Empty -->
            <div v-else-if="!filteredFeedbacks.length" class="py-14 text-center">
              <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-100">
                <Icon icon="mdi:message-text-outline" class="text-3xl text-surface-300" />
              </div>
              <p class="mt-4 text-sm font-medium text-surface-500">{{ statusFilter === 'all' ? '还没有提交过反馈' : '没有该状态的反馈' }}</p>
              <p class="mt-1 text-xs text-surface-400">{{ statusFilter === 'all' ? '你的意见对我们很重要' : '试试切换筛选条件' }}</p>
            </div>

            <!-- Feedback cards -->
            <div
              v-for="fb in filteredFeedbacks"
              :key="fb.id"
              @click="selectedFeedback = fb"
              class="surface-panel cursor-pointer px-5 py-4 transition-all duration-300 hover:shadow-lift hover:-translate-y-0.5"
            >
              <div class="flex items-start gap-3">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="getTypeBg(fb.type)">
                  <Icon :icon="getTypeIcon(fb.type)" class="text-lg" :class="getTypeColor(fb.type)" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-start justify-between gap-2">
                    <p class="text-sm font-semibold text-surface-900 line-clamp-1">{{ fb.title }}</p>
                    <span :class="['shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold', getStatusClass(fb.status)]">
                      {{ statusLabel(fb.status) }}
                    </span>
                  </div>
                  <p class="mt-1 text-xs text-surface-500 line-clamp-2">{{ fb.content }}</p>
                  <div class="mt-2 flex items-center gap-2 text-xs text-surface-400">
                    <Icon :icon="getTypeIcon(fb.type)" class="text-sm" />
                    <span>{{ formatTime(fb.created_at) }}</span>
                    <span v-if="fb.admin_reply" class="inline-flex items-center gap-1 text-secondary-600">
                      <Icon icon="mdi:reply-circle" class="text-sm" />已回复
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <!-- ═══ Feedback Detail Dialog ═══ -->
      <Teleport to="body">
        <Transition name="modal">
          <div v-if="selectedFeedback" class="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto pt-[8vh] pb-10">
            <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" @click="selectedFeedback = null"></div>
            <div class="relative mx-4 w-full max-w-lg rounded-[32px] bg-white p-6 shadow-lift md:p-10">
              <div class="flex items-center justify-between">
                <span :class="['inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', getStatusClass(selectedFeedback.status)]">
                  <Icon :icon="getStatusIcon(selectedFeedback.status)" class="text-sm" />
                  {{ statusLabel(selectedFeedback.status) }}
                </span>
                <button class="rounded-full p-1.5 text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600" @click="selectedFeedback = null">
                  <Icon icon="mdi:close" class="text-2xl" />
                </button>
              </div>

              <div class="mt-4 flex items-center gap-2">
                <div class="flex h-9 w-9 items-center justify-center rounded-xl" :class="getTypeBg(selectedFeedback.type)">
                  <Icon :icon="getTypeIcon(selectedFeedback.type)" class="text-lg" :class="getTypeColor(selectedFeedback.type)" />
                </div>
                <div>
                  <h2 class="text-lg font-bold text-surface-900">{{ selectedFeedback.title }}</h2>
                  <p class="text-xs text-surface-400">{{ typeLabel(selectedFeedback.type) }} · {{ formatTime(selectedFeedback.created_at) }}</p>
                </div>
              </div>

              <div class="mt-5 text-sm leading-7 text-surface-700 whitespace-pre-wrap">{{ selectedFeedback.content }}</div>

              <!-- Admin reply -->
              <div v-if="selectedFeedback.admin_reply" class="mt-6 rounded-2xl bg-gradient-to-br from-primary-50 to-blue-50 p-5 border border-primary-100">
                <div class="flex items-center gap-2 mb-2">
                  <Icon icon="mdi:shield-check-outline" class="text-lg text-primary-600" />
                  <p class="text-sm font-semibold text-primary-700">官方回复</p>
                  <span v-if="selectedFeedback.replied_at" class="ml-auto text-xs text-surface-400">{{ formatTime(selectedFeedback.replied_at) }}</span>
                </div>
                <p class="text-sm leading-6 text-surface-700">{{ selectedFeedback.admin_reply }}</p>
              </div>

              <!-- Pending notice -->
              <div v-else class="mt-6 rounded-2xl bg-surface-50 p-5 text-center">
                <Icon icon="mdi:clock-outline" class="text-2xl text-surface-300" />
                <p class="mt-2 text-sm text-surface-500">正在处理中，请耐心等待回复</p>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { createFeedback, getMyFeedbacks } from '@/api/feedback'

// ─── State ───
const submitting = ref(false)
const successMsg = ref('')
const loading = ref(false)
const feedbacks = ref([])
const selectedFeedback = ref(null)
const statusFilter = ref('all')

const form = ref({ type: 'bug', title: '', content: '', app_version: '', device_info: '' })

const devicePlaceholder = (() => {
  try { return navigator.userAgent.slice(0, 60) + '...' }
  catch { return '如 Chrome/120.0 Windows/10' }
})()

const typeOptions = [
  { value: 'bug', label: 'Bug 报告', icon: 'mdi:bug-outline' },
  { value: 'feature', label: '功能建议', icon: 'mdi:lightbulb-outline' },
  { value: 'experience', label: '体验反馈', icon: 'mdi:account-heart-outline' },
  { value: 'other', label: '其他', icon: 'mdi:dots-horizontal' },
]

const statusFilters = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'resolved', label: '已解决' },
]

const filteredFeedbacks = computed(() => {
  if (statusFilter.value === 'all') return feedbacks.value
  if (statusFilter.value === 'resolved') return feedbacks.value.filter(f => f.status === 'resolved' || f.status === 'declined')
  return feedbacks.value.filter(f => f.status === statusFilter.value)
})

// ─── Helpers ───
function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const diff = now - d
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)} 天前`
  return d.toLocaleDateString('zh-CN')
}

const iconMap = {
  bug: 'mdi:bug-outline', feature: 'mdi:lightbulb-outline',
  experience: 'mdi:account-heart-outline', other: 'mdi:dots-horizontal',
}
function getTypeIcon(type) { return iconMap[type] || 'mdi:help-circle-outline' }

const typeColorMap = { bug: 'text-red-500', feature: 'text-blue-500', experience: 'text-green-500', other: 'text-surface-500' }
function getTypeColor(type) { return typeColorMap[type] || 'text-surface-500' }

const typeBgMap = { bug: 'bg-red-50', feature: 'bg-blue-50', experience: 'bg-green-50', other: 'bg-surface-100' }
function getTypeBg(type) { return typeBgMap[type] || 'bg-surface-100' }

function typeLabel(type) {
  return { bug: 'Bug 报告', feature: '功能建议', experience: '体验反馈', other: '其他' }[type] || type
}

function statusLabel(s) {
  return { pending: '待处理', reviewing: '审核中', resolved: '已解决', declined: '已拒绝', duplicate: '重复' }[s] || s
}

function getStatusClass(s) {
  const m = { pending: 'bg-amber-100 text-amber-700', reviewing: 'bg-blue-100 text-blue-700', resolved: 'bg-secondary-100 text-secondary-700', declined: 'bg-surface-200 text-surface-500', duplicate: 'bg-surface-200 text-surface-500' }
  return m[s] || 'bg-surface-100 text-surface-500'
}

function getStatusIcon(s) {
  const m = { pending: 'mdi:clock-outline', reviewing: 'mdi:eye-outline', resolved: 'mdi:check-circle-outline', declined: 'mdi:close-circle-outline', duplicate: 'mdi:content-copy' }
  return m[s] || 'mdi:help-circle-outline'
}

function resetForm() {
  form.value = { type: 'bug', title: '', content: '', app_version: '', device_info: '' }
  successMsg.value = ''
}

// ─── API ───
async function handleSubmit() {
  submitting.value = true
  successMsg.value = ''
  try {
    await createFeedback({ ...form.value })
    successMsg.value = '我们已收到你的反馈，通常会在 24 小时内处理。'
    resetForm()
    loadFeedbacks()
    setTimeout(() => { successMsg.value = '' }, 6000)
  } catch { /* silent */ }
  finally { submitting.value = false }
}

async function loadFeedbacks() {
  loading.value = true
  try {
    const res = await getMyFeedbacks({ page: 1, size: 100 })
    feedbacks.value = res.data?.items || []
  } catch { feedbacks.value = [] }
  finally { loading.value = false }
}

onMounted(() => loadFeedbacks())
</script>

<style scoped>
.modal-enter-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.modal-leave-active { transition: all 0.2s ease-in; }
.modal-enter-from { opacity: 0; }
.modal-enter-from > div:last-child { transform: scale(0.95) translateY(16px); }
.modal-leave-to { opacity: 0; }
.modal-leave-to > div:last-child { transform: scale(0.95) translateY(8px); }

.toast-enter-active { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.toast-leave-active { transition: all 0.3s ease-in; }
.toast-enter-from { opacity: 0; transform: translateY(-12px); }
.toast-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
