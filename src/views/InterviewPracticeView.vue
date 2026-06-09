<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">练习总览</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">从题库中随机获取题目进行练习。</p>
      </div>

      <!-- 分类筛选 -->
      <div class="mt-8 space-y-4">
        <div>
          <p class="mb-3 text-sm font-medium text-surface-600">方向</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="opt in directionOptions"
              :key="opt.key"
              @click="currentDirection = opt.key; currentCategory = ''"
              :class="[
                'rounded-full px-5 py-2 text-sm font-medium transition-colors',
                currentDirection === opt.key
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div v-if="currentDirection">
          <p class="mb-3 text-sm font-medium text-surface-600">科目</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="cat in categories"
              :key="cat.id"
              @click="currentCategory = currentCategory === cat.id ? '' : cat.id"
              :class="[
                'rounded-full px-4 py-1.5 text-sm transition-colors',
                currentCategory === cat.id
                  ? 'bg-accent-600 text-white shadow-sm'
                  : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
              ]"
            >
              {{ cat.name }}
              <span class="ml-1 opacity-60">{{ cat.count }}</span>
            </button>
          </div>
        </div>

        <div v-if="!currentDirection" class="rounded-[20px] bg-surface-100 px-5 py-3 text-sm text-surface-500">
          请选择方向后，再进行科目细分筛选
        </div>
      </div>

      <section class="mt-8">
        <!-- 加载状态 -->
        <div v-if="loading" class="rounded-[24px] border border-surface-200 bg-white px-6 py-16 text-center">
          <p class="text-surface-500">加载中...</p>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="rounded-[24px] border border-surface-200 bg-white px-6 py-16 text-center">
          <p class="text-rose-600">{{ error }}</p>
          <button class="btn-primary mt-4" @click="loadQuestions">重试</button>
        </div>

        <!-- 题目列表 -->
        <div v-else class="space-y-4">
          <article
            v-for="question in filteredQuestions"
            :key="question.id"
            class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-6 py-6 transition-colors hover:border-primary-200 hover:bg-white"
          >
            <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div class="max-w-2xl">
                <div class="flex flex-wrap items-center gap-2 mb-2">
                  <span :class="['rounded-full px-3 py-1 text-xs font-medium', getDifficultyClass(question.difficulty)]">
                    {{ question.difficultyText }}
                  </span>
                  <span class="rounded-full bg-surface-100 px-3 py-1 text-xs text-surface-600">
                    {{ question.direction }}
                  </span>
                  <span class="rounded-full bg-surface-100 px-3 py-1 text-xs text-surface-600">
                    {{ question.category }}
                  </span>
                  <span class="rounded-full bg-surface-100 px-3 py-1 text-xs text-surface-600">
                    {{ question.question_type === 'choice' ? '选择题' : '实操题' }}
                  </span>
                </div>
                <h3 class="text-lg font-semibold text-surface-900">{{ question.title }}</h3>
                <p class="mt-2 text-sm text-surface-600">{{ question.score }} 分</p>
              </div>
              <button class="btn-primary shrink-0" @click="openAnswerModal(question)">
                开始练习
              </button>
            </div>
          </article>

          <!-- 空状态 -->
          <div v-if="!filteredQuestions.length" class="rounded-[24px] border border-surface-200 bg-white px-6 py-16 text-center">
            <p class="text-surface-500">暂没有可练习的题目</p>
          </div>
        </div>
      </section>
    </main>

    <!-- 答题弹窗 -->
    <div v-if="showAnswerModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-2xl rounded-[24px] bg-white p-6 shadow-xl">
        <div class="mb-6 flex items-center justify-between">
          <h3 class="text-xl font-bold text-surface-900">答题练习</h3>
          <button class="text-surface-400 hover:text-surface-600" @click="closeAnswerModal">&times;</button>
        </div>

        <div v-if="currentQuestion" class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <span :class="['rounded-full px-3 py-1 text-xs font-medium', getDifficultyClass(currentQuestion.difficulty)]">
              {{ currentQuestion.difficultyText }}
            </span>
            <span class="rounded-full bg-surface-100 px-3 py-1 text-xs text-surface-600">
              {{ currentQuestion.direction }}
            </span>
            <span class="rounded-full bg-surface-100 px-3 py-1 text-xs text-surface-600">
              {{ currentQuestion.category }}
            </span>
          </div>

          <h4 class="text-lg font-semibold text-surface-900">{{ currentQuestion.title }}</h4>

          <!-- 选择题 -->
          <div v-if="currentQuestion.question_type === 'choice'" class="space-y-2">
            <label
              v-for="(optionText, optionKey) in getOptionsList(currentQuestion.options)"
              :key="optionKey"
              class="flex items-center gap-3 rounded-xl border border-surface-200 p-4 cursor-pointer transition-colors hover:border-primary-300"
              :class="{ 'border-primary-500 bg-primary-50': userAnswer === optionKey }"
            >
              <input v-model="userAnswer" :value="optionKey" type="radio" class="accent-primary-600" />
              <span class="text-surface-600">{{ optionText }}</span>
            </label>
          </div>

          <!-- 实操题 -->
          <div v-else class="space-y-2">
            <textarea
              v-model="userAnswer"
              class="w-full rounded-xl border border-surface-200 p-4 text-surface-700 placeholder-surface-400 focus:border-primary-500 focus:outline-none"
              rows="6"
              placeholder="请输入你的回答..."
            ></textarea>
          </div>

          <!-- 结果 -->
          <div v-if="answerResult" class="mt-4 rounded-xl p-4" :class="answerResult.is_correct ? 'bg-secondary-50' : 'bg-rose-50'">
            <p class="font-semibold" :class="answerResult.is_correct ? 'text-secondary-700' : 'text-rose-600'">
              {{ answerResult.is_correct ? '回答正确！' : '回答错误' }}
            </p>
            <p v-if="answerResult.explanation" class="mt-2 text-sm text-surface-600">{{ answerResult.explanation }}</p>
            <p v-if="!answerResult.is_correct && answerResult.correct_answer" class="mt-2 text-sm text-surface-600">
              正确答案：{{ answerResult.correct_answer }}
            </p>
          </div>

          <!-- 按钮 -->
          <div class="mt-6 flex justify-end gap-3">
            <button class="btn-secondary px-6 py-2.5" @click="closeAnswerModal">关闭</button>
            <button
              v-if="!answerResult"
              class="btn-primary px-6 py-2.5"
              :disabled="!userAnswer || submitting"
              @click="submitAnswerFn"
            >
              {{ submitting ? '提交中...' : '提交答案' }}
            </button>
            <button v-else class="btn-primary px-6 py-2.5" @click="closeAnswerModal">关闭</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { getQuestions, submitAnswer as submitAnswerApi } from '@/api/question'

const currentDirection = ref('')
const currentCategory = ref('')
const selectedDifficulties = ref([])
const questions = ref([])
const loading = ref(false)
const error = ref(null)

// 答题相关状态
const showAnswerModal = ref(false)
const currentQuestion = ref(null)
const userAnswer = ref('')
const answerResult = ref(null)
const submitting = ref(false)

const difficultyOptions = [
  { key: 'easy', label: '简单' },
  { key: 'medium', label: '中等' },
  { key: 'hard', label: '困难' },
  { key: 'expert', label: '专家' },
]

const directionOptions = [
  { key: '', label: '全部' },
  { key: '前端', label: '前端' },
  { key: '后端', label: '后端' },
]

// 动态生成分类（基于题目数据）
const categories = computed(() => {
  const categoryMap = {}
  const sourceQuestions = currentDirection.value
    ? questions.value.filter((q) => q.direction === currentDirection.value)
    : questions.value
  sourceQuestions.forEach((q) => {
    if (!categoryMap[q.category]) {
      categoryMap[q.category] = { count: 0 }
    }
    categoryMap[q.category].count++
  })
  return Object.keys(categoryMap).map((name, index) => ({
    id: name,
    name,
    icon: getCategoryIcon(name),
    iconBg: getCategoryIconBg(index),
    iconColor: getCategoryIconColor(index),
    count: categoryMap[name].count,
  }))
})

const directions = computed(() => {
  const dirMap = {}
  questions.value.forEach((q) => {
    if (!dirMap[q.direction]) {
      dirMap[q.direction] = { count: 0 }
    }
    dirMap[q.direction].count++
  })
  return Object.keys(dirMap).map((name) => ({
    id: name,
    name,
  }))
})

const getCategoryIcon = (name) => {
  if (name.includes('算法') || name.includes('数据结构')) return 'mdi:brain'
  if (name.includes('系统设计') || name.includes('架构')) return 'mdi:sitemap-outline'
  if (name.includes('工程') || name.includes('实践')) return 'mdi:code-braces'
  return 'mdi:book-open-variant'
}

const getCategoryIconBg = (index) => {
  const bgClasses = ['bg-primary-50', 'bg-accent-50', 'bg-secondary-50', 'bg-surface-100']
  return bgClasses[index % bgClasses.length]
}

const getCategoryIconColor = (index) => {
  const colors = ['text-primary-700', 'text-accent-600', 'text-secondary-700', 'text-surface-700']
  return colors[index % colors.length]
}

const loadQuestions = async () => {
  loading.value = true
  error.value = null
  try {
    const params = {
      page: 1,
      size: 100,
    }
    if (currentDirection.value) {
      params.direction = currentDirection.value
    }
    if (selectedDifficulties.value.length) {
      params.difficulty = selectedDifficulties.value.join(',')
    }
    const data = await getQuestions(params)
    
    // 处理返回数据
    const list = data.data || data.items || data || []
    console.log('处理后的列表:', list)
    
    questions.value = list.map((q) => ({
      ...q,
      difficultyText: getDifficultyText(q.difficulty),
      time: Math.ceil((q.score || 10) / 2),
      views: Math.floor(Math.random() * 500) + 100,
      correctRate: Math.floor(Math.random() * 40) + 60,
    }))
    console.log('最终 questions:', questions.value)
  } catch (err) {
    console.error('加载题目失败', err)
    error.value = '加载题目失败，请稍后重试'
    questions.value = []
  } finally {
    loading.value = false
  }
}

const getDifficultyText = (difficulty) => {
  const map = { easy: '简单', medium: '中等', hard: '困难', expert: '专家' }
  return map[difficulty] || difficulty
}

const getDifficultyClass = (difficulty) => {
  switch (difficulty) {
    case 'easy':
      return 'bg-secondary-50 text-secondary-700'
    case 'medium':
      return 'bg-accent-50 text-accent-600'
    case 'hard':
      return 'bg-rose-50 text-rose-600'
    case 'expert':
      return 'bg-surface-900 text-white'
    default:
      return 'bg-surface-100 text-surface-600'
  }
}

// 打开答题弹窗
const openAnswerModal = (question) => {
  currentQuestion.value = question
  userAnswer.value = ''
  answerResult.value = null
  showAnswerModal.value = true
}

// 关闭答题弹窗
const closeAnswerModal = () => {
  showAnswerModal.value = false
  currentQuestion.value = null
  userAnswer.value = ''
  answerResult.value = null
}

// 提交答案
const submitAnswerFn = async () => {
  if (!currentQuestion.value || !userAnswer.value) return
  
  submitting.value = true
  try {
    const data = await submitAnswerApi(currentQuestion.value.id, userAnswer.value)
    answerResult.value = data
  } catch (err) {
    console.error('提交答案失败', err)
    alert('提交答案失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

// 获取选项列表
const getOptionsList = (optionsStr) => {
  if (!optionsStr) return {}
  if (typeof optionsStr === 'object') return optionsStr
  try {
    return JSON.parse(optionsStr)
  } catch {
    return {}
  }
}

onMounted(loadQuestions)

watch(currentDirection, () => {
  loadQuestions()
})

const currentCategoryName = computed(() => {
  if (currentCategory.value) return currentCategory.value
  if (currentDirection.value) return currentDirection.value
  return '全部题目'
})

const currentCategoryQuestions = computed(() => {
  let list = questions.value
  if (currentDirection.value) {
    list = list.filter((item) => item.direction === currentDirection.value)
  }
  if (currentCategory.value) {
    list = list.filter((item) => item.category === currentCategory.value)
  }
  return list
})

const filteredQuestions = computed(() => {
  if (!selectedDifficulties.value.length) return currentCategoryQuestions.value
  return currentCategoryQuestions.value.filter((item) => selectedDifficulties.value.includes(item.difficulty))
})

const overviewMetrics = computed(() => {
  const list = currentCategoryQuestions.value
  const totalScore = list.length ? list.reduce((sum, item) => sum + (item.score || 0), 0) : 0
  return [
    { label: '当前分类题目数', value: `${list.length} 题`, desc: '聚焦当前主题，避免把所有练习都堆在一个列表里。' },
    { label: '总分', value: `${totalScore} 分`, desc: '当前筛选条件下的题目总分。' },
    { label: '建议练习时长', value: '20 分钟起', desc: '每次只拉一个小专题，效率会比无目标刷题更高。' },
  ]
})


</script>
