<template>
  <div class="min-h-screen bg-gray-50">
    <NavBar />

    <!-- ① 准备阶段：上传简历 + 开始面试 -->
    <main v-if="phase === 'prepare'" class="max-w-[800px] mx-auto px-8 py-16">
      <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 text-center">
        <div class="w-16 h-16 bg-[#165DFF] rounded-full flex items-center justify-center mx-auto mb-6">
          <iconify-icon class="text-3xl text-white" icon="mdi:robot"></iconify-icon>
        </div>
        <h1 class="text-2xl font-bold mb-2">AI 面试官</h1>
        <p class="text-sm text-gray-500 mb-10">上传你的 PDF 简历，AI 将根据你的经历进行个性化面试</p>

        <!-- PDF 上传区域 -->
        <div
          class="border-2 border-dashed rounded-xl p-10 mb-6 cursor-pointer transition-colors"
          :class="isDragOver ? 'border-[#165DFF] bg-blue-50' : 'border-gray-200 hover:border-[#165DFF] hover:bg-gray-50'"
          @dragover.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
          @drop.prevent="handleDrop"
          @click="triggerFileInput"
        >
          <input ref="fileInputRef" type="file" accept=".pdf" class="hidden" @change="handleFileChange" />

          <div v-if="!uploadedFile">
            <iconify-icon class="text-5xl text-gray-300 mb-4" icon="mdi:file-pdf-box"></iconify-icon>
            <p class="text-sm text-gray-500">拖拽 PDF 文件到此处，或<span class="text-[#165DFF] font-medium">点击选择文件</span></p>
            <p class="text-xs text-gray-400 mt-2">支持 PDF 格式，文件大小不超过 10MB</p>
          </div>

          <div v-else class="flex items-center justify-center gap-4">
            <iconify-icon class="text-4xl text-red-500" icon="mdi:file-pdf-box"></iconify-icon>
            <div class="text-left">
              <p class="text-sm font-medium text-gray-800">{{ uploadedFile.name }}</p>
              <p class="text-xs text-gray-400">{{ (uploadedFile.size / 1024).toFixed(1) }} KB</p>
            </div>
            <button
              class="ml-4 text-gray-400 hover:text-red-500 transition-colors"
              @click.stop="clearFile"
            >
              <iconify-icon icon="mdi:close-circle"></iconify-icon>
            </button>
          </div>
        </div>

        <!-- 解析状态 -->
        <div v-if="parseStatus === 'parsing'" class="flex items-center justify-center gap-2 text-sm text-gray-500 mb-6">
          <iconify-icon class="text-[#165DFF] animate-spin" icon="mdi:loading"></iconify-icon>
          正在解析简历...
        </div>
        <div v-if="parseStatus === 'done'" class="flex items-center justify-center gap-2 text-sm text-green-600 mb-6">
          <iconify-icon icon="mdi:check-circle"></iconify-icon>
          简历解析成功（共 {{ resumePageCount }} 页）
        </div>
        <div v-if="parseStatus === 'error'" class="flex items-center justify-center gap-2 text-sm text-red-500 mb-6">
          <iconify-icon icon="mdi:alert-circle"></iconify-icon>
          {{ parseError }}
        </div>

        <!-- 操作按钮 -->
        <div class="flex flex-col items-center gap-3">
          <button
            class="bg-[#165DFF] text-white px-10 py-3 rounded-xl text-sm font-bold shadow-md shadow-blue-100 hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            :disabled="parseStatus === 'parsing' || (uploadedFile && parseStatus !== 'done')"
            @click="startInterview"
          >
            <iconify-icon icon="mdi:play" class="mr-2"></iconify-icon>
            开始面试
          </button>
          <p v-if="!uploadedFile" class="text-xs text-gray-400">也可以不上传简历，进行通用技术面试</p>
        </div>
      </div>
    </main>

    <!-- ② 面试进行中 -->
    <main v-if="phase === 'interviewing'" class="max-w-[1200px] mx-auto px-8 py-8 grid grid-cols-12 gap-8" style="height: calc(100vh - 64px)">

      <!-- 左侧对话区 -->
      <div class="col-span-8 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <!-- 头部 -->
        <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-[#165DFF] rounded-full flex items-center justify-center text-white">
              <iconify-icon class="text-xl" icon="mdi:robot"></iconify-icon>
            </div>
            <div>
              <div class="text-sm font-bold">Offer指南针 AI 面试官</div>
              <div class="text-[10px] text-gray-400">
                {{ resumeText ? '基于简历定制面试' : '通用技术面试模式' }}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-right">
              <div class="text-xs font-mono">{{ elapsedTime }}</div>
              <div class="text-[10px] text-gray-400 uppercase tracking-widest">Elapsed Time</div>
            </div>
            <button
              class="bg-red-50 text-red-600 px-3 py-1.5 rounded text-xs font-bold border border-red-100 hover:bg-red-100 transition-colors"
              @click="endInterview"
            >
              结束面试
            </button>
          </div>
        </div>

        <!-- 消息列表 -->
        <div ref="chatContainerRef" class="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30">
          <div
            v-for="(msg, index) in messages"
            :key="index"
            :class="['flex items-start gap-3', msg.isUser ? 'flex-row-reverse' : '']"
          >
            <div :class="['w-8 h-8 shrink-0 rounded-full flex items-center justify-center', msg.isUser ? 'bg-[#165DFF] text-white' : 'bg-white border border-gray-200 text-[#165DFF]']">
              <iconify-icon :icon="msg.isUser ? 'mdi:account' : 'mdi:robot'"></iconify-icon>
            </div>
            <div :class="['p-4 text-sm max-w-[80%] leading-relaxed shadow-sm', msg.isUser ? 'chat-bubble-user' : 'chat-bubble-ai']" v-html="msg.content"></div>
          </div>

          <!-- AI 思考动画 -->
          <div v-if="isThinking" class="flex items-center gap-2 text-gray-400">
            <div class="w-8 h-8 shrink-0 rounded-full bg-white border border-gray-200 text-[#165DFF] flex items-center justify-center">
              <iconify-icon icon="mdi:robot"></iconify-icon>
            </div>
            <div class="chat-bubble-ai p-4 flex items-center gap-2">
              <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        </div>

        <!-- 输入区 -->
        <div class="p-6 border-t border-gray-100 bg-white shrink-0">
          <div class="relative">
            <textarea
              v-model="userInput"
              class="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 pr-32 text-sm focus:outline-none focus:ring-1 focus:ring-[#165DFF] min-h-[100px] resize-none"
              placeholder="在此输入你的回答..."
              :disabled="isThinking || isSending"
              @keydown.ctrl.enter="sendMessage"
            ></textarea>
            <div class="absolute right-4 bottom-4 flex items-center gap-2">
              <span class="text-[10px] text-gray-300">Ctrl+Enter 发送</span>
              <button
                class="bg-[#165DFF] text-white px-6 py-2 rounded-lg text-sm font-bold shadow-md shadow-blue-100 hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                :disabled="isThinking || isSending || !userInput.trim()"
                @click="sendMessage"
              >
                发送回答
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧评估区 -->
      <div class="col-span-4 space-y-4 overflow-y-auto">
        <!-- 雷达图 -->
        <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h4 class="text-sm font-bold mb-4">实时面试表现评分</h4>
          <div class="w-full h-48" ref="performanceChartRef"></div>
          <div class="grid grid-cols-2 gap-4 mt-4">
            <div class="text-center">
              <div class="text-[10px] text-gray-400 uppercase mb-1">技术深度</div>
              <div class="text-xl font-bold text-[#165DFF]">{{ performance.techDepth.toFixed(1) }}</div>
            </div>
            <div class="text-center">
              <div class="text-[10px] text-gray-400 uppercase mb-1">表达逻辑</div>
              <div class="text-xl font-bold text-[#165DFF]">{{ performance.logic.toFixed(1) }}</div>
            </div>
          </div>
        </div>

        <!-- 关键词捕获 -->
        <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h4 class="text-sm font-bold mb-3">关键词捕获</h4>
          <div v-if="keywords.length" class="flex flex-wrap gap-2">
            <span
              v-for="kw in keywords"
              :key="kw.text"
              :class="['px-2 py-1 text-[10px] rounded font-medium', kw.hit ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500']"
            >
              {{ kw.text }} {{ kw.hit ? '✓' : '' }}
            </span>
          </div>
          <p v-else class="text-xs text-gray-400">面试开始后将自动捕获关键词</p>
        </div>

        <!-- 问题进度 -->
        <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h4 class="text-sm font-bold mb-3">面试进度</h4>
          <div class="flex items-center justify-between text-sm">
            <span class="text-gray-500">已回答问题</span>
            <span class="font-bold text-[#165DFF]">{{ questionCount }} 题</span>
          </div>
          <div class="mt-3 w-full bg-gray-100 rounded-full h-2">
            <div class="h-2 bg-[#165DFF] rounded-full transition-all" :style="{ width: Math.min(questionCount / 15 * 100, 100) + '%' }"></div>
          </div>
          <p class="text-[10px] text-gray-400 mt-2">建议完成 10-15 道题获得更准确的评估</p>
        </div>

        <!-- 提示框 -->
        <div v-if="latestHint" class="bg-amber-50 rounded-xl p-5 border border-amber-100">
          <h4 class="text-sm font-bold text-amber-800 mb-2 flex items-center gap-2">
            <iconify-icon icon="mdi:lightbulb-on"></iconify-icon> 实时提示
          </h4>
          <p class="text-xs text-amber-700 leading-relaxed">{{ latestHint }}</p>
        </div>
      </div>
    </main>

    <!-- ③ 生成报告中 -->
    <main v-if="phase === 'generating'" class="max-w-[600px] mx-auto px-8 py-24 text-center">
      <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-12">
        <iconify-icon class="text-6xl text-[#165DFF] animate-spin mb-6" icon="mdi:loading"></iconify-icon>
        <h2 class="text-xl font-bold mb-2">正在生成面试报告...</h2>
        <p class="text-sm text-gray-400">AI 正在分析本次面试表现，请稍候</p>
      </div>
    </main>

    <!-- ④ 面试结束报告 -->
    <main v-if="phase === 'done'" class="max-w-[900px] mx-auto px-8 py-10">
      <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <!-- 报告头部 -->
        <div class="bg-gradient-to-r from-[#165DFF] to-blue-500 p-8 text-white">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-2xl font-bold mb-1">面试评估报告</h2>
              <p class="text-sm opacity-80">{{ new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) }}</p>
            </div>
            <div class="text-center">
              <div class="text-5xl font-bold">{{ report.overallScore }}</div>
              <div class="text-sm opacity-80 mt-1">综合得分</div>
            </div>
          </div>
        </div>

        <div class="p-8 space-y-8">
          <!-- 评级 + 时长 + 题数 -->
          <div class="grid grid-cols-3 gap-4">
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-xs text-gray-500 mb-1">综合评级</div>
              <div :class="['text-xl font-bold', report.rating === '优秀' ? 'text-green-600' : report.rating === '良好' ? 'text-amber-600' : 'text-red-500']">
                {{ report.rating }}
              </div>
            </div>
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-xs text-gray-500 mb-1">面试时长</div>
              <div class="text-xl font-bold text-gray-700">{{ elapsedTime }}</div>
            </div>
            <div class="bg-gray-50 rounded-xl p-4 text-center">
              <div class="text-xs text-gray-500 mb-1">回答问题</div>
              <div class="text-xl font-bold text-gray-700">{{ report.questionCount }} 题</div>
            </div>
          </div>

          <!-- 五维雷达 -->
          <div>
            <h3 class="text-sm font-bold mb-4">能力维度评分</h3>
            <div class="w-full h-56" ref="reportChartRef"></div>
          </div>

          <!-- 综合评价 -->
          <div>
            <h3 class="text-sm font-bold mb-3">综合评价</h3>
            <p class="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl">{{ report.summary }}</p>
          </div>

          <!-- 优势与不足 -->
          <div class="grid grid-cols-2 gap-6">
            <div>
              <h3 class="text-sm font-bold mb-3 text-green-700">✅ 突出优势</h3>
              <ul class="space-y-2">
                <li v-for="s in report.strengths" :key="s" class="text-xs text-gray-600 flex items-start gap-2">
                  <iconify-icon class="text-green-500 shrink-0 mt-0.5" icon="mdi:check-circle"></iconify-icon>
                  {{ s }}
                </li>
              </ul>
            </div>
            <div>
              <h3 class="text-sm font-bold mb-3 text-red-600">⚠️ 待提升点</h3>
              <ul class="space-y-2">
                <li v-for="w in report.weaknesses" :key="w" class="text-xs text-gray-600 flex items-start gap-2">
                  <iconify-icon class="text-amber-500 shrink-0 mt-0.5" icon="mdi:alert-circle"></iconify-icon>
                  {{ w }}
                </li>
              </ul>
            </div>
          </div>

          <!-- 改进建议 -->
          <div>
            <h3 class="text-sm font-bold mb-3">💡 改进建议</h3>
            <ul class="space-y-2">
              <li v-for="s in report.suggestions" :key="s" class="text-xs text-gray-600 flex items-start gap-2">
                <iconify-icon class="text-[#165DFF] shrink-0 mt-0.5" icon="mdi:lightbulb-on"></iconify-icon>
                {{ s }}
              </li>
            </ul>
          </div>

          <!-- 关键词 -->
          <div>
            <h3 class="text-sm font-bold mb-3">关键词命中情况</h3>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="kw in report.keywords"
                :key="kw.text"
                :class="['px-3 py-1 text-xs rounded-full font-medium', kw.hit ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500']"
              >
                {{ kw.text }} {{ kw.hit ? '✓' : '✗' }}
              </span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex flex-col gap-4 pt-4 border-t border-gray-100">
            <div class="flex gap-4">
              <button
                class="flex-1 bg-[#165DFF] text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors"
                @click="restartInterview"
              >
                <iconify-icon icon="mdi:refresh" class="mr-2"></iconify-icon>
                再次面试
              </button>
              <button
                class="flex-1 bg-green-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-green-700 transition-colors"
                @click="exportPdf"
              >
                <iconify-icon icon="mdi:file-pdf-box" class="mr-2"></iconify-icon>
                导出PDF报告
              </button>
            </div>
            <router-link
              to="/interview-history"
              class="w-full bg-gray-100 text-gray-700 py-3 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors text-center"
            >
              <iconify-icon icon="mdi:history" class="mr-2"></iconify-icon>
              查看历史记录
            </router-link>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import * as echarts from 'echarts'

// ──────────────────────────────
// 常量
// ──────────────────────────────
const API_BASE = 'http://localhost:8000'

// ──────────────────────────────
// 状态
// ──────────────────────────────
const phase = ref('prepare') // prepare | interviewing | generating | done

// 简历相关
const fileInputRef = ref(null)
const uploadedFile = ref(null)
const isDragOver = ref(false)
const parseStatus = ref('idle') // idle | parsing | done | error
const parseError = ref('')
const resumeText = ref('')
const resumePageCount = ref(0)

// 面试相关
const messages = ref([])
const userInput = ref('')
const isThinking = ref(false)
const isSending = ref(false)
const chatContainerRef = ref(null)
const questionCount = ref(0)

// 计时器
const elapsedTime = ref('00:00:00')
let timerSeconds = 0
let timerInterval = null

// 性能评分（实时更新）
const performance = reactive({ techDepth: 5.0, logic: 5.0, breadth: 5.0, adaptability: 5.0, granularity: 5.0 })
const keywords = ref([])
const latestHint = ref('')

// 图表
const performanceChartRef = ref(null)
const reportChartRef = ref(null)
let performanceChart = null
let reportChart = null

// 报告
const report = reactive({
  overallScore: 0,
  rating: '待提升',
  techDepth: 5, logic: 5, breadth: 5, adaptability: 5, granularity: 5,
  summary: '',
  strengths: [],
  weaknesses: [],
  suggestions: [],
  keywords: [],
  questionCount: 0
})

// ──────────────────────────────
// 文件处理
// ──────────────────────────────
const triggerFileInput = () => fileInputRef.value?.click()

const handleFileChange = (e) => {
  const file = e.target.files?.[0]
  if (file) processFile(file)
}

const handleDrop = (e) => {
  isDragOver.value = false
  const file = e.dataTransfer.files?.[0]
  if (file) processFile(file)
}

const clearFile = () => {
  uploadedFile.value = null
  parseStatus.value = 'idle'
  resumeText.value = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
}

const processFile = async (file) => {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    parseStatus.value = 'error'
    parseError.value = '只支持 PDF 格式的文件'
    return
  }
  uploadedFile.value = file
  parseStatus.value = 'parsing'
  parseError.value = ''

  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await fetch(`${API_BASE}/api/parse-resume`, { method: 'POST', body: formData })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || '解析失败')
    }
    const data = await res.json()
    resumeText.value = data.resume_text
    resumePageCount.value = data.page_count
    parseStatus.value = 'done'
  } catch (e) {
    parseStatus.value = 'error'
    parseError.value = e.message || '简历解析失败，请检查后端服务是否启动'
  }
}

// ──────────────────────────────
// 开始面试
// ──────────────────────────────
const startInterview = async () => {
  phase.value = 'interviewing'
  startTimer()

  await nextTick()
  initPerformanceChart()

  // 调用开场白接口
  isThinking.value = true
  await streamAIMessage(`${API_BASE}/api/interview/start`, 'POST', { resume_text: resumeText.value })
  isThinking.value = false
}

// ──────────────────────────────
// 发送用户消息
// ──────────────────────────────
const sendMessage = async () => {
  if (!userInput.value.trim() || isThinking.value || isSending.value) return

  const text = userInput.value.trim()
  messages.value.push({ isUser: true, content: escapeHtml(text) })
  userInput.value = ''
  questionCount.value++
  scrollToBottom()

  isThinking.value = true
  isSending.value = true

  // 构造历史记录
  const history = messages.value.map(m => ({
    role: m.isUser ? 'user' : 'assistant',
    content: stripHtml(m.content)
  }))

  await streamAIMessage(`${API_BASE}/api/interview/chat`, 'POST', {
    resume_text: resumeText.value,
    history: history.slice(0, -1), // 不包含刚加入的用户消息（已作为 user_message）
    user_message: text
  })

  isThinking.value = false
  isSending.value = false

  // 简单的实时评分模拟（实际可接入额外评分接口）
  updatePerformanceScore()
}

// ──────────────────────────────
// 结束面试
// ──────────────────────────────
const endInterview = async () => {
  if (messages.value.length === 0) {
    phase.value = 'prepare'
    return
  }

  stopTimer()
  phase.value = 'generating'

  const history = messages.value.map(m => ({
    role: m.isUser ? 'user' : 'assistant',
    content: stripHtml(m.content)
  }))

  try {
    let jsonText = ''
    await streamText(`${API_BASE}/api/interview/end`, 'POST', {
      resume_text: resumeText.value,
      history
    }, (token) => {
      jsonText += token
    })

    // 解析 JSON 报告
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      Object.assign(report, parsed)
      report.questionCount = report.questionCount || questionCount.value
    }
  } catch (e) {
    // 解析失败时使用评估数据填充
    report.overallScore = Math.round((performance.techDepth + performance.logic) / 2 * 10)
    report.rating = report.overallScore >= 80 ? '优秀' : report.overallScore >= 65 ? '良好' : '待提升'
    report.summary = '面试报告生成失败，但你已完成本次面试。'
    report.questionCount = questionCount.value
  }

  // 保存到 localStorage
  saveToLocalStorage()

  phase.value = 'done'
  await nextTick()
  initReportChart()
}

// ──────────────────────────────
// SSE 流式输出辅助
// ──────────────────────────────
const streamAIMessage = async (url, method, body) => {
  // 先添加一条空的 AI 消息占位
  const msgIndex = messages.value.length
  messages.value.push({ isUser: false, content: '' })
  scrollToBottom()

  await streamText(url, method, body, (token) => {
    messages.value[msgIndex].content += token
    scrollToBottom()
  })
}

const streamText = async (url, method, body, onToken) => {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  }
  if (method === 'POST' && body) {
    options.body = JSON.stringify(body)
  }
  // GET 请求时 url 已附带参数
  const response = await fetch(method === 'GET' ? url : url, options)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() // 保留不完整的行

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') return
        try {
          const parsed = JSON.parse(data)
          if (parsed.token) onToken(parsed.token)
        } catch {}
      }
    }
  }
}

// ──────────────────────────────
// 计时器
// ──────────────────────────────
const startTimer = () => {
  timerSeconds = 0
  timerInterval = setInterval(() => {
    timerSeconds++
    const h = Math.floor(timerSeconds / 3600)
    const m = Math.floor((timerSeconds % 3600) / 60)
    const s = timerSeconds % 60
    elapsedTime.value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }, 1000)
}

const stopTimer = () => {
  if (timerInterval) clearInterval(timerInterval)
  timerInterval = null
}

// ──────────────────────────────
// 实时评分（简化模拟）
// ──────────────────────────────
const updatePerformanceScore = () => {
  const q = questionCount.value
  performance.techDepth = Math.min(10, 4 + q * 0.3 + Math.random() * 0.5)
  performance.logic = Math.min(10, 4 + q * 0.25 + Math.random() * 0.5)
  performance.breadth = Math.min(10, 3.5 + q * 0.35 + Math.random() * 0.5)
  performance.adaptability = Math.min(10, 4.5 + q * 0.2 + Math.random() * 0.4)
  performance.granularity = Math.min(10, 4 + q * 0.28 + Math.random() * 0.5)

  updatePerformanceChart()

  // 模拟关键词捕获
  const kwPool = ['分布式事务', '高并发', '缓存', '消息队列', 'JVM', '微服务', '数据库索引', 'Redis', 'Spring Boot', 'Docker']
  if (q > 0 && q <= kwPool.length) {
    keywords.value = kwPool.slice(0, Math.min(q + 1, 10)).map((text, i) => ({
      text, hit: i < q
    }))
  }

  // 模拟提示
  const hints = [
    '建议在回答时补充具体的项目案例，更有说服力。',
    '可以尝试从"原理→实践→踩坑"三个层次展开回答。',
    '面试官倾向于追问具体的数据和指标，可以提前准备。',
    '回答系统设计问题时，注意先确认需求规模再展开设计。'
  ]
  latestHint.value = hints[q % hints.length]
}

// ──────────────────────────────
// 图表
// ──────────────────────────────
const chartOption = (values) => ({
  radar: {
    indicator: [
      { name: '硬核广度', max: 10 },
      { name: '底层深度', max: 10 },
      { name: '颗粒度', max: 10 },
      { name: '应变力', max: 10 },
      { name: '逻辑性', max: 10 }
    ],
    shape: 'circle',
    splitNumber: 3,
    axisName: { color: '#86909C', fontSize: 10 },
    splitLine: { lineStyle: { color: '#F2F3F5' } },
    splitArea: { show: false }
  },
  series: [{
    type: 'radar',
    data: [{
      value: values,
      name: '表现',
      itemStyle: { color: '#165DFF' },
      areaStyle: { opacity: 0.12 },
      lineStyle: { width: 2 }
    }]
  }]
})

const initPerformanceChart = () => {
  if (!performanceChartRef.value) return
  performanceChart = echarts.init(performanceChartRef.value)
  performanceChart.setOption(chartOption([5, 5, 5, 5, 5]))
}

const updatePerformanceChart = () => {
  if (!performanceChart) return
  performanceChart.setOption(chartOption([
    performance.breadth,
    performance.techDepth,
    performance.granularity,
    performance.adaptability,
    performance.logic
  ]))
}

const initReportChart = () => {
  if (!reportChartRef.value) return
  reportChart = echarts.init(reportChartRef.value)
  reportChart.setOption(chartOption([
    report.breadth || performance.breadth,
    report.techDepth || performance.techDepth,
    report.granularity || performance.granularity,
    report.adaptability || performance.adaptability,
    report.logic || performance.logic
  ]))
}

// ──────────────────────────────
// localStorage 存储
// ──────────────────────────────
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
    messages: messages.value.map(m => ({ ...m }))
  }

  try {
    const existing = JSON.parse(localStorage.getItem('interview_records') || '[]')
    existing.unshift(record)
    // 只保留最近 50 条
    localStorage.setItem('interview_records', JSON.stringify(existing.slice(0, 50)))
  } catch (e) {
    console.warn('保存面试记录失败', e)
  }
}

// ──────────────────────────────
// 重新面试
// ──────────────────────────────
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

// ──────────────────────────────
// 导出PDF报告
// ──────────────────────────────
const exportPdf = async () => {
  try {
    const response = await fetch(`${API_BASE}/api/interview/export-pdf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(report)
    })
    
    if (!response.ok) {
      throw new Error('导出PDF失败')
    }
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `面试报告_${report.overallScore}.pdf`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  } catch (e) {
    console.error('导出PDF失败', e)
    alert('导出PDF失败，请稍后重试')
  }
}

// ──────────────────────────────
// 工具函数
// ──────────────────────────────
const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainerRef.value) {
      chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight
    }
  })
}

const escapeHtml = (text) => {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
}

const stripHtml = (html) => {
  return html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
}

// ──────────────────────────────
// 生命周期
// ──────────────────────────────
onUnmounted(() => {
  stopTimer()
  if (performanceChart) performanceChart.dispose()
  if (reportChart) reportChart.dispose()
})
</script>

<style scoped>
.chat-bubble-ai {
  background-color: white;
  border: 1px solid #E5E6EB;
  border-radius: 0 12px 12px 12px;
}
.chat-bubble-user {
  background-color: #165DFF;
  color: white;
  border-radius: 12px 0 12px 12px;
}
</style>
