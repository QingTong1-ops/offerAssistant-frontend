<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <!-- 页面标题 -->
      <div class="animate-fade-up opacity-0">
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">题库训练</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">按方向、分类、难度和维度筛选题目，提交答案后自动批改。</p>
      </div>

      <!-- 三列骨架 -->
      <div class="layout-shell mt-8">
        <!-- ═══════════ 左侧栏 ═══════════ -->
        <aside class="layout-sidebar flex flex-col gap-4">
          <!-- 练习路径导航 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">练习路径</p>
            <div class="mt-3 flex flex-col gap-2.5">
              <button
                class="rounded-[18px] border px-4 py-3 text-left transition-colors"
                :class="filters.unanswered_only ? 'border-primary-200 bg-primary-50/60' : 'border-surface-200 bg-white hover:border-surface-300'"
                @click="filters.unanswered_only = true; filters.page = 1; load()"
              >
                <span class="block text-sm font-semibold text-surface-900">面试高频题</span>
                <span class="mt-1 block text-xs leading-5 text-surface-500">先刷短题，保证面试现场能在 1 分钟内起答。</span>
              </button>
              <button
                class="rounded-[18px] border px-4 py-3 text-left transition-colors"
                :class="!filters.unanswered_only ? 'border-primary-200 bg-primary-50/60' : 'border-surface-200 bg-white hover:border-surface-300'"
                @click="filters.unanswered_only = false; filters.page = 1; load()"
              >
                <span class="block text-sm font-semibold text-surface-900">全部题目</span>
                <span class="mt-1 block text-xs leading-5 text-surface-500">浏览题库中所有题目，包括已答过的。</span>
              </button>
              <router-link
                to="/wrong-book"
                class="rounded-[18px] border border-surface-200 bg-white px-4 py-3 text-left transition-colors hover:border-rose-200"
              >
                <span class="block text-sm font-semibold text-surface-900">错题回炉</span>
                <span class="mt-1 block text-xs leading-5 text-surface-500">从答错原因反推知识薄弱点和表达漏洞。</span>
              </router-link>
            </div>
          </div>

          <!-- 筛选面板 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">筛选条件</p>
            <div class="mt-3 flex flex-col gap-3">
              <!-- 搜索 -->
              <div class="relative">
                <input
                  v-model="filters.keyword"
                  class="input-field pl-9 pr-3 py-2 text-sm"
                  placeholder="搜索题目..."
                  @keyup.enter="filters.page = 1; load()"
                />
                <iconify-icon icon="mdi:magnify" class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-surface-400"></iconify-icon>
              </div>
              <select v-model="filters.direction" class="select-field text-sm" @change="onFilterChange">
                <option value="">全部方向</option>
                <option value="后端">后端</option>
                <option value="前端">前端</option>
                <option value="算法">算法</option>
              </select>
              <select v-model="filters.category" class="select-field text-sm" @change="onFilterChange">
                <option value="">全部分类</option>
                <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
              </select>
              <select v-model="filters.difficulty" class="select-field text-sm" @change="onFilterChange">
                <option value="">全部难度</option>
                <option value="easy">简单</option>
                <option value="medium">中等</option>
                <option value="hard">困难</option>
              </select>
              <select v-model="filters.dimension" class="select-field text-sm" @change="onFilterChange">
                <option value="">全部维度/企业</option>
                <option v-for="d in dimensionOptions" :key="d" :value="d">{{ d }}</option>
              </select>
            </div>
          </div>
        </aside>

        <!-- ═══════════ 主内容区 ═══════════ -->
        <div class="min-w-0">
          <!-- 使命区 -->
          <section class="lead-panel">
            <h3 class="text-xl font-bold text-surface-900">今日训练概览</h3>
            <p class="mt-1 text-sm leading-6 text-surface-500">明确每日训练目标，用章节化方式系统刷题。</p>
            <div class="mt-4 grid gap-3 md:grid-cols-2">
              <div class="rounded-[20px] border border-surface-200 bg-white/80 px-4 py-4">
                <h4 class="text-sm font-semibold text-surface-900">今日目标</h4>
                <p class="mt-1 text-xs leading-6 text-surface-500">
                  完成 {{ todayTarget }} 题训练，正确率稳定在 75% 以上，重点提升答题结构。
                </p>
              </div>
              <div class="rounded-[20px] border border-surface-200 bg-white/80 px-4 py-4">
                <h4 class="text-sm font-semibold text-surface-900">训练提醒</h4>
                <p class="mt-1 text-xs leading-6 text-surface-500">
                  每题都先给结论，再补机制，最后举例。页面层级也应该服务这个答题节奏。
                </p>
              </div>
            </div>
          </section>

          <!-- 控制区 -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in ['全部', ...categoryOptions]"
                :key="c"
                class="rounded-full px-3.5 py-2 text-xs font-medium transition-colors"
                :class="(c === '全部' ? !filters.category : filters.category === c) ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                @click="filters.category = (c === '全部' ? '' : c); onFilterChange()"
              >
                {{ c }}
              </button>
            </div>
            <div class="flex items-center gap-2">
              <span class="rounded-[14px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600">待练 {{ total }} 题</span>
            </div>
          </div>

          <!-- 内容区 -->
          <section class="mt-4">
            <!-- 加载中 -->
            <div v-if="loading" class="py-16 text-center">
              <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
              <p class="mt-3 text-sm text-surface-500">加载题目中...</p>
            </div>

            <!-- 空状态 -->
            <div v-else-if="!questions.length" class="rounded-[28px] border border-surface-200 bg-white px-6 py-20 text-center">
              <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary-50 text-secondary-600">
                <iconify-icon icon="mdi:check-circle-outline" class="text-4xl"></iconify-icon>
              </div>
              <h2 class="mt-5 text-xl font-bold text-surface-900">暂无题目</h2>
              <p class="mt-2 text-sm leading-6 text-surface-500">
                {{ filters.unanswered_only ? '当前筛选条件下没有未做过的题目，试试切换"全部题目"。' : '当前筛选条件下暂无匹配题目。' }}
              </p>
            </div>

            <!-- 按分类分组展示 -->
            <template v-else>
              <div v-for="group in groupedQuestions" :key="group.category" class="mb-6">
                <div class="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h4 class="text-base font-semibold text-surface-900">章节：{{ group.category }}</h4>
                    <p class="text-xs text-surface-500">{{ group.description }}</p>
                  </div>
                  <span class="text-xs text-surface-400">{{ group.items.length }} 题</span>
                </div>
                <div class="flex flex-col gap-3">
                  <article
                    v-for="q in group.items"
                    :key="q.id"
                    class="rounded-[20px] border border-surface-200 bg-white px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
                  >
                    <div class="flex flex-col gap-4" :class="q.question_type === 'choice' ? '' : 'lg:flex-row lg:items-start lg:justify-between'">
                      <div class="flex-1 min-w-0">
                        <!-- 题干 + 标签 -->
                        <div class="flex flex-wrap items-center gap-2">
                          <h4 class="text-base font-semibold text-surface-900">{{ q.title }}</h4>
                        </div>
                        <div class="mt-2 flex flex-wrap items-center gap-1.5">
                          <span :class="['rounded-full px-2 py-0.5 text-xs font-medium', diffClass(q.difficulty)]">{{ diffLabel(q.difficulty) }}</span>
                          <span class="rounded-full bg-surface-100 px-2 py-0.5 text-xs font-medium text-surface-600">{{ q.category }}</span>
                          <span class="rounded-full bg-surface-100 px-2 py-0.5 text-xs font-medium text-surface-600">{{ q.direction }}</span>
                          <span v-if="q.dimension" class="rounded-full bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-600">{{ q.dimension }}</span>
                          <span class="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-600">{{ q.question_type === 'choice' ? '选择题' : '简答题' }}</span>
                        </div>

                        <!-- 选择题：选项列表 -->
                        <div v-if="q.question_type === 'choice' && parsedOptions(q).length" class="mt-4">
                          <p class="mb-2 text-xs font-medium text-surface-500">请选择：</p>
                          <div class="flex flex-col gap-2">
                            <label
                              v-for="(opt, oi) in parsedOptions(q)"
                              :key="oi"
                              class="flex cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-2.5 transition-colors"
                              :class="q.selectedOption === opt.key
                                ? 'border-primary-300 bg-primary-50/60'
                                : q.result
                                  ? (q.isCorrectOption(opt.key) ? 'border-secondary-300 bg-secondary-50/60' : 'border-surface-200 bg-white')
                                  : 'border-surface-200 bg-white hover:border-surface-300'"
                              @click="!q.result && selectOption(q, opt.key)"
                            >
                              <span class="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                                :class="q.selectedOption === opt.key
                                  ? 'bg-primary-600 text-white'
                                  : q.result
                                    ? (q.isCorrectOption(opt.key) ? 'bg-secondary-600 text-white' : 'bg-surface-200 text-surface-500')
                                    : 'bg-surface-100 text-surface-500'"
                              >
                                {{ opt.key }}
                              </span>
                              <span class="text-sm text-surface-700">{{ opt.text }}</span>
                            </label>
                          </div>
                        </div>

                        <!-- 简答题：作答区 -->
                        <div v-if="q.question_type !== 'choice' && q.showAnswer" class="mt-4">
                          <textarea
                            v-model="q.userAnswer"
                            class="textarea-field"
                            placeholder="请输入你的答案..."
                            rows="4"
                          ></textarea>
                        </div>

                        <!-- 批改结果 -->
                        <div v-if="q.result" class="mt-4 rounded-[20px] px-5 py-4" :class="q.result.is_correct ? 'bg-secondary-50/60' : 'bg-rose-50/60'">
                          <p class="text-sm font-semibold" :class="q.result.is_correct ? 'text-secondary-700' : 'text-rose-700'">
                            {{ q.result.is_correct ? '✓ 回答正确' : '✗ 回答有误' }} · 得分 {{ q.result.score_earned }}
                          </p>
                          <p v-if="q.result.correct_answer" class="mt-2 text-sm leading-6 text-surface-600">
                            <span class="font-medium">正确答案：</span>{{ q.result.correct_answer }}
                          </p>
                          <p v-if="q.result.explanation" class="mt-1 text-sm leading-6 text-surface-500">{{ q.result.explanation }}</p>
                        </div>
                      </div>

                      <!-- 右侧操作 -->
                      <div class="flex items-center gap-2 shrink-0" :class="q.question_type === 'choice' ? 'mt-2' : ''">
                        <span class="text-xs text-surface-400">{{ q.score }} 分</span>
                        <button
                          v-if="q.question_type === 'choice' && !q.result"
                          class="rounded-[12px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-100"
                          :disabled="!q.selectedOption || q.submitting"
                          @click="handleSubmit(q)"
                        >
                          <iconify-icon v-if="q.submitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
                          {{ q.submitting ? '提交中' : '提交答案' }}
                        </button>
                        <button
                          v-if="q.question_type !== 'choice' && !q.showAnswer && !q.result"
                          class="rounded-[12px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-100"
                          @click="q.showAnswer = true"
                        >
                          作答
                        </button>
                        <button
                          v-if="q.question_type !== 'choice' && q.showAnswer && !q.result"
                          class="rounded-[12px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 transition-colors hover:bg-primary-100"
                          :disabled="!q.userAnswer?.trim() || q.submitting"
                          @click="handleSubmit(q)"
                        >
                          <iconify-icon v-if="q.submitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
                          {{ q.submitting ? '批改中' : '提交答案' }}
                        </button>
                        <button
                          v-if="q.question_type !== 'choice' && q.showAnswer && !q.result"
                          class="rounded-[12px] bg-surface-100 px-3 py-2 text-xs font-medium text-surface-600 transition-colors hover:bg-surface-200"
                          @click="q.showAnswer = false"
                        >
                          取消
                        </button>
                        <button
                          v-if="q.result"
                          class="rounded-[12px] bg-surface-100 px-3 py-2 text-xs font-medium text-surface-600 transition-colors hover:bg-surface-200"
                          @click="resetQuestion(q)"
                        >
                          重做
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </template>
          </section>

          <!-- 分页 -->
          <div v-if="total > filters.size" class="mt-8 flex items-center justify-center gap-3">
            <button class="btn-secondary px-3 py-2 text-sm" :disabled="filters.page <= 1" @click="filters.page--; load()">上一页</button>
            <span class="text-sm text-surface-500">第 {{ filters.page }} / {{ totalPages }} 页</span>
            <button class="btn-secondary px-3 py-2 text-sm" :disabled="filters.page >= totalPages" @click="filters.page++; load()">下一页</button>
          </div>
        </div>

        <!-- ═══════════ 右侧栏 ═══════════ -->
        <aside class="layout-sidebar flex flex-col gap-4">
          <!-- 训练进度 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <h4 class="text-sm font-semibold text-surface-900">训练进度</h4>
            <div class="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-100">
              <div class="h-full rounded-full transition-all duration-500" style="background: linear-gradient(90deg, #3569ff, #4bc3bf);" :style="{ width: weeklyProgressPercent + '%' }"></div>
            </div>
            <p class="mt-2 text-xs leading-5 text-surface-500">
              本周已完成 {{ weeklyCompleted }} 题，题库共 {{ total }} 题{{ progressTip }}
            </p>
          </div>

          <!-- 薄弱项 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <h4 class="text-sm font-semibold text-surface-900">薄弱项</h4>
            <div class="mt-3 flex flex-col gap-2.5">
              <div v-if="!weakItems.length" class="text-xs text-surface-400">暂无薄弱项数据，继续刷题吧。</div>
              <div v-for="(w, i) in weakItems" :key="i" class="rounded-[18px] border border-surface-200 bg-surface-50 px-3.5 py-3">
                <p class="text-xs font-semibold text-surface-900">{{ w.title }}</p>
                <p class="mt-1 text-xs leading-5 text-surface-500">{{ w.suggestion }}</p>
              </div>
            </div>
          </div>

          <!-- 推荐下一组题 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <h4 class="text-sm font-semibold text-surface-900">推荐下一组题</h4>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                v-for="tag in recTags"
                :key="tag"
                class="rounded-full bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-100"
                @click="filters.keyword = tag; onFilterChange()"
              >
                {{ tag }}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listQuestions, listDimensions, submitAnswer } from '@/api/question'
import { getTrainingStats } from '@/api/dashboard'

const loading = ref(false)
const questions = ref([])
const total = ref(0)
const loadedCount = ref(0)
const weeklyCompleted = ref(0)  // 本周实际完成题目数
const dimensionOptions = ref([])

const categoryOptions = [
  'Java 基础', '数据库', '数据结构', '计算机网络', '操作系统',
  '编程语言', '计算机基础', '算法', '系统设计', '性能调优',
]

const recTags = ['MySQL 索引', 'Redis', '系统设计', 'JVM', '并发编程', '网络协议']

const weakItems = ref([
  { title: '项目表达不够结构化', suggestion: '回答时容易直接跳细节，建议固定"结论 - 原因 - 示例"框架。' },
  { title: '场景题结尾较弱', suggestion: '需要补"监控指标、灰度策略、风险控制"这一层。' },
])

const filters = reactive({
  direction: '',
  category: '',
  difficulty: '',
  dimension: '',
  keyword: '',
  unanswered_only: true,
  page: 1,
  size: 20,
})

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / filters.size)))
const todayTarget = computed(() => Math.min(8, total.value || 8))

const weeklyProgressPercent = computed(() => {
  if (!total.value) return 0
  return Math.min(100, Math.round((weeklyCompleted.value / Math.max(total.value, 1)) * 100))
})

const progressTip = computed(() => {
  const cats = [...new Set(questions.value.map(q => q.category))]
  if (!cats.length) return ''
  return `，${cats.slice(0, 2).join('、')} 板块更新最快。`
})

const groupedQuestions = computed(() => {
  const map = new Map()
  for (const q of questions.value) {
    const cat = q.category || '其他'
    if (!map.has(cat)) map.set(cat, [])
    map.get(cat).push(q)
  }
  const descMap = {
    'Java 基础': '先建立稳态表达，再进入扩展题',
    '数据库': '巩固 SQL 优化和索引设计',
    '数据结构': '掌握常用数据结构的应用场景',
    '计算机网络': '理解协议栈和各层常见问题',
    '操作系统': '熟悉进程、内存和 IO 管理',
  }
  return [...map.entries()].map(([category, items]) => ({
    category,
    items,
    description: descMap[category] || '按分类组织的题目集合',
  }))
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

const parsedOptions = (q) => {
  try {
    const arr = JSON.parse(q.options)
    if (!Array.isArray(arr)) return []
    return arr.map((text, i) => ({
      key: String.fromCharCode(65 + i), // A, B, C, D...
      text,
    }))
  } catch { return [] }
}

const selectOption = (q, key) => {
  q.selectedOption = key
  q.userAnswer = key
}

const loadDimensions = async () => {
  try {
    const res = await listDimensions()
    if (res.code === 0 && res.data) {
      dimensionOptions.value = res.data
    }
  } catch { dimensionOptions.value = [] }
}

const loadStats = async () => {
  try {
    const res = await getTrainingStats()
    if (res.code === 0 && res.data) {
      weeklyCompleted.value = res.data.weekly_completed || 0
    }
  } catch {
    weeklyCompleted.value = 0
  }
}

const load = async () => {
  loading.value = true
  try {
    const params = {
      page: filters.page,
      size: filters.size,
      unanswered_only: filters.unanswered_only,
    }
    if (filters.direction) params.direction = filters.direction
    if (filters.category) params.category = filters.category
    if (filters.difficulty) params.difficulty = filters.difficulty
    if (filters.dimension) params.dimension = filters.dimension
    if (filters.keyword?.trim()) params.keyword = filters.keyword.trim()

    const res = await listQuestions(params)
    if (res.code === 0 && res.data) {
      const items = res.data.items || res.data || []
      questions.value = items.map(q => ({
        ...q,
        showAnswer: false,
        selectedOption: null,
        userAnswer: '',
        submitting: false,
        result: null,
        isCorrectOption: (key) => {
          try {
            // answer for choice questions is typically the key like "A", "B", "C", "D"
            return key === q.answer?.trim()?.toUpperCase()
          } catch { return false }
        },
      }))
      loadedCount.value = items.length
      total.value = res.data.total || items.length
    }
  } catch {
    questions.value = []
    total.value = 0
    loadedCount.value = 0
  } finally {
    loading.value = false
  }
}

const handleSubmit = async (q) => {
  const answer = q.question_type === 'choice' ? q.selectedOption : q.userAnswer
  if (!answer?.trim()) return
  q.submitting = true
  try {
    const res = await submitAnswer(q.id, answer)
    if (res.code === 0 && res.data) {
      q.result = res.data
      q.showAnswer = false
    }
  } catch { /* 静默处理 */ }
  finally { q.submitting = false }
}

const resetQuestion = (q) => {
  q.showAnswer = true
  q.selectedOption = null
  q.userAnswer = ''
  q.result = null
}

const onFilterChange = () => {
  filters.page = 1
  load()
}

let searchTimer = null
watch(() => filters.keyword, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { filters.page = 1; load() }, 300)
})

onMounted(async () => {
  await Promise.all([loadDimensions(), load(), loadStats()])
})
</script>

