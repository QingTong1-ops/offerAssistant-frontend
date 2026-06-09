<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">错题本</h1>
            <p class="mt-2 text-sm leading-6 text-surface-500">回顾答错的题目，重新作答直到掌握为止。</p>
          </div>
          <router-link to="/questions" class="btn-secondary text-sm">
            <iconify-icon icon="mdi:arrow-left"></iconify-icon>
            返回题库
          </router-link>
        </div>
      </div>

      <!-- 统计概览 -->
      <section class="metric-strip mt-8 animate-fade-up opacity-0 stagger-2">
        <div class="metric-item">
          <p class="metric-label">错题总数</p>
          <p class="metric-value">{{ wrongList.length }}</p>
          <p class="mt-2 text-sm text-surface-500">当前待掌握和已掌握的错题总量。</p>
        </div>
        <div class="metric-item">
          <p class="metric-label">已掌握</p>
          <p class="metric-value">{{ masteredCount }}</p>
          <p class="mt-2 text-sm text-surface-500">已经通过重做验证的错题。</p>
        </div>
        <div class="metric-item">
          <p class="metric-label">待攻克</p>
          <p class="metric-value">{{ pendingCount }}</p>
          <p class="mt-2 text-sm text-surface-500">还没能答对的题目，建议优先处理。</p>
        </div>
      </section>

      <!-- 错题列表 -->
      <section class="mt-10 animate-fade-up opacity-0 stagger-3">
        <div v-if="loading" class="py-16 text-center">
          <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
          <p class="mt-3 text-sm text-surface-500">加载错题中...</p>
        </div>

        <div v-else-if="!wrongList.length" class="rounded-[32px] border border-surface-200 bg-white px-6 py-20 text-center" style="box-shadow: 0 1px 3px rgba(15,23,42,0.02), 0 8px 24px rgba(15,23,42,0.04);">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary-50 text-secondary-600">
            <iconify-icon icon="mdi:check-circle-outline" class="text-4xl"></iconify-icon>
          </div>
          <h2 class="mt-5 text-xl font-bold text-surface-900">暂无错题</h2>
          <p class="mt-2 text-sm leading-6 text-surface-500">继续保持，你的答题表现不错。</p>
          <router-link to="/questions" class="btn-primary mt-5 inline-flex">去刷题</router-link>
        </div>

        <div v-else class="space-y-4">
          <article
            v-for="item in sortedList"
            :key="item.id"
            class="rounded-[24px] border border-surface-200 bg-white px-6 py-5 transition-colors"
            :class="item.is_mastered ? 'border-secondary-200 opacity-75' : 'hover:border-primary-200'"
          >
            <div class="flex flex-col gap-4" :class="item.question_type === 'choice' ? '' : 'lg:flex-row lg:items-start lg:justify-between'">
              <div class="flex-1 min-w-0">
                <!-- 题目信息 -->
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-base font-semibold text-surface-900">{{ item.title || '题目 #' + item.question_id }}</h3>
                  <span v-if="item.is_mastered" class="rounded-full bg-secondary-50 px-2.5 py-0.5 text-xs font-medium text-secondary-700">已掌握</span>
                  <span v-else class="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-600">待攻克</span>
                </div>
                <div class="mt-2 flex flex-wrap items-center gap-1.5">
                  <span v-if="item.difficulty" :class="['rounded-full px-2 py-0.5 text-xs font-medium', diffClass(item.difficulty)]">{{ diffLabel(item.difficulty) }}</span>
                  <span v-if="item.category" class="info-tag">{{ item.category }}</span>
                  <span v-if="item.direction" class="info-tag">{{ item.direction }}</span>
                  <span class="info-tag">尝试 {{ item.total_attempts || 1 }} 次</span>
                  <span v-if="item.question_type === 'choice'" class="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-600">选择题</span>
                  <span v-else class="rounded-full bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-600">简答题</span>
                </div>

                <!-- 正确答案参考 -->
                <div v-if="item.answer && !item.showRetry" class="mt-3 rounded-[16px] bg-surface-50 px-4 py-3">
                  <p class="text-xs font-medium text-surface-500">参考答案</p>
                  <p class="mt-1 text-sm leading-6 text-surface-700">{{ item.answer }}</p>
                </div>

                <!-- 选择题：选项列表 -->
                <div v-if="item.question_type === 'choice' && parsedItemOptions(item).length && item.showRetry" class="mt-4">
                  <p class="mb-2 text-xs font-medium text-surface-500">请选择：</p>
                  <div class="flex flex-col gap-2">
                    <label
                      v-for="(opt, oi) in parsedItemOptions(item)"
                      :key="oi"
                      class="flex cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-2.5 transition-colors"
                      :class="item.selectedOption === opt.key
                        ? 'border-primary-300 bg-primary-50/60'
                        : item.retryResult
                          ? (item.isItemCorrectOpt(opt.key, item) ? 'border-secondary-300 bg-secondary-50/60' : 'border-surface-200 bg-white')
                          : 'border-surface-200 bg-white hover:border-surface-300'"
                      @click="!item.retryResult && selectItemOption(item, opt.key)"
                    >
                      <span class="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                        :class="item.selectedOption === opt.key
                          ? 'bg-primary-600 text-white'
                          : item.retryResult
                            ? (item.isItemCorrectOpt(opt.key, item) ? 'bg-secondary-600 text-white' : 'bg-surface-200 text-surface-500')
                            : 'bg-surface-100 text-surface-500'"
                      >
                        {{ opt.key }}
                      </span>
                      <span class="text-sm text-surface-700">{{ opt.text }}</span>
                    </label>
                  </div>
                </div>

                <!-- 简答题：重做区 -->
                <div v-if="item.question_type !== 'choice' && item.showRetry" class="mt-4">
                  <textarea
                    v-model="item.retryAnswer"
                    class="textarea-field"
                    placeholder="重新输入你的答案..."
                    rows="3"
                  ></textarea>
                </div>

                <!-- 重做结果 -->
                <div v-if="item.retryResult" class="mt-4 rounded-[20px] px-5 py-4" :class="item.retryResult.is_correct ? 'bg-secondary-50/60' : 'bg-rose-50/60'">
                  <p class="text-sm font-semibold" :class="item.retryResult.is_correct ? 'text-secondary-700' : 'text-rose-700'">
                    {{ item.retryResult.is_correct ? '✓ 这次答对了！' : '✗ 仍然有误' }} · 得分 {{ item.retryResult.score_earned }}
                  </p>
                  <p v-if="item.retryResult.correct_answer" class="mt-2 text-sm leading-6 text-surface-600">
                    <span class="font-medium">正确答案：</span>{{ item.retryResult.correct_answer }}
                  </p>
                  <p v-if="item.retryResult.explanation" class="mt-1 text-sm leading-6 text-surface-500">{{ item.retryResult.explanation }}</p>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div class="flex items-center gap-2 shrink-0">
                <button
                  v-if="!item.is_mastered && !item.showRetry && !item.retryResult"
                  class="rounded-[12px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-100"
                  @click="startRetry(item)"
                >
                  重做
                </button>
                <button
                  v-if="item.showRetry && !item.retryResult"
                  class="rounded-[12px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-100"
                  :disabled="item.retrying || !hasAnswer(item)"
                  @click="handleRetry(item)"
                >
                  <iconify-icon v-if="item.retrying" icon="mdi:loading" class="animate-spin"></iconify-icon>
                  {{ item.retrying ? '批改中' : '提交重做' }}
                </button>
                <button
                  v-if="item.showRetry && !item.retryResult"
                  class="rounded-[12px] bg-surface-100 px-3 py-2 text-xs font-medium text-surface-600 transition-colors hover:bg-surface-200"
                  @click="item.showRetry = false"
                >
                  取消
                </button>
                <button
                  v-if="item.retryResult && !item.retryResult.is_correct"
                  class="rounded-[12px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-100"
                  @click="startRetry(item)"
                >
                  再试一次
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listWrongQuestions, retryWrongQuestion } from '@/api/question'

const loading = ref(false)
const wrongList = ref([])

const masteredCount = computed(() => wrongList.value.filter(w => w.is_mastered).length)
const pendingCount = computed(() => wrongList.value.filter(w => !w.is_mastered).length)

const sortedList = computed(() => {
  return [...wrongList.value].sort((a, b) => {
    if (a.is_mastered !== b.is_mastered) return a.is_mastered ? 1 : -1
    return 0
  })
})

const diffClass = (d) => {
  switch (d) {
    case 'easy': return 'bg-secondary-50 text-secondary-700'
    case 'medium': return 'bg-accent-50 text-accent-600'
    case 'hard': return 'bg-rose-50 text-rose-600'
    default: return 'bg-surface-100 text-surface-600'
  }
}

const diffLabel = (d) => {
  switch (d) {
    case 'easy': return '简单'
    case 'medium': return '中等'
    case 'hard': return '困难'
    default: return d
  }
}

const parsedItemOptions = (item) => {
  try {
    const arr = JSON.parse(item.options)
    if (!Array.isArray(arr)) return []
    return arr.map((text, i) => ({
      key: String.fromCharCode(65 + i),
      text,
    }))
  } catch { return [] }
}

const selectItemOption = (item, key) => {
  item.selectedOption = key
  item.retryAnswer = key
}

const hasAnswer = (item) => {
  if (item.question_type === 'choice') return !!item.selectedOption
  return !!item.retryAnswer?.trim()
}

const startRetry = (item) => {
  item.showRetry = true
  item.selectedOption = null
  item.retryAnswer = ''
  item.retryResult = null
}

const load = async () => {
  loading.value = true
  try {
    const res = await listWrongQuestions()
    if (res.code === 0 && res.data) {
      wrongList.value = (res.data || []).map(item => ({
        ...item,
        showRetry: false,
        selectedOption: null,
        retryAnswer: '',
        retrying: false,
        retryResult: null,
        isItemCorrectOpt: (key, self) => {
          try { return key === self.answer?.trim()?.toUpperCase() } catch { return false }
        },
      }))
    }
  } catch {
    wrongList.value = []
  } finally {
    loading.value = false
  }
}

const handleRetry = async (item) => {
  const answer = item.question_type === 'choice' ? item.selectedOption : item.retryAnswer
  if (!answer?.trim()) return
  item.retrying = true
  try {
    const res = await retryWrongQuestion(item.id, answer)
    if (res.code === 0 && res.data) {
      item.retryResult = res.data
      item.showRetry = false
      if (res.data.is_correct) {
        item.is_mastered = true
        item.total_attempts = (item.total_attempts || 1) + 1
      }
    }
  } catch { /* 静默处理 */ }
  finally { item.retrying = false }
}

onMounted(() => load())
</script>
