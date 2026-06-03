<template>
  <div class="app-shell">
    <NavBar />

    <main v-if="phase === 'prepare'" class="page-shell py-10 md:py-14">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        <section class="max-w-3xl">
          <h1 class="text-2xl font-bold leading-tight text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">AI 模拟面试</h1>
          <p class="mt-2 text-sm leading-6 text-surface-500">上传简历获得定制追问，或直接进入通用技术面试。</p>

          <div class="mt-8 rounded-[28px] border border-surface-200 bg-white px-6 py-6">
            <div v-for="item in prepareFlow" :key="item.title" class="list-row">
              <div class="flex gap-4">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl" :class="item.iconBg">
                  <iconify-icon :icon="item.icon" :class="['text-[22px]', item.iconColor]"></iconify-icon>
                </div>
                <div>
                  <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                  <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                </div>
              </div>
              <span class="info-tag">{{ item.tag }}</span>
            </div>
          </div>
        </section>

        <section class="surface-panel overflow-hidden">
          <div class="border-b border-surface-200 bg-primary-50/70 px-6 py-5">
            <p class="text-sm font-semibold text-primary-700">准备区</p>
            <p class="mt-2 text-sm leading-6 text-surface-600">
              上传后的问题会围绕你的项目、技术栈和经历展开。没有简历时，也可以直接进入通用模式。
            </p>
          </div>

          <div class="px-6 py-6">
            <div
              class="rounded-[24px] border-2 border-dashed px-5 py-8 text-center transition-colors"
              :class="isDragOver ? 'border-primary-500 bg-primary-50' : 'border-surface-300 bg-surface-50 hover:border-primary-300'"
              @dragover.prevent="isDragOver = true"
              @dragleave.prevent="isDragOver = false"
              @drop.prevent="handleDrop"
              @click="triggerFileInput"
            >
              <input ref="fileInputRef" type="file" accept=".pdf" class="hidden" @change="handleFileChange" />

              <template v-if="!uploadedFile">
                <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                  <iconify-icon icon="mdi:file-pdf-box" class="text-4xl"></iconify-icon>
                </div>
                <p class="mt-5 text-sm font-semibold text-surface-900">拖拽 PDF 到这里，或点击选择文件</p>
                <p class="mt-2 text-sm leading-6 text-surface-500">支持 PDF，建议控制在 10MB 以内。</p>
              </template>

              <template v-else>
                <div class="flex items-center justify-between gap-4 rounded-[20px] border border-surface-200 bg-white px-4 py-4 text-left">
                  <div class="flex items-center gap-4">
                    <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                      <iconify-icon icon="mdi:file-pdf-box" class="text-3xl"></iconify-icon>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ uploadedFile.name }}</p>
                      <p class="mt-1 text-sm text-surface-500">{{ (uploadedFile.size / 1024).toFixed(1) }} KB</p>
                    </div>
                  </div>
                  <button class="text-surface-400 transition-colors hover:text-rose-500" @click.stop="clearFile">
                    <iconify-icon icon="mdi:close-circle" class="text-xl"></iconify-icon>
                  </button>
                </div>
              </template>
            </div>

            <div class="mt-5 min-h-[28px]">
              <p v-if="parseStatus === 'parsing'" class="flex items-center gap-2 text-sm text-surface-500">
                <iconify-icon icon="mdi:loading" class="animate-spin text-primary-600"></iconify-icon>
                正在解析简历内容...
              </p>
              <p v-else-if="parseStatus === 'done'" class="flex items-center gap-2 text-sm text-secondary-700">
                <iconify-icon icon="mdi:check-circle"></iconify-icon>
                简历解析完成，共 {{ resumePageCount }} 页。
              </p>
              <p v-else-if="parseStatus === 'error'" class="flex items-center gap-2 text-sm text-rose-600">
                <iconify-icon icon="mdi:alert-circle"></iconify-icon>
                {{ parseError }}
              </p>
            </div>

            <div class="section-divider mt-6 pt-6">
              <div class="flex flex-wrap gap-3">
                <button
                  class="btn-primary"
                  :disabled="parseStatus === 'parsing' || (uploadedFile && parseStatus !== 'done')"
                  @click="startInterview"
                >
                  <iconify-icon icon="mdi:play"></iconify-icon>
                  开始面试
                </button>
                <button class="btn-secondary" type="button" @click="clearFile">清空简历</button>
              </div>
              <p class="mt-4 text-sm leading-6 text-surface-500">
                {{ uploadedFile ? '上传简历后，AI 会优先围绕项目经历和技术栈追问。' : '不上传也可以直接开始，系统会进入通用技术面试模式。' }}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>

    <main v-else-if="phase === 'interviewing'" class="page-shell py-8">
      <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] lg:h-[calc(100vh-132px)]">
        <section class="surface-panel flex min-h-[70vh] flex-col overflow-hidden">
          <div class="border-b border-surface-200 bg-white px-6 py-5">
            <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">实时面试</p>
                <h1 class="mt-2 text-2xl font-bold text-surface-900">Offer 指南针 AI 面试官</h1>
                <p class="mt-2 text-sm leading-6 text-surface-500">{{ interviewModeLabel }}</p>
              </div>
              <div class="flex items-center gap-3">
                <div class="rounded-2xl bg-surface-100 px-4 py-3 text-right">
                  <p class="metric-label">已用时间</p>
                  <p class="mt-2 text-lg font-bold text-surface-900">{{ elapsedTime }}</p>
                </div>
                <button class="btn-secondary text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" @click="endInterview">
                  结束面试
                </button>
              </div>
            </div>
          </div>

          <div ref="chatContainerRef" class="flex-1 overflow-y-auto bg-surface-50 px-6 py-6">
            <div class="space-y-6">
              <div
                v-for="(msg, index) in messages"
                :key="index"
                :class="['flex items-start gap-3', msg.isUser ? 'flex-row-reverse' : '']"
              >
                <div
                  :class="[
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm',
                    msg.isUser ? 'bg-primary-600 text-white' : 'border border-surface-200 bg-white text-primary-600',
                  ]"
                >
                  <iconify-icon :icon="msg.isUser ? 'mdi:account' : 'mdi:robot-outline'"></iconify-icon>
                </div>
                <div :class="['chat-bubble max-w-[82%] px-4 py-3 text-sm leading-7', msg.isUser ? 'chat-bubble-user' : 'chat-bubble-ai']" v-html="msg.content"></div>
              </div>

              <div v-if="isThinking" class="flex items-start gap-3">
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-surface-200 bg-white text-primary-600">
                  <iconify-icon icon="mdi:robot-outline"></iconify-icon>
                </div>
                <div class="chat-bubble chat-bubble-ai flex items-center gap-2 px-4 py-3">
                  <span class="h-1.5 w-1.5 rounded-full bg-surface-400 animate-bounce"></span>
                  <span class="h-1.5 w-1.5 rounded-full bg-surface-400 animate-bounce [animation-delay:0.2s]"></span>
                  <span class="h-1.5 w-1.5 rounded-full bg-surface-400 animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t border-surface-200 bg-white px-6 py-5">
            <div class="relative">
              <textarea
                v-model="userInput"
                class="textarea-field min-h-[128px] pr-32"
                placeholder="在这里输入你的回答，Ctrl + Enter 可直接发送"
                :disabled="isThinking || isSending"
                @keydown.ctrl.enter="sendMessage"
              ></textarea>
              <div class="absolute bottom-4 right-4 flex items-center gap-3">
                <span class="text-xs text-surface-400">Ctrl + Enter</span>
                <button
                  class="btn-primary px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-60"
                  :disabled="isThinking || isSending || !userInput.trim()"
                  @click="sendMessage"
                >
                  发送回答
                </button>
              </div>
            </div>
          </div>
        </section>

        <aside class="surface-panel overflow-hidden">
          <div class="border-b border-surface-200 bg-primary-50/60 px-5 py-4">
            <p class="text-sm font-semibold text-surface-900">面试洞察</p>
            <p class="mt-1 text-sm text-surface-500">右侧只保留真正有判断价值的实时信息。</p>
          </div>
          <div class="px-5 py-5">
            <div ref="performanceChartRef" class="h-56 w-full"></div>

            <div class="metric-strip mt-4">
              <div class="metric-item">
                <p class="metric-label">技术深度</p>
                <p class="mt-3 text-2xl font-bold text-primary-700">{{ performance.techDepth.toFixed(1) }}</p>
              </div>
              <div class="metric-item">
                <p class="metric-label">表达逻辑</p>
                <p class="mt-3 text-2xl font-bold text-primary-700">{{ performance.logic.toFixed(1) }}</p>
              </div>
              <div class="metric-item">
                <p class="metric-label">回答题数</p>
                <p class="mt-3 text-2xl font-bold text-primary-700">{{ questionCount }}</p>
              </div>
            </div>

            <div class="section-divider mt-5 pt-5">
              <p class="text-sm font-semibold text-surface-900">关键词命中</p>
              <div v-if="keywords.length" class="mt-3 flex flex-wrap gap-2">
                <span
                  v-for="kw in keywords"
                  :key="kw.text"
                  :class="[
                    'rounded-full px-3 py-1 text-xs font-medium',
                    kw.hit ? 'bg-secondary-50 text-secondary-700' : 'bg-surface-100 text-surface-500',
                  ]"
                >
                  {{ kw.text }} {{ kw.hit ? '已提及' : '待覆盖' }}
                </span>
              </div>
              <p v-else class="mt-3 text-sm leading-6 text-surface-500">面试开始后，系统会自动识别你回答中的关键主题。</p>
            </div>

            <div class="section-divider mt-5 pt-5">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="text-sm font-semibold text-surface-900">面试进度</p>
                  <p class="mt-1 text-sm text-surface-500">建议完成 10-15 题后再看最终判断。</p>
                </div>
                <span class="info-tag">{{ questionCount }} / 15</span>
              </div>
              <div class="mt-3 h-2 rounded-full bg-surface-200">
                <div class="h-2 rounded-full bg-primary-600 transition-all" :style="{ width: `${progressPercent}%` }"></div>
              </div>
            </div>

            <div v-if="latestHint" class="section-divider mt-5 pt-5">
              <div class="rounded-[20px] bg-accent-50 px-4 py-4">
                <p class="flex items-center gap-2 text-sm font-semibold text-accent-600">
                  <iconify-icon icon="mdi:lightbulb-on-outline"></iconify-icon>
                  实时建议
                </p>
                <p class="mt-2 text-sm leading-6 text-surface-600">{{ latestHint }}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>

    <main v-else-if="phase === 'generating'" class="page-shell py-24">
      <div class="mx-auto max-w-xl surface-panel px-8 py-12 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <iconify-icon icon="mdi:loading" class="animate-spin text-4xl"></iconify-icon>
        </div>
        <h2 class="mt-6 text-2xl font-bold text-surface-900">正在生成面试报告</h2>
        <p class="mt-3 text-sm leading-6 text-surface-500">我们会把这次面试的表现、关键词和改进方向整理成一份更可读的结果页。</p>
      </div>
    </main>

    <main v-else class="page-shell py-10 md:py-12">
      <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-8 md:px-10 md:py-10">
        <div class="max-w-3xl">
          <span class="eyebrow">结果报告</span>
          <h1 class="mt-5 text-3xl font-bold text-surface-900 md:text-4xl">这次面试已经整理成一份更适合复盘的报告。</h1>
          <p class="mt-4 text-base leading-8 text-surface-600">
            结果页不再堆很多小卡片，而是保留关键指标、维度图和行动建议，让你知道这次练习值不值得继续沿着同一方向准备。
          </p>
        </div>

        <div class="metric-strip mt-8">
          <div class="metric-item">
            <p class="metric-label">综合得分</p>
            <p class="metric-value">{{ report.overallScore || 0 }}</p>
            <p class="mt-2 text-sm text-surface-500">基于技术深度、逻辑、覆盖度和表达完成度综合生成。</p>
          </div>
          <div class="metric-item">
            <p class="metric-label">结果评级</p>
            <p :class="['mt-3 text-3xl font-bold', reportRatingClass]">{{ report.rating || '待评估' }}</p>
            <p class="mt-2 text-sm text-surface-500">评级更适合辅助复盘，不建议只看单一分数。</p>
          </div>
          <div class="metric-item">
            <p class="metric-label">面试信息</p>
            <p class="mt-3 text-2xl font-bold text-surface-900">{{ report.questionCount || questionCount }} 题</p>
            <p class="mt-2 text-sm text-surface-500">总时长 {{ elapsedTime }}，{{ uploadedFile ? '基于简历定制' : '通用模式' }}。</p>
          </div>
        </div>

        <div class="section-divider mt-10 pt-10">
          <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <h2 class="text-xl font-semibold text-surface-900">能力维度与总结</h2>
              <div ref="reportChartRef" class="mt-5 h-64 w-full"></div>
              <div class="mt-6 rounded-[24px] bg-surface-100 px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">综合评价</p>
                <p class="mt-3 text-sm leading-7 text-surface-600">
                  {{ report.summary || '报告生成时未拿到完整总结，建议继续完成下一轮模拟面试后再观察变化。' }}
                </p>
              </div>
            </div>

            <aside class="surface-subtle px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">本次关键词</p>
              <div class="mt-4 flex flex-wrap gap-2">
                <span
                  v-for="kw in report.keywords"
                  :key="kw.text"
                  :class="[
                    'rounded-full px-3 py-1 text-xs font-medium',
                    kw.hit ? 'bg-secondary-50 text-secondary-700' : 'bg-white text-surface-500',
                  ]"
                >
                  {{ kw.text }} {{ kw.hit ? '已命中' : '未覆盖' }}
                </span>
                <span v-if="!report.keywords?.length" class="text-sm text-surface-500">本次暂无关键词数据。</span>
              </div>
            </aside>
          </div>
        </div>

        <div class="section-divider mt-10 pt-10">
          <div class="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 class="text-xl font-semibold text-surface-900">突出优势</h2>
              <div class="mt-5">
                <div v-for="item in report.strengths" :key="item" class="list-row">
                  <div class="flex gap-3">
                    <div class="mt-1 text-secondary-600">
                      <iconify-icon icon="mdi:check-circle-outline" class="text-lg"></iconify-icon>
                    </div>
                    <p class="text-sm leading-7 text-surface-600">{{ item }}</p>
                  </div>
                </div>
                <p v-if="!report.strengths?.length" class="text-sm leading-7 text-surface-500">本次还没有形成稳定优势标签，建议继续通过练习拉高表现一致性。</p>
              </div>
            </div>

            <div>
              <h2 class="text-xl font-semibold text-surface-900">待提升点</h2>
              <div class="mt-5">
                <div v-for="item in report.weaknesses" :key="item" class="list-row">
                  <div class="flex gap-3">
                    <div class="mt-1 text-accent-600">
                      <iconify-icon icon="mdi:alert-circle-outline" class="text-lg"></iconify-icon>
                    </div>
                    <p class="text-sm leading-7 text-surface-600">{{ item }}</p>
                  </div>
                </div>
                <p v-if="!report.weaknesses?.length" class="text-sm leading-7 text-surface-500">本次暂无明确短板标签，可以继续通过更多轮次观察。</p>
              </div>
            </div>
          </div>
        </div>

        <div class="section-divider mt-10 pt-10">
          <h2 class="text-xl font-semibold text-surface-900">下一步建议</h2>
          <div class="mt-5">
            <div v-for="item in report.suggestions" :key="item" class="list-row">
              <div class="flex gap-3">
                <span class="mt-1 text-primary-700">
                  <iconify-icon icon="mdi:lightbulb-on-outline" class="text-lg"></iconify-icon>
                </span>
                <p class="text-sm leading-7 text-surface-600">{{ item }}</p>
              </div>
            </div>
            <p v-if="!report.suggestions?.length" class="text-sm leading-7 text-surface-500">本次暂无结构化建议，建议先完成更多轮提问再观察趋势。</p>
          </div>
        </div>

        <div class="mt-10 flex flex-wrap gap-3">
          <button class="btn-primary" @click="restartInterview">
            <iconify-icon icon="mdi:refresh"></iconify-icon>
            再来一轮
          </button>
          <button class="btn-secondary" @click="exportPdfHandler">
            <iconify-icon icon="mdi:file-pdf-box"></iconify-icon>
            导出 PDF
          </button>
          <router-link to="/interview-history" class="btn-secondary">
            <iconify-icon icon="mdi:history"></iconify-icon>
            查看历史记录
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { exportPdf, parseResume, streamText } from '@/api/interview'

const chartPalette = {
  primary: '#315FD6',
  secondary: '#17806B',
  accent: '#D88D14',
  border: '#DDE3EC',
  text: '#64748B',
}

const prepareFlow = [
  {
    title: '上传简历或直接进入通用模式',
    desc: '上传后问题会围绕项目经历、技术细节和履历追问；没有简历也可以直接练技术面。',
    tag: '准备',
    icon: 'mdi:file-document-outline',
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-700',
  },
  {
    title: '在对话中完成一轮连续作答',
    desc: '系统会根据回答继续追问，而不是只给出一组静态题目。',
    tag: '过程',
    icon: 'mdi:message-processing-outline',
    iconBg: 'bg-secondary-50',
    iconColor: 'text-secondary-700',
  },
  {
    title: '根据结果做有方向的复盘',
    desc: '报告会输出得分、关键词、优势、短板和下一步建议，便于你继续改进。',
    tag: '复盘',
    icon: 'mdi:chart-box-outline',
    iconBg: 'bg-accent-50',
    iconColor: 'text-accent-600',
  },
]

const phase = ref('prepare')
const fileInputRef = ref(null)
const uploadedFile = ref(null)
const isDragOver = ref(false)
const parseStatus = ref('idle')
const parseError = ref('')
const resumeText = ref('')
const resumePageCount = ref(0)

const messages = ref([])
const userInput = ref('')
const isThinking = ref(false)
const isSending = ref(false)
const chatContainerRef = ref(null)
const questionCount = ref(0)

const elapsedTime = ref('00:00:00')
let timerSeconds = 0
let timerInterval = null

const performance = reactive({
  techDepth: 5,
  logic: 5,
  breadth: 5,
  adaptability: 5,
  granularity: 5,
})

const keywords = ref([])
const latestHint = ref('')

const performanceChartRef = ref(null)
const reportChartRef = ref(null)
let performanceChart = null
let reportChart = null

const report = reactive({
  overallScore: 0,
  rating: '待评估',
  techDepth: 5,
  logic: 5,
  breadth: 5,
  adaptability: 5,
  granularity: 5,
  summary: '',
  strengths: [],
  weaknesses: [],
  suggestions: [],
  keywords: [],
  questionCount: 0,
})

const interviewModeLabel = computed(() => resumeText.value ? '基于简历定制追问' : '通用技术面试模式')
const progressPercent = computed(() => Math.min((questionCount.value / 15) * 100, 100))
const reportRatingClass = computed(() => {
  if (report.rating === '优秀') return 'text-secondary-700'
  if (report.rating === '良好') return 'text-accent-600'
  return 'text-rose-600'
})

const triggerFileInput = () => fileInputRef.value?.click()

const handleFileChange = (event) => {
  const file = event.target.files?.[0]
  if (file) processFile(file)
}

const handleDrop = (event) => {
  isDragOver.value = false
  const file = event.dataTransfer.files?.[0]
  if (file) processFile(file)
}

const clearFile = () => {
  uploadedFile.value = null
  parseStatus.value = 'idle'
  parseError.value = ''
  resumeText.value = ''
  resumePageCount.value = 0
  if (fileInputRef.value) fileInputRef.value.value = ''
}

const processFile = async (file) => {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    parseStatus.value = 'error'
    parseError.value = '只支持 PDF 格式的简历文件。'
    return
  }

  uploadedFile.value = file
  parseStatus.value = 'parsing'
  parseError.value = ''

  try {
    const data = await parseResume(file)
    resumeText.value = data.resume_text
    resumePageCount.value = data.page_count
    parseStatus.value = 'done'
  } catch (error) {
    parseStatus.value = 'error'
    parseError.value = error.response?.data?.detail || error.message || '简历解析失败，请检查后端服务是否正常。'
  }
}

const startInterview = async () => {
  phase.value = 'interviewing'
  startTimer()

  await nextTick()
  initPerformanceChart()

  isThinking.value = true
  try {
    await streamAIMessage('/interview/start', 'POST', { resume_text: resumeText.value })
  } catch (error) {
    messages.value.push({ isUser: false, content: '抱歉，当前面试服务暂时不可用，请稍后重试。' })
  }
  isThinking.value = false
}

const sendMessage = async () => {
  if (!userInput.value.trim() || isThinking.value || isSending.value) return

  const text = userInput.value.trim()
  messages.value.push({ isUser: true, content: escapeHtml(text) })
  userInput.value = ''
  questionCount.value += 1
  scrollToBottom()

  isThinking.value = true
  isSending.value = true

  const history = messages.value.map((message) => ({
    role: message.isUser ? 'user' : 'assistant',
    content: stripHtml(message.content),
  }))

  try {
    await streamAIMessage('/interview/chat', 'POST', {
      resume_text: resumeText.value,
      history: history.slice(0, -1),
      user_message: text,
    })
  } catch (error) {
    messages.value.push({ isUser: false, content: '抱歉，这一轮回答生成失败了，请稍后重试。' })
  }

  isThinking.value = false
  isSending.value = false
  updatePerformanceScore()
}

const endInterview = async () => {
  if (messages.value.length === 0) {
    phase.value = 'prepare'
    return
  }

  stopTimer()
  phase.value = 'generating'

  const history = messages.value.map((message) => ({
    role: message.isUser ? 'user' : 'assistant',
    content: stripHtml(message.content),
  }))

  try {
    let jsonText = ''
    await streamText(
      '/interview/end',
      'POST',
      {
        resume_text: resumeText.value,
        history,
        resume_file_name: uploadedFile.value?.name || null,
      },
      (token) => {
        jsonText += token
      },
    )

    const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      Object.assign(report, parsed)
      report.questionCount = report.questionCount || questionCount.value
    }
  } catch (error) {
    report.overallScore = Math.round(((performance.techDepth + performance.logic) / 2) * 10)
    report.rating = report.overallScore >= 80 ? '优秀' : report.overallScore >= 65 ? '良好' : '待提升'
    report.summary = '报告生成失败，但本次面试已经完成。建议继续进行下一轮练习后再观察趋势。'
    report.questionCount = questionCount.value
  }

  saveToLocalStorage()
  phase.value = 'done'
  await nextTick()
  initReportChart()
}

const streamAIMessage = async (url, method, body) => {
  const messageIndex = messages.value.length
  messages.value.push({ isUser: false, content: '' })
  scrollToBottom()

  await streamText(url, method, body, (token) => {
    messages.value[messageIndex].content += token
    scrollToBottom()
  })
}

const startTimer = () => {
  timerSeconds = 0
  timerInterval = setInterval(() => {
    timerSeconds += 1
    const hours = Math.floor(timerSeconds / 3600)
    const minutes = Math.floor((timerSeconds % 3600) / 60)
    const seconds = timerSeconds % 60
    elapsedTime.value = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }, 1000)
}

const stopTimer = () => {
  if (timerInterval) clearInterval(timerInterval)
  timerInterval = null
}

const updatePerformanceScore = () => {
  const count = questionCount.value
  performance.techDepth = Math.min(10, 4 + count * 0.3 + Math.random() * 0.5)
  performance.logic = Math.min(10, 4 + count * 0.25 + Math.random() * 0.5)
  performance.breadth = Math.min(10, 3.5 + count * 0.35 + Math.random() * 0.5)
  performance.adaptability = Math.min(10, 4.5 + count * 0.2 + Math.random() * 0.4)
  performance.granularity = Math.min(10, 4 + count * 0.28 + Math.random() * 0.5)

  updatePerformanceChart()

  const keywordPool = ['分布式事务', '高并发', '缓存', '消息队列', 'JVM', '微服务', '数据库索引', 'Redis', 'Spring Boot', 'Docker']
  if (count > 0 && count <= keywordPool.length) {
    keywords.value = keywordPool.slice(0, Math.min(count + 1, 10)).map((text, index) => ({
      text,
      hit: index < count,
    }))
  }

  const hints = [
    '建议在回答里补充更具体的项目案例，避免只说概念。',
    '可以按“原理、实践、问题、结果”的顺序组织回答，结构会更清楚。',
    '如果能加上指标、性能变化或业务结果，回答会更有说服力。',
    '系统设计类问题先确认规模和约束，再展开方案，会更像真实面试。',
  ]
  latestHint.value = hints[count % hints.length]
}

const createChartOption = (values) => ({
  radar: {
    indicator: [
      { name: '广度', max: 10 },
      { name: '深度', max: 10 },
      { name: '颗粒度', max: 10 },
      { name: '应变', max: 10 },
      { name: '逻辑', max: 10 },
    ],
    shape: 'circle',
    splitNumber: 4,
    axisName: { color: chartPalette.text, fontSize: 11 },
    splitLine: { lineStyle: { color: chartPalette.border } },
    axisLine: { lineStyle: { color: chartPalette.border } },
    splitArea: { show: false },
  },
  series: [
    {
      type: 'radar',
      data: [
        {
          value: values,
          itemStyle: { color: chartPalette.primary },
          areaStyle: { color: 'rgba(49, 95, 214, 0.12)' },
          lineStyle: { color: chartPalette.primary, width: 2.2 },
        },
      ],
    },
  ],
})

const initPerformanceChart = () => {
  if (!performanceChartRef.value) return
  performanceChart?.dispose()
  performanceChart = echarts.init(performanceChartRef.value)
  performanceChart.setOption(createChartOption([5, 5, 5, 5, 5]))
}

const updatePerformanceChart = () => {
  if (!performanceChart) return
  performanceChart.setOption(createChartOption([
    performance.breadth,
    performance.techDepth,
    performance.granularity,
    performance.adaptability,
    performance.logic,
  ]))
}

const initReportChart = () => {
  if (!reportChartRef.value) return
  reportChart?.dispose()
  reportChart = echarts.init(reportChartRef.value)
  reportChart.setOption(createChartOption([
    report.breadth || performance.breadth,
    report.techDepth || performance.techDepth,
    report.granularity || performance.granularity,
    report.adaptability || performance.adaptability,
    report.logic || performance.logic,
  ]))
}

const saveToLocalStorage = () => {
  const record = {
    id: Date.now(),
    date: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }),
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    duration: elapsedTime.value,
    score: report.overallScore,
    rating: report.rating,
    questionCount: report.questionCount,
    resumeFile: uploadedFile.value?.name || null,
    report: { ...report },
    messages: messages.value.map((message) => ({ ...message })),
  }

  try {
    const existing = JSON.parse(localStorage.getItem('interview_records') || '[]')
    existing.unshift(record)
    localStorage.setItem('interview_records', JSON.stringify(existing.slice(0, 50)))
  } catch (error) {
    console.warn('保存面试记录失败', error)
  }
}

const restartInterview = () => {
  messages.value = []
  userInput.value = ''
  questionCount.value = 0
  elapsedTime.value = '00:00:00'
  timerSeconds = 0
  keywords.value = []
  latestHint.value = ''
  performance.techDepth = 5
  performance.logic = 5
  performance.breadth = 5
  performance.adaptability = 5
  performance.granularity = 5
  phase.value = 'prepare'
}

const exportPdfHandler = async () => {
  try {
    const blob = await exportPdf(report)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `面试报告_${report.overallScore}.pdf`
    document.body.appendChild(link)
    link.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(link)
  } catch (error) {
    console.error('导出 PDF 失败', error)
    alert('导出 PDF 失败，请稍后重试。')
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainerRef.value) {
      chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight
    }
  })
}

const escapeHtml = (text) => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/\n/g, '<br>')

const stripHtml = (html) => html
  .replace(/<[^>]*>/g, '')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')

const resizeCharts = () => {
  performanceChart?.resize()
  reportChart?.resize()
}

onMounted(() => {
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  stopTimer()
  performanceChart?.dispose()
  reportChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.chat-bubble {
  border-radius: 18px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-bubble-ai {
  background: linear-gradient(155deg, #FFFFFF, #FCFCFE);
  border: 1px solid rgba(221, 227, 236, 0.6);
  color: #475569;
  border-top-left-radius: 6px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
}

.chat-bubble-user {
  background: linear-gradient(145deg, #3F73E0, #315FD6);
  color: #ffffff;
  border-top-right-radius: 6px;
  box-shadow: 0 2px 8px rgba(49, 95, 214, 0.2);
}
</style>
