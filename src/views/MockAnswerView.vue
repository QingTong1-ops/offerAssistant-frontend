<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">答题训练</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">选择答题框架，AI 评估你的回答完整度并给出优化建议。</p>
      </div>

      <div class="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <!-- 左侧：答题区 -->
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8 animate-fade-up opacity-0 stagger-2">
          <h2 class="text-xl font-bold text-surface-900">开始练习</h2>
          <p class="mt-1 text-sm leading-6 text-surface-500">
            {{ activeMode === 'star' ? '围绕项目经历，用 STAR 法则组织回答，系统评估结构完整度。' : 'AI 根据你选择的类型和难度生成技术练习题，你来回答。' }}
          </p>

          <div class="section-divider mt-6 pt-6 space-y-5">
            <!-- 框架选择 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">答题模式</label>
              <div class="flex gap-3">
                <button
                  class="flex-1 rounded-[16px] border px-4 py-4 text-left transition-all"
                  :class="activeMode === 'star'
                    ? 'border-primary-300 bg-primary-50/60 shadow-sm'
                    : 'border-surface-200 bg-white hover:border-surface-300'"
                  @click="switchMode('star')"
                >
                  <div class="flex items-center gap-2 mb-1">
                    <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                      <iconify-icon icon="mdi:clipboard-text-outline" />
                    </div>
                    <p class="text-sm font-semibold text-surface-900">STAR 项目练习</p>
                  </div>
                  <p class="text-xs leading-5 text-surface-500">固定题目，专注结构化表达训练</p>
                </button>
                <button
                  class="flex-1 rounded-[16px] border px-4 py-4 text-left transition-all"
                  :class="activeMode === 'tech'
                    ? 'border-primary-300 bg-primary-50/60 shadow-sm'
                    : 'border-surface-200 bg-white hover:border-surface-300'"
                  @click="switchMode('tech')"
                >
                  <div class="flex items-center gap-2 mb-1">
                    <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-100 text-accent-700">
                      <iconify-icon icon="mdi:code-braces" />
                    </div>
                    <p class="text-sm font-semibold text-surface-900">技术答题</p>
                  </div>
                  <p class="text-xs leading-5 text-surface-500">AI 出题，按类型和难度筛选</p>
                </button>
              </div>
            </div>

            <!-- ═══ STAR 项目练习 ═══ -->
            <template v-if="activeMode === 'star'">
              <!-- 题目来源切换 -->
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">题目来源</label>
                <div class="flex gap-2">
                  <button
                    v-for="opt in starQuestionModes"
                    :key="opt.key"
                    class="flex-1 rounded-full px-3 py-2 text-xs font-medium transition-colors"
                    :class="starQuestionMode === opt.key
                      ? 'bg-primary-600 text-white'
                      : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                    @click="switchStarQuestionMode(opt.key)"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>

              <!-- 固定题目 -->
              <div v-if="starQuestionMode === 'fixed'" class="rounded-[20px] border border-primary-100 bg-gradient-to-br from-primary-50/60 to-white px-5 py-5">
                <div class="flex items-center gap-2 mb-3">
                  <iconify-icon icon="mdi:bullhorn-outline" class="text-primary-600" />
                  <p class="text-xs font-semibold text-primary-600 uppercase tracking-wider">面试题目</p>
                </div>
                <p class="text-lg font-bold text-surface-900 leading-relaxed">{{ starPrompt }}</p>
              </div>

              <!-- AI 生成题目 -->
              <div v-if="starQuestionMode === 'ai'" class="rounded-[20px] border border-surface-200 bg-surface-50/70 px-5 py-5">
                <p class="text-sm font-semibold text-surface-900 mb-3">AI 生成项目题目</p>
                <div class="space-y-3">
                  <div>
                    <label class="mb-1 block text-xs font-medium text-surface-500">项目方向（可选）</label>
                    <input
                      v-model="starGenContext"
                      class="input-field"
                      placeholder="例如：电商后端、移动端App、数据分析平台..."
                    >
                  </div>
                  <button
                    class="btn-secondary w-full justify-center"
                    :disabled="generatingStarQuestion"
                    @click="handleGenerateStarQuestion"
                  >
                    <iconify-icon v-if="generatingStarQuestion" icon="mdi:loading" class="animate-spin"></iconify-icon>
                    {{ generatingStarQuestion ? '生成中...' : 'AI 生成题目' }}
                  </button>
                  <p v-if="starGenError" class="text-xs text-rose-600">{{ starGenError }}</p>
                </div>
              </div>

              <!-- 手动输入 -->
              <div v-if="starQuestionMode === 'manual'">
                <label class="mb-2 block text-sm font-medium text-surface-700">面试问题</label>
                <textarea
                  v-model="form.question"
                  class="textarea-field"
                  rows="2"
                  placeholder="输入你想练习的面试题目..."
                ></textarea>
              </div>

              <!-- 题目展示（AI/手动模式下显示当前题目） -->
              <div v-if="(starQuestionMode === 'ai' || starQuestionMode === 'manual') && form.question" class="rounded-[20px] border border-primary-100 bg-gradient-to-br from-primary-50/60 to-white px-5 py-5">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div class="flex items-center gap-2">
                    <iconify-icon v-if="starGenQuestionId" icon="mdi:robot-outline" class="text-secondary-600 text-sm" />
                    <p class="text-xs font-semibold text-primary-600 uppercase tracking-wider">当前题目</p>
                  </div>
                  <button class="text-xs text-surface-400 hover:text-rose-500" @click="form.question = ''; starGenQuestionId = ''">清除</button>
                </div>
                <p class="text-base font-semibold text-surface-900 leading-relaxed">{{ form.question }}</p>
              </div>

              <!-- STAR 引导卡片 -->
              <div class="rounded-[20px] border border-surface-200 bg-surface-50/70 px-5 py-5">
                <p class="text-sm font-semibold text-surface-900 mb-3">STAR 法则 — 按这四个步骤组织回答</p>
                <div class="grid gap-2">
                  <div v-for="(step, i) in starSteps" :key="i" class="flex gap-3 items-start">
                    <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                      :class="[step.bg, step.color]">
                      {{ step.letter }}
                    </span>
                    <div>
                      <p class="text-sm font-semibold text-surface-800">{{ step.label }}</p>
                      <p class="text-xs text-surface-500">{{ step.hint }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 你的回答 -->
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">你的回答</label>
                <textarea
                  v-model="form.answer"
                  class="textarea-field"
                  placeholder="按照上面的 STAR 结构，描述一个你参与过的项目。例如：&#10;&#10;【S】在 XX 项目中，我们需要解决...&#10;【T】我负责...&#10;【A】我采取了以下措施...&#10;【R】最终取得了...的效果"
                  rows="8"
                ></textarea>
              </div>
            </template>

            <!-- ═══ 技术答题 ═══ -->
            <template v-if="activeMode === 'tech'">
              <div class="rounded-[20px] border border-surface-200 bg-surface-50/70 px-5 py-5">
                <p class="text-sm font-semibold text-surface-900 mb-3">AI 生成技术题目</p>
                <div class="space-y-4">
                  <!-- 分类 -->
                  <div>
                    <label class="mb-1 block text-xs font-medium text-surface-500">题目类型</label>
                    <div class="flex gap-2">
                      <select
                        v-if="!techCustomCategory"
                        v-model="techCategory"
                        class="select-field flex-1"
                      >
                        <option value="">请选择类型</option>
                        <option v-for="c in techCategories" :key="c" :value="c">{{ c }}</option>
                      </select>
                      <input
                        v-else
                        v-model="techCategory"
                        class="input-field flex-1"
                        placeholder="输入自定义类型，如：微服务"
                      >
                      <button
                        class="btn-tonal shrink-0 text-xs"
                        @click="techCustomCategory = !techCustomCategory; techCategory = ''"
                      >
                        {{ techCustomCategory ? '预设' : '自定义' }}
                      </button>
                    </div>
                  </div>

                  <!-- 难度 -->
                  <div>
                    <label class="mb-1 block text-xs font-medium text-surface-500">难度等级</label>
                    <div class="flex gap-2">
                      <button
                        v-for="d in difficulties"
                        :key="d.key"
                        class="flex-1 rounded-full px-3 py-2 text-xs font-medium transition-colors"
                        :class="techDifficulty === d.key
                          ? 'bg-primary-600 text-white'
                          : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                        @click="techDifficulty = d.key"
                      >
                        {{ d.label }}
                      </button>
                    </div>
                  </div>

                  <button
                    class="btn-secondary w-full justify-center"
                    :disabled="!techCategory || generatingQuestion"
                    @click="handleGenerateQuestion"
                  >
                    <iconify-icon v-if="generatingQuestion" icon="mdi:loading" class="animate-spin"></iconify-icon>
                    {{ generatingQuestion ? '生成中...' : 'AI 生成题目' }}
                  </button>

                  <p v-if="techGenError" class="text-xs text-rose-600">{{ techGenError }}</p>
                </div>
              </div>

              <!-- 生成结果 -->
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">面试问题</label>
                <div class="relative">
                  <textarea
                    v-model="form.question"
                    class="textarea-field"
                    rows="2"
                    placeholder="点击上方按钮生成题目，或手动输入"
                  ></textarea>
                  <button
                    v-if="form.question"
                    class="absolute right-3 top-3 text-surface-300 hover:text-surface-500"
                    @click="form.question = ''; generatedQuestion = ''"
                  >
                    <iconify-icon icon="mdi:close-circle" class="text-lg" />
                  </button>
                </div>
                <p v-if="generatedQuestion" class="mt-1 text-xs text-secondary-600 flex items-center gap-1">
                  <iconify-icon icon="mdi:robot-outline" /> AI 已生成题目
                </p>
              </div>

              <!-- 回答 -->
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">你的回答</label>
                <textarea v-model="form.answer" class="textarea-field" placeholder="在这里输入你的回答..." rows="6"></textarea>
              </div>
            </template>

            <button
              class="btn-primary"
              :disabled="!canSubmit || evaluating"
              @click="handleEvaluate"
            >
              <iconify-icon v-if="evaluating" icon="mdi:loading" class="animate-spin"></iconify-icon>
              {{ evaluating ? '评估中...' : '提交评估' }}
            </button>

            <p v-if="errorMsg" class="text-sm text-rose-600">{{ errorMsg }}</p>
          </div>

          <!-- 评估结果 -->
          <div v-if="result" class="section-divider mt-8 pt-8">
            <h3 class="text-lg font-bold text-surface-900">评估结果</h3>

            <div class="mt-5 rounded-[24px] px-6 py-5" :class="result.completeness_score >= 70 ? 'bg-secondary-50/60' : 'bg-accent-50/60'">
              <p class="metric-label">框架完整度</p>
              <p class="mt-3 text-5xl font-bold text-surface-900" style="letter-spacing: -0.03em;">
                {{ result.completeness_score }}<span class="text-2xl text-surface-500">/100</span>
              </p>
            </div>

            <div v-if="result.missing_parts && result.missing_parts.length" class="mt-5">
              <p class="text-sm font-semibold text-surface-900">缺失环节</p>
              <div class="mt-2 flex flex-wrap gap-2">
                <span v-for="part in result.missing_parts" :key="part" class="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600">
                  {{ part }}
                </span>
              </div>
            </div>

            <div v-if="result.optimized_answer" class="mt-5">
              <p class="text-sm font-semibold text-surface-900">优化后回答</p>
              <p class="mt-2 rounded-[20px] bg-surface-50 px-5 py-4 text-sm leading-7 text-surface-700">
                {{ result.optimized_answer }}
              </p>
            </div>

            <div v-if="result.suggestions && result.suggestions.length" class="mt-5">
              <p class="text-sm font-semibold text-surface-900">优化建议</p>
              <ul class="mt-2 space-y-2">
                <li v-for="s in result.suggestions" :key="s" class="flex gap-2 text-sm leading-6 text-surface-600">
                  <span class="text-primary-500 shrink-0">•</span>
                  {{ s }}
                </li>
              </ul>
            </div>
          </div>
        </section>

        <!-- 右侧：历史记录 & 成长曲线 -->
        <aside class="space-y-5 animate-fade-up opacity-0 stagger-3">
          <div class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">答题历史</p>
            <div class="section-divider mt-4 pt-4">
              <div v-if="!history.length" class="py-6 text-center">
                <p class="text-sm text-surface-400">暂无答题记录</p>
              </div>
              <div v-for="(item, i) in history.slice(0, 8)" :key="i" class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900 truncate max-w-[200px]">{{ item.question }}</p>
                  <p class="mt-1 text-xs text-surface-500">{{ item.framework }} · {{ item.created_at || '' }}</p>
                </div>
                <span class="info-tag">{{ item.completeness_score || '—' }} 分</span>
              </div>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">成长曲线</p>
            <p class="mt-3 text-sm leading-6 text-surface-500">多次练习后的完整度变化趋势会在这里显示。</p>
            <div ref="growthRef" class="mt-4 h-48 w-full"></div>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { evaluate, getHistory, getGrowthCurve, listFrameworks } from '@/api/mockAnswer'
import client from '@/api/client'

// ── 模式 ──
const activeMode = ref('star')

// ── STAR 题目来源 ──
const starQuestionMode = ref('fixed')
const starQuestionModes = [
  { key: 'fixed', label: '固定题目' },
  { key: 'ai', label: 'AI 生成' },
  { key: 'manual', label: '手动输入' },
]
const starGenContext = ref('')
const starGenQuestionId = ref('')
const generatingStarQuestion = ref(false)
const starGenError = ref('')

const switchStarQuestionMode = (mode) => {
  starQuestionMode.value = mode
  if (mode === 'fixed') {
    form.question = starPrompt
    starGenQuestionId.value = ''
  } else {
    form.question = ''
  }
  starGenError.value = ''
}

const handleGenerateStarQuestion = async () => {
  generatingStarQuestion.value = true
  starGenError.value = ''
  try {
    const context = starGenContext.value.trim()
    const requirements = '请生成一个适合用STAR法则回答的项目经历类面试题'
      + (context ? `，项目方向：${context}` : '')
    const res = await client.post('/mock-answer/generate-question', {
      framework: 'STAR',
      requirements,
    })
    if (res.code === 0 && res.data?.question) {
      form.question = res.data.question
      starGenQuestionId.value = res.data.id || Date.now()
    } else {
      starGenError.value = res.message || '题目生成失败'
    }
  } catch (e) {
    starGenError.value = e.response?.data?.detail || '生成请求失败'
  } finally {
    generatingStarQuestion.value = false
  }
}

// ── 后端框架列表 ──
const backendFrameworks = ref([])
const techFrameworkName = computed(() => {
  // 技术答题使用第一个非 STAR 的框架，没有则用 STAR
  const fw = backendFrameworks.value.find(f => f.name !== 'STAR')
  return fw?.name || 'STAR'
})

// ── STAR ──
const starPrompt = '请介绍一个你最近参与过的项目'
const starSteps = [
  { letter: 'S', label: 'Situation — 情境', hint: '项目背景是什么？面临什么问题？', bg: 'bg-primary-50', color: 'text-primary-700' },
  { letter: 'T', label: 'Task — 任务', hint: '你的角色和具体任务是什么？', bg: 'bg-secondary-50', color: 'text-secondary-700' },
  { letter: 'A', label: 'Action — 行动', hint: '你采取了哪些措施？用了什么技术方案？', bg: 'bg-accent-50', color: 'text-accent-700' },
  { letter: 'R', label: 'Result — 结果', hint: '取得了什么成果？用数据量化效果。', bg: 'bg-rose-50', color: 'text-rose-600' },
]

// ── 技术类选项 ──
const techCategories = [
  'Java', '数据库', '算法', '数据结构', '计算机网络',
  '操作系统', 'Spring Boot', 'Redis', '并发编程', '系统设计',
  '性能调优', '设计模式', 'Linux', 'Docker', '微服务',
]
const difficulties = [
  { key: 'easy', label: '简单' },
  { key: 'medium', label: '中等' },
  { key: 'hard', label: '困难' },
]

// ── 状态 ──
const evaluating = ref(false)
const result = ref(null)
const errorMsg = ref('')
const history = ref([])

const form = reactive({
  framework: 'STAR',
  question: starPrompt,
  answer: '',
})

// 技术类
const techCategory = ref('')
const techCustomCategory = ref(false)
const techDifficulty = ref('medium')
const generatingQuestion = ref(false)
const generatedQuestion = ref('')
const techGenError = ref('')

const canSubmit = computed(() => {
  if (!form.answer.trim() || !form.question.trim()) return false
  return true
})

const switchMode = (mode) => {
  activeMode.value = mode
  form.answer = ''
  result.value = null
  errorMsg.value = ''
  techCategory.value = ''
  techDifficulty.value = 'medium'
  generatedQuestion.value = ''
  techGenError.value = ''
  if (mode === 'star') {
    form.framework = 'STAR'
    starQuestionMode.value = 'fixed'
    starGenContext.value = ''
    starGenQuestionId.value = ''
    starGenError.value = ''
    form.question = starPrompt
  } else {
    form.framework = techFrameworkName.value
    form.question = ''
  }
}

const handleGenerateQuestion = async () => {
  if (!techCategory.value) return
  generatingQuestion.value = true
  techGenError.value = ''
  try {
    const diffLabel = { easy: '简单', medium: '中等', hard: '困难' }[techDifficulty.value] || '中等'
    const requirements = `类型：${techCategory.value}，难度：${diffLabel}`
    const res = await client.post('/mock-answer/generate-question', {
      framework: techFrameworkName.value,
      requirements,
    })
    if (res.code === 0 && res.data?.question) {
      form.question = res.data.question
      generatedQuestion.value = res.data.question
    } else {
      techGenError.value = res.message || '题目生成失败'
    }
  } catch (e) {
    techGenError.value = e.response?.data?.detail || '生成请求失败，请稍后重试'
  } finally {
    generatingQuestion.value = false
  }
}

const loadFrameworksLocal = async () => {
  try {
    const res = await listFrameworks()
    if (res.code === 0 && res.data) {
      backendFrameworks.value = res.data
    }
  } catch { backendFrameworks.value = [] }
}

const loadHistory = async () => {
  try {
    const res = await getHistory()
    if (res.code === 0 && res.data) {
      history.value = res.data
    }
  } catch { history.value = [] }
}

const handleEvaluate = async () => {
  if (!canSubmit.value) return
  evaluating.value = true
  errorMsg.value = ''
  result.value = null
  try {
    const res = await evaluate({
      question: form.question,
      framework: form.framework,
      answer: form.answer,
    })
    if (res.code === 0 && res.data) {
      result.value = res.data
      await loadHistory()
    } else {
      errorMsg.value = res.message || '评估失败'
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.detail || '评估请求失败，请稍后重试'
  } finally {
    evaluating.value = false
  }
}

// ── 成长曲线 ──
const growthRef = ref(null)
let growthChart = null

const initGrowth = async () => {
  if (!growthRef.value) return
  growthChart?.dispose()
  growthChart = echarts.init(growthRef.value)
  let data = []
  try {
    const res = await getGrowthCurve()
    if (res.code === 0 && res.data) {
      data = res.data.map(p => p.value || p.completeness_score || 0)
    }
  } catch {}
  if (!data.length) data = [60, 65, 68, 72, 75, 78, 82]
  growthChart.setOption({
    grid: { top: 8, right: 12, bottom: 24, left: 36 },
    xAxis: { show: false, data: data.map((_, i) => i + 1) },
    yAxis: { min: 0, max: 100, splitLine: { lineStyle: { color: '#DDE3EC', type: 'dashed' } }, axisLabel: { color: '#64748B', fontSize: 10 } },
    series: [{
      type: 'line', smooth: true, symbolSize: 6, data,
      itemStyle: { color: '#315FD6' }, lineStyle: { color: '#315FD6', width: 2.2 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(49, 95, 214, 0.12)' }, { offset: 1, color: 'rgba(49, 95, 214, 0)' }]) },
    }],
  })
}

const resizeGrowth = () => growthChart?.resize()

onMounted(async () => {
  await loadFrameworksLocal()
  await loadHistory()
  await nextTick()
  initGrowth()
  window.addEventListener('resize', resizeGrowth)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeGrowth)
  growthChart?.dispose()
})
</script>
