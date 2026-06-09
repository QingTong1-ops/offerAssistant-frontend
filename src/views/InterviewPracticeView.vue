<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <!-- Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span class="eyebrow mb-2">题库练习</span>
          <h1 class="mt-2 text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing:-0.02em;">练习总览</h1>
          <p class="mt-2 text-sm text-surface-500">从题库中选择题目练习，答错自动收录到错题本。</p>
        </div>
        <router-link to="/wrong-book" class="btn-tonal self-start sm:self-auto">
          <Icon icon="mdi:book-open-outline" class="text-lg" />错题本
        </router-link>
      </div>

      <!-- Metrics -->
      <div class="mt-8 grid gap-3 sm:grid-cols-3">
        <div class="rounded-2xl border border-surface-200 bg-white p-4">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">筛选题目</p>
          <p class="mt-2 text-2xl font-bold text-surface-900">{{ totalCount }} <span class="text-sm font-normal text-surface-500">题</span></p>
          <p class="mt-1 text-xs text-surface-400">第 {{ page }} / {{ totalPages }} 页，每页 {{ pageSize }} 题</p>
        </div>
        <div class="rounded-2xl border border-surface-200 bg-white p-4">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">总分</p>
          <p class="mt-2 text-2xl font-bold text-surface-900">{{ totalScoreAll }} <span class="text-sm font-normal text-surface-500">分</span></p>
          <p class="mt-1 text-xs text-surface-400">筛选条件下全部题目</p>
        </div>
        <div class="rounded-2xl border border-surface-200 bg-white p-4">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">建议时长</p>
          <p class="mt-2 text-2xl font-bold text-surface-900">~{{ Math.max(5, totalCount * 3) }} <span class="text-sm font-normal text-surface-500">分钟</span></p>
          <p class="mt-1 text-xs text-surface-400">每题约 3 分钟</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="mt-8 rounded-2xl border border-surface-200 bg-white p-5">
        <!-- Direction -->
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold text-surface-400 mr-1 shrink-0">方向</span>
          <button
            v-for="opt in directionOptions"
            :key="opt.key"
            @click="currentDirection = opt.key; currentCategories = []"
            :class="['rounded-full px-4 py-2 text-sm font-medium transition-all duration-200',
              currentDirection === opt.key ? 'bg-surface-900 text-white shadow-sm' : 'bg-surface-100 text-surface-600 hover:bg-surface-200']"
          >{{ opt.label }}</button>
        </div>

        <!-- Category -->
        <div v-if="currentDirection && allCategories.length" class="mt-3 flex flex-wrap items-center gap-1.5 border-t border-surface-100 pt-3">
          <span class="text-xs font-semibold text-surface-400 mr-1 shrink-0">科目</span>
          <button
            @click="currentCategories = []"
            :class="['rounded-full px-3 py-1.5 text-xs font-medium transition-all',
              !currentCategories.length ? 'bg-surface-800 text-white' : 'bg-surface-100 text-surface-500 hover:bg-surface-200']"
          >全部</button>
          <button
            v-for="cat in allCategories"
            :key="cat.id"
            @click="toggleCategory(cat.id)"
            :class="['rounded-full px-3 py-1.5 text-xs font-medium transition-all',
              currentCategories.includes(cat.id)
                ? 'bg-surface-800 text-white shadow-sm'
                : 'bg-surface-100 text-surface-500 hover:bg-surface-200']"
          >{{ cat.name }} <span class="opacity-50 ml-0.5">{{ cat.count }}</span></button>
        </div>

        <!-- Difficulty -->
        <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-surface-100 pt-3">
          <span class="text-xs font-semibold text-surface-400 mr-1 shrink-0">难度</span>
          <button
            v-for="opt in difficultyOptions"
            :key="opt.key"
            @click="toggleDifficulty(opt.key)"
            :class="['rounded-full px-4 py-2 text-sm font-medium transition-all duration-200',
              selectedDifficulties.includes(opt.key) ? opt.activeClass : 'bg-surface-100 text-surface-600 hover:bg-surface-200']"
          >{{ opt.label }}</button>
        </div>
      </div>

      <!-- Page info -->
      <div v-if="!loading && !error && pageQuestions.length" class="mt-6 flex items-center justify-between text-xs text-surface-400">
        <span>第 <strong class="text-surface-700">{{ page }}</strong> 页，共 <strong class="text-surface-700">{{ totalCount }}</strong> 题</span>
        <span>{{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, totalCount) }}</span>
      </div>

      <!-- Question list -->
      <section class="mt-2 space-y-3">
        <!-- Loading -->
        <div v-if="loading" class="space-y-3">
          <div v-for="n in 4" :key="'s'+n" class="rounded-2xl border border-surface-200 bg-white p-6 animate-pulse">
            <div class="flex gap-2 mb-3"><div class="h-5 w-12 rounded-full bg-surface-200"/><div class="h-5 w-16 rounded-full bg-surface-100"/></div>
            <div class="h-6 w-3/4 rounded bg-surface-200 mb-2"/>
            <div class="h-4 w-1/4 rounded bg-surface-100"/>
          </div>
        </div>

        <!-- Error -->
        <div v-else-if="error" class="rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-16 text-center">
          <Icon icon="mdi:alert-circle-outline" class="text-4xl text-rose-400" />
          <p class="mt-3 text-rose-600 font-medium">{{ error }}</p>
          <button class="btn-primary mt-5" @click="loadAllQuestions">重新加载</button>
        </div>

        <!-- Empty -->
        <div v-else-if="!pageQuestions.length" class="rounded-2xl border border-surface-200 bg-white px-6 py-16 text-center">
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-surface-100">
            <Icon icon="mdi:book-open-outline" class="text-4xl text-surface-300" />
          </div>
          <p class="mt-5 text-surface-500 font-medium">{{ currentDirection ? '该筛选条件下暂无题目' : '暂无可练习的题目' }}</p>
          <p class="mt-1 text-sm text-surface-400">{{ currentDirection ? '试试其他方向或科目' : '请先选择方向和科目' }}</p>
        </div>

        <!-- Cards -->
        <TransitionGroup v-else name="list" tag="div" class="space-y-3">
          <article
            v-for="question in pageQuestions"
            :key="question.id"
            class="group rounded-2xl border border-surface-200 bg-white p-5 transition-all duration-300 hover:border-primary-200 hover:shadow-lift hover:-translate-y-0.5 cursor-pointer"
            @click="openAnswerModal(question)"
          >
            <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-1.5 mb-2">
                  <span :class="['rounded-full px-2.5 py-0.5 text-xs font-semibold', getDifficultyClass(question.difficulty)]">{{ question.difficultyText }}</span>
                  <span class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-600">{{ question.direction }}</span>
                  <span class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-600">{{ question.category }}</span>
                  <span class="rounded-full border border-surface-200 bg-white px-2.5 py-0.5 text-xs text-surface-500">{{ question.question_type === 'choice' ? '选择题' : '实操题' }}</span>
                </div>
                <h3 class="text-base font-semibold text-surface-900 line-clamp-2 group-hover:text-primary-700 transition-colors">{{ question.title }}</h3>
                <div class="mt-2 flex items-center gap-4 text-xs text-surface-400">
                  <span class="inline-flex items-center gap-1"><Icon icon="mdi:star-outline" class="text-sm"/>{{ question.score }} 分</span>
                  <span class="inline-flex items-center gap-1"><Icon icon="mdi:clock-outline" class="text-sm"/>{{ question.time || '5' }} 分钟</span>
                  <span class="inline-flex items-center gap-1"><Icon icon="mdi:chart-pie" class="text-sm"/>{{ question.correctRate || 70 }}% 正确率</span>
                </div>
              </div>
              <button class="btn-primary shrink-0 self-end sm:self-center" @click.stop="openAnswerModal(question)">
                <Icon icon="mdi:play" class="text-lg"/> 开始练习
              </button>
            </div>
          </article>
        </TransitionGroup>

        <!-- Pagination -->
        <div v-if="!loading && !error && pageQuestions.length && totalPages > 1" class="flex items-center justify-center gap-1 pt-6">
          <!-- 首页 -->
          <button :disabled="page <= 1" class="btn-secondary px-3 py-2 text-sm disabled:opacity-30" @click="goToPage(1)" title="首页">
            <Icon icon="mdi:page-first" class="text-lg" />
          </button>
          <!-- 上一页 -->
          <button :disabled="page <= 1" class="btn-secondary px-3 py-2 text-sm disabled:opacity-30" @click="goToPage(page - 1)" title="上一页">
            <Icon icon="mdi:chevron-left" class="text-lg" />
          </button>

          <!-- 页码 -->
          <button
            v-for="p in visiblePages"
            :key="p"
            @click="goToPage(p)"
            :class="['rounded-xl px-3.5 py-2 text-sm font-medium transition-all', p === page ? 'bg-surface-900 text-white shadow-sm' : 'text-surface-600 hover:bg-surface-100']"
          >{{ p }}</button>

          <!-- 下一页 -->
          <button :disabled="page >= totalPages" class="btn-secondary px-3 py-2 text-sm disabled:opacity-30" @click="goToPage(page + 1)" title="下一页">
            <Icon icon="mdi:chevron-right" class="text-lg" />
          </button>
          <!-- 尾页 -->
          <button :disabled="page >= totalPages" class="btn-secondary px-3 py-2 text-sm disabled:opacity-30" @click="goToPage(totalPages)" title="尾页">
            <Icon icon="mdi:page-last" class="text-lg" />
          </button>

          <!-- 跳转 -->
          <span class="ml-2 text-xs text-surface-400">跳至</span>
          <input
            v-model="jumpPageInput"
            type="text"
            class="w-14 rounded-xl border border-surface-300 bg-white px-2.5 py-2 text-center text-sm text-surface-700 outline-none transition-all focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            placeholder="页"
            @keydown.enter="handleJumpPage"
          />
          <span class="text-xs text-surface-400">页</span>
        </div>
      </section>
    </main>

    <!-- ═══ Answer Modal ═══ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showAnswerModal" class="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto pt-[8vh] pb-10">
          <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" @click="closeAnswerModal"></div>
          <div class="relative mx-4 w-full max-w-xl rounded-[28px] bg-white p-6 shadow-lift md:p-8">
            <button class="absolute right-4 top-4 rounded-full p-1.5 text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600" @click="closeAnswerModal">
              <Icon icon="mdi:close" class="text-2xl" />
            </button>

            <template v-if="currentQuestion">
              <div class="flex flex-wrap items-center gap-1.5 mb-4 pr-8">
                <span :class="['rounded-full px-2.5 py-0.5 text-xs font-semibold', getDifficultyClass(currentQuestion.difficulty)]">{{ currentQuestion.difficultyText }}</span>
                <span class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-600">{{ currentQuestion.direction }}</span>
                <span class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-600">{{ currentQuestion.category }}</span>
              </div>
              <h3 class="text-lg font-bold text-surface-900">{{ currentQuestion.title }}</h3>
              <p class="mt-1 text-sm text-surface-500">{{ currentQuestion.score }} 分 · {{ currentQuestion.question_type === 'choice' ? '单选题' : '实操题' }}</p>

              <!-- Choice options -->
              <div v-if="currentQuestion.question_type === 'choice'" class="mt-6 space-y-2">
                <label
                  v-for="(optionText, optionKey) in parsedOptions"
                  :key="optionKey"
                  :class="[
                    'flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all duration-200',
                    answerResult
                      ? optionKey === answerResult.correct_answer ? 'border-secondary-400 bg-secondary-50' :
                        optionKey === userAnswer && !answerResult.is_correct ? 'border-rose-400 bg-rose-50' :
                        'border-surface-200 opacity-60'
                      : userAnswer === optionKey ? 'border-primary-400 bg-primary-50' : 'border-surface-200 hover:border-primary-300 hover:bg-surface-50'
                  ]"
                  @click="!answerResult && (userAnswer = optionKey)"
                >
                  <div class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors"
                    :class="userAnswer === optionKey ? 'border-primary-500 bg-primary-500 text-white' : 'border-surface-300 text-surface-400'"
                  >{{ optionKey }}</div>
                  <span class="text-sm text-surface-700">{{ optionText }}</span>
                  <Icon v-if="answerResult && optionKey === answerResult.correct_answer" icon="mdi:check-circle" class="ml-auto text-secondary-500 text-xl" />
                  <Icon v-else-if="answerResult && optionKey === userAnswer && !answerResult.is_correct" icon="mdi:close-circle" class="ml-auto text-rose-500 text-xl" />
                </label>
              </div>

              <!-- Practice textarea -->
              <div v-else class="mt-6">
                <textarea v-model="userAnswer" class="w-full resize-y rounded-xl border-2 border-surface-200 bg-surface-50 p-4 text-sm text-surface-700 placeholder:text-surface-400 outline-none transition-all focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100" rows="6" placeholder="请输入你的回答..." :disabled="!!answerResult"></textarea>
              </div>

              <!-- Result -->
              <div v-if="answerResult" class="mt-5 rounded-2xl p-5 transition-all" :class="answerResult.is_correct ? 'bg-secondary-50 border border-secondary-200' : 'bg-rose-50 border border-rose-200'">
                <div class="flex items-center gap-2">
                  <Icon :icon="answerResult.is_correct ? 'mdi:check-circle' : 'mdi:close-circle'" :class="answerResult.is_correct ? 'text-secondary-600 text-xl' : 'text-rose-600 text-xl'" />
                  <p class="font-bold" :class="answerResult.is_correct ? 'text-secondary-700' : 'text-rose-600'">
                    {{ answerResult.is_correct ? '回答正确！' : '回答错误' }}
                    <span v-if="answerResult.score_earned" class="font-normal text-surface-500">· +{{ answerResult.score_earned }} 分</span>
                  </p>
                </div>
                <p v-if="answerResult.explanation" class="mt-2 text-sm leading-6 text-surface-600">{{ answerResult.explanation }}</p>
                <p v-if="!answerResult.is_correct && answerResult.correct_answer" class="mt-2 text-sm text-surface-600">
                  <span class="font-semibold">正确答案：</span>{{ answerResult.correct_answer }}
                </p>
              </div>

              <div class="mt-6 flex justify-end gap-3">
                <button class="btn-secondary" @click="closeAnswerModal">关闭</button>
                <button v-if="!answerResult" class="btn-primary px-6" :disabled="!userAnswer || submitting" @click="submitAnswerFn">
                  <Icon v-if="submitting" icon="mdi:loading" class="animate-spin text-lg" />
                  {{ submitting ? '提交中...' : '提交答案' }}
                </button>
                <button v-else class="btn-primary px-6" @click="nextQuestion">下一题 <Icon icon="mdi:arrow-right" class="text-lg" /></button>
              </div>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { getQuestions, submitAnswer as submitAnswerApi } from '@/api/question'

// ─── Filters ───
const currentDirection = ref('')
const currentCategories = ref([])     // 多选科目
const selectedDifficulties = ref([])

const difficultyOptions = [
  { key: 'easy', label: '简单', activeClass: 'bg-secondary-500 text-white shadow-sm' },
  { key: 'medium', label: '中等', activeClass: 'bg-amber-500 text-white shadow-sm' },
  { key: 'hard', label: '困难', activeClass: 'bg-rose-500 text-white shadow-sm' },
  { key: 'expert', label: '专家', activeClass: 'bg-surface-900 text-white shadow-sm' },
]
const directionOptions = [
  { key: '', label: '全部' },
  { key: '前端', label: '前端' },
  { key: '后端', label: '后端' },
]

// ─── Data ───
const allQuestions = ref([])        // 筛选后的全量题目（size=100 一次性加载）
const allCategories = ref([])       // 从全量数据提取的科目列表
const loading = ref(false)
const error = ref(null)
const page = ref(1)
const pageSize = 10
const jumpPageInput = ref('')

// ─── Answer modal ───
const showAnswerModal = ref(false)
const currentQuestion = ref(null)
const currentQuestionIndex = ref(-1)
const userAnswer = ref('')
const answerResult = ref(null)
const submitting = ref(false)

// ─── Computed ───
const totalCount = computed(() => allQuestions.value.length)

const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize)))

const totalScoreAll = computed(() => allQuestions.value.reduce((s, q) => s + (q.score || 0), 0))

// 当前页的题目切片
const pageQuestions = computed(() => {
  const start = (page.value - 1) * pageSize
  return allQuestions.value.slice(start, start + pageSize)
})

const visiblePages = computed(() => {
  const pages = []
  const tp = totalPages.value
  let start = Math.max(1, page.value - 2)
  let end = Math.min(tp, start + 4)
  if (end - start < 4) start = Math.max(1, end - 4)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

const parsedOptions = computed(() => {
  if (!currentQuestion.value?.options) return {}
  const opts = currentQuestion.value.options
  if (typeof opts === 'object') return opts
  try { return JSON.parse(opts) } catch { return {} }
})

// ─── Methods ───
function toggleCategory(id) {
  const idx = currentCategories.value.indexOf(id)
  if (idx >= 0) currentCategories.value.splice(idx, 1)
  else currentCategories.value.push(id)
}
function toggleDifficulty(key) {
  const idx = selectedDifficulties.value.indexOf(key)
  if (idx >= 0) selectedDifficulties.value.splice(idx, 1)
  else selectedDifficulties.value.push(key)
}

// 筛选变化时：用 size=100 加载全量数据获取真实总数
async function loadAllQuestions() {
  loading.value = true; error.value = null
  try {
    const size = 100
    let rawList = []
    let p = 1
    const baseParams = {}
    if (currentDirection.value) baseParams.direction = currentDirection.value
    if (currentCategories.value.length === 1) baseParams.category = currentCategories.value[0]
    if (selectedDifficulties.value.length === 1) baseParams.difficulty = selectedDifficulties.value[0]

    while (true) {
      const data = await getQuestions({ ...baseParams, page: p, size })
      const pageItems = data.data || data || []
      if (!pageItems.length) break
      rawList = rawList.concat(pageItems.map(q => ({
        ...q,
        difficultyText: { easy: '简单', medium: '中等', hard: '困难', expert: '专家' }[q.difficulty] || q.difficulty,
        time: Math.ceil((q.score || 10) / 2),
        correctRate: Math.floor(Math.random() * 40) + 60,
      })))
      if (pageItems.length < size) break
      p++
    }

    const catMap = {}
    rawList.forEach(q => { if (!catMap[q.category]) catMap[q.category] = 0; catMap[q.category]++ })
    allCategories.value = Object.entries(catMap).map(([name, count]) => ({ id: name, name, count }))

    let list = rawList
    if (currentCategories.value.length > 1) {
      list = list.filter(q => currentCategories.value.includes(q.category))
    }
    if (selectedDifficulties.value.length > 1) {
      list = list.filter(q => selectedDifficulties.value.includes(q.difficulty))
    }
    allQuestions.value = list
    page.value = 1
    jumpPageInput.value = ''
  } catch (err) {
    console.error('加载题目失败', err)
    error.value = '加载题目失败，请稍后重试'
    allQuestions.value = []
  } finally { loading.value = false }
}

// 翻页（纯前端切片，不发请求）
function goToPage(p) {
  if (p < 1 || p > totalPages.value) return
  page.value = p
  jumpPageInput.value = ''
  // 滚动到列表顶部
  window.scrollTo({ top: 400, behavior: 'smooth' })
}

function handleJumpPage() {
  const val = jumpPageInput.value.trim()
  if (!val) return
  const num = Number(val)
  if (!Number.isInteger(num) || num < 1 || num > totalPages.value) {
    jumpPageInput.value = ''
    return
  }
  goToPage(num)
}

function getDifficultyClass(d) {
  return { easy: 'bg-secondary-100 text-secondary-700', medium: 'bg-amber-100 text-amber-700', hard: 'bg-rose-100 text-rose-700', expert: 'bg-surface-800 text-white' }[d] || 'bg-surface-100 text-surface-600'
}

// ─── Modal ───
function openAnswerModal(question) {
  currentQuestion.value = question
  currentQuestionIndex.value = pageQuestions.value.findIndex(q => q.id === question.id)
  userAnswer.value = ''
  answerResult.value = null
  showAnswerModal.value = true
}

function closeAnswerModal() {
  showAnswerModal.value = false
  currentQuestion.value = null
  userAnswer.value = ''
  answerResult.value = null
}

function nextQuestion() {
  const list = pageQuestions.value
  const next = currentQuestionIndex.value + 1
  if (next < list.length) {
    openAnswerModal(list[next])
  } else if (page.value < totalPages.value) {
    // 当前页末题 → 翻到下一页第一题
    goToPage(page.value + 1)
    setTimeout(() => {
      if (pageQuestions.value.length) openAnswerModal(pageQuestions.value[0])
    }, 100)
  } else {
    closeAnswerModal()
  }
}

async function submitAnswerFn() {
  if (!currentQuestion.value || !userAnswer.value) return
  submitting.value = true
  try {
    answerResult.value = await submitAnswerApi(currentQuestion.value.id, userAnswer.value)
  } catch (err) {
    console.error('提交答案失败', err)
  } finally { submitting.value = false }
}

function onFilterChange() { loadAllQuestions() }

onMounted(() => loadAllQuestions())
watch(currentDirection, () => { currentCategories.value = []; onFilterChange() })
watch(currentCategories, onFilterChange, { deep: true })
watch(selectedDifficulties, onFilterChange, { deep: true })
</script>

<style scoped>
.list-enter-active { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.list-leave-active { transition: all 0.2s ease-in; }
.list-enter-from { opacity: 0; transform: translateY(8px); }
.list-leave-to { opacity: 0; transform: translateX(-8px); }

.modal-enter-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.modal-leave-active { transition: all 0.2s ease-in; }
.modal-enter-from { opacity: 0; }
.modal-enter-from > div:last-child { transform: scale(0.95) translateY(16px); }
.modal-leave-to { opacity: 0; }
.modal-leave-to > div:last-child { transform: scale(0.95) translateY(8px); }
</style>
