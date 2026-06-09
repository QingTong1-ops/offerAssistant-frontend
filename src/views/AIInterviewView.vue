<template>
  <div class="app-shell">
    <NavBar />

    <!-- ═══ ALL PHASES ═══ -->
    <Transition name="phase" mode="out-in">
      <!-- PREPARE -->
      <main v-if="phase === 'prepare'" key="prepare" class="page-shell py-10 md:py-14">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
          <!-- Left: intro -->
          <section class="max-w-3xl">
            <span class="eyebrow mb-3">AI 模拟面试</span>
            <h1 class="mt-2 text-3xl font-bold leading-tight text-surface-900 md:text-4xl" style="letter-spacing:-0.025em;">
              和 AI 面试官来一场<br class="hidden sm:block" />接近真实的对话练习
            </h1>
            <p class="mt-4 max-w-xl text-base leading-8 text-surface-600">
              上传简历获得围绕你项目经历的定制追问，或直接进入通用技术面试模式。
            </p>

            <div class="mt-8 grid gap-3 sm:grid-cols-3">
              <div v-for="item in prepareFlow" :key="item.title" class="group rounded-2xl border border-surface-200 bg-white p-5 transition-all duration-300 hover:shadow-lift hover:-translate-y-0.5">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110" :class="item.iconBg">
                  <Icon :icon="item.icon" :class="['text-xl', item.iconColor]" />
                </div>
                <p class="mt-3 text-sm font-semibold text-surface-900">{{ item.title }}</p>
                <p class="mt-1.5 text-xs leading-5 text-surface-500">{{ item.desc }}</p>
                <span class="info-tag mt-3 inline-block">{{ item.tag }}</span>
              </div>
            </div>
          </section>

          <!-- Right: upload card -->
          <section class="surface-panel overflow-hidden lg:sticky lg:top-28">
            <div class="flex items-center gap-3 border-b border-surface-200 px-6 py-5" style="background:linear-gradient(135deg,rgba(49,95,214,0.05),rgba(23,128,107,0.02));">
              <Icon icon="mdi:upload-outline" class="text-xl text-primary-500" />
              <div>
                <p class="text-sm font-semibold text-surface-900">准备区</p>
                <p class="text-xs text-surface-500">上传简历获得定制追问</p>
              </div>
            </div>

            <div class="px-6 py-6">
              <!-- Drop zone -->
              <div
                class="group relative cursor-pointer overflow-hidden rounded-[24px] border-2 border-dashed p-8 text-center transition-all duration-300"
                :class="isDragOver ? 'border-primary-400 bg-primary-50/80 scale-[1.02]' : 'border-surface-300 bg-surface-50 hover:border-primary-300 hover:bg-primary-50/30'"
                @dragover.prevent="isDragOver = true"
                @dragleave.prevent="isDragOver = false"
                @drop.prevent="handleDrop"
                @click="triggerFileInput"
              >
                <input ref="fileInputRef" type="file" accept=".pdf" class="hidden" @change="handleFileChange" />

                <template v-if="!uploadedFile">
                  <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm border border-surface-200 transition-transform duration-300 group-hover:scale-105">
                    <Icon icon="mdi:file-pdf-box" class="text-5xl text-rose-400" />
                  </div>
                  <p class="mt-5 text-sm font-semibold text-surface-900">拖拽 PDF 简历到这里</p>
                  <p class="mt-1 text-xs text-surface-500">或点击选择文件，建议 ≤ 10MB</p>
                </template>

                <template v-else>
                  <div class="flex items-center justify-between gap-4 rounded-2xl border border-surface-200 bg-white p-4 text-left shadow-sm">
                    <div class="flex items-center gap-4">
                      <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50">
                        <Icon icon="mdi:file-pdf-box" class="text-3xl text-rose-500" />
                      </div>
                      <div class="min-w-0">
                        <p class="text-sm font-semibold text-surface-900 truncate">{{ uploadedFile.name }}</p>
                        <p class="text-xs text-surface-500">{{ (uploadedFile.size / 1024).toFixed(1) }} KB</p>
                      </div>
                    </div>
                    <button class="shrink-0 rounded-full p-1 text-surface-400 transition-colors hover:bg-rose-50 hover:text-rose-500" @click.stop="clearFile">
                      <Icon icon="mdi:close-circle" class="text-2xl" />
                    </button>
                  </div>
                </template>
              </div>

              <!-- Parse status -->
              <div class="mt-4 min-h-[32px]">
                <div v-if="parseStatus === 'parsing'" class="flex items-center gap-2.5 rounded-2xl bg-primary-50 px-4 py-3">
                  <Icon icon="mdi:loading" class="animate-spin text-primary-600" />
                  <span class="text-sm text-primary-700">正在解析简历...</span>
                </div>
                <div v-else-if="parseStatus === 'done'" class="flex items-center gap-2.5 rounded-2xl bg-secondary-50 px-4 py-3">
                  <Icon icon="mdi:check-circle" class="text-secondary-600" />
                  <span class="text-sm text-secondary-700">解析完成，共 {{ resumePageCount }} 页</span>
                </div>
                <div v-else-if="parseStatus === 'error'" class="flex items-center gap-2.5 rounded-2xl bg-rose-50 px-4 py-3">
                  <Icon icon="mdi:alert-circle" class="text-rose-500" />
                  <span class="text-sm text-rose-600">{{ parseError }}</span>
                </div>
              </div>

              <div class="section-divider mt-5 pt-5 space-y-3">
                <button
                  class="btn-primary w-full justify-center py-3 text-base"
                  :disabled="parseStatus === 'parsing' || (uploadedFile && parseStatus !== 'done')"
                  @click="startInterview"
                >
                  <Icon icon="mdi:play" class="text-lg" />开始面试
                </button>
                <button v-if="uploadedFile" class="btn-secondary w-full justify-center" @click="clearFile">清空简历</button>
                <p class="text-center text-xs text-surface-400">
                  {{ uploadedFile ? 'AI 会优先围绕你的项目经历和技术栈追问' : '不上传也可直接进入通用技术面试模式' }}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <!-- INTERVIEWING -->
      <main v-else-if="phase === 'interviewing'" key="interviewing" class="page-shell py-6">
        <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] lg:h-[calc(100vh-120px)]">
          <!-- Chat area -->
          <section class="surface-panel flex min-h-[70vh] flex-col overflow-hidden">
            <!-- Chat header -->
            <div class="shrink-0 flex items-center justify-between gap-4 border-b border-surface-200 px-6 py-4" style="background:linear-gradient(180deg,rgba(255,255,255,1),rgba(250,251,254,0.8));">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50">
                  <Icon icon="mdi:robot-outline" class="text-xl text-primary-600" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-surface-900">AI 面试官</p>
                  <p class="text-xs text-surface-500">{{ interviewModeLabel }}</p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <div class="hidden sm:flex items-center gap-2 rounded-xl bg-surface-100 px-3 py-2">
                  <Icon icon="mdi:clock-outline" class="text-base text-surface-500" />
                  <span class="text-sm font-mono font-bold text-surface-700">{{ elapsedTime }}</span>
                </div>
                <button class="btn-tonal text-rose-600 !border-rose-200 hover:!bg-rose-50" @click="endInterview">
                  <Icon icon="mdi:stop-circle-outline" class="text-lg" />结束
                </button>
              </div>
            </div>

            <!-- Messages -->
            <div ref="chatContainerRef" class="flex-1 overflow-y-auto bg-surface-50/80 px-5 py-5 chat-scroll">
              <div class="mx-auto max-w-3xl space-y-5">
                <div
                  v-for="(msg, index) in messages"
                  :key="index"
                  :class="['flex gap-3', msg.isUser ? 'flex-row-reverse' : '']"
                >
                  <!-- Avatar -->
                  <div
                    :class="[
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm',
                      msg.isUser
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'border border-surface-200 bg-white text-primary-600 shadow-sm'
                    ]"
                  >
                    <Icon :icon="msg.isUser ? 'mdi:account' : 'mdi:robot-outline'" class="text-base" />
                  </div>
                  <!-- Bubble -->
                  <div
                    :class="[
                      'max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-7',
                      msg.isUser ? 'chat-bubble-user' : 'chat-bubble-ai'
                    ]"
                    v-html="msg.content"
                  ></div>
                </div>

                <!-- Thinking -->
                <div v-if="isThinking" class="flex items-start gap-3">
                  <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-surface-200 bg-white text-primary-600 shadow-sm">
                    <Icon icon="mdi:robot-outline" class="text-base" />
                  </div>
                  <div class="chat-bubble-ai flex items-center gap-1.5 rounded-2xl px-5 py-3.5">
                    <span class="thinking-dot h-2 w-2 rounded-full bg-surface-400"></span>
                    <span class="thinking-dot h-2 w-2 rounded-full bg-surface-400" style="animation-delay:0.15s"></span>
                    <span class="thinking-dot h-2 w-2 rounded-full bg-surface-400" style="animation-delay:0.3s"></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Input area -->
            <div class="shrink-0 border-t border-surface-200 bg-white px-5 py-4">
              <div class="mx-auto max-w-3xl">
                <div class="relative">
                  <textarea
                    v-model="userInput"
                    class="w-full resize-none rounded-2xl border border-surface-300 bg-surface-50 px-4 py-3 pr-28 text-sm leading-6 text-surface-800 placeholder:text-surface-400 outline-none transition-all duration-200 focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100"
                    rows="3"
                    placeholder="输入你的回答... Ctrl + Enter 发送"
                    :disabled="isThinking || isSending"
                    @keydown.ctrl.enter="sendMessage"
                  ></textarea>
                  <div class="absolute bottom-3 right-3 flex items-center gap-2">
                    <span class="hidden text-xs text-surface-400 sm:block">Ctrl+Enter</span>
                    <button
                      class="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
                      :disabled="isThinking || isSending || !userInput.trim()"
                      @click="sendMessage"
                    >
                      <Icon v-if="isSending" icon="mdi:loading" class="animate-spin text-base" />
                      <template v-else>发送</template>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Sidebar: Insights -->
          <aside class="surface-panel flex flex-col overflow-hidden">
            <div class="shrink-0 flex items-center gap-2.5 border-b border-surface-200 px-5 py-4" style="background:linear-gradient(135deg,rgba(49,95,214,0.04),rgba(23,128,107,0.02));">
              <Icon icon="mdi:lightbulb-on-outline" class="text-lg text-amber-500" />
              <p class="text-sm font-semibold text-surface-900">面试洞察</p>
            </div>
            <div class="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <!-- Radar -->
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400 mb-1">能力雷达</p>
                <div ref="performanceChartRef" class="h-48 w-full"></div>
              </div>

              <!-- Scores -->
              <div class="grid grid-cols-3 gap-2">
                <div class="rounded-xl bg-surface-50 p-3 text-center">
                  <p class="text-[10px] font-semibold uppercase text-surface-400">深度</p>
                  <p class="mt-1 text-lg font-bold text-primary-700">{{ performance.techDepth.toFixed(1) }}</p>
                </div>
                <div class="rounded-xl bg-surface-50 p-3 text-center">
                  <p class="text-[10px] font-semibold uppercase text-surface-400">逻辑</p>
                  <p class="mt-1 text-lg font-bold text-primary-700">{{ performance.logic.toFixed(1) }}</p>
                </div>
                <div class="rounded-xl bg-surface-100 p-3 text-center">
                  <p class="text-[10px] font-semibold uppercase text-surface-400">题数</p>
                  <p class="mt-1 text-lg font-bold text-surface-900">{{ questionCount }}</p>
                </div>
              </div>

              <!-- Keywords -->
              <div class="section-divider pt-4">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400 mb-3">关键词命中</p>
                <div v-if="keywords.length" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="kw in keywords"
                    :key="kw.text"
                    :class="['rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                      kw.hit ? 'bg-secondary-100 text-secondary-700 border border-secondary-200' : 'bg-surface-100 text-surface-400 border border-surface-200']"
                  >{{ kw.text }}</span>
                </div>
                <p v-else class="text-xs text-surface-400">开始回答后自动识别关键主题</p>
              </div>

              <!-- Progress -->
              <div class="section-divider pt-4">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">面试进度</p>
                  <span class="text-xs font-bold text-primary-700">{{ questionCount }}/15</span>
                </div>
                <div class="h-2 rounded-full bg-surface-200 overflow-hidden">
                  <div class="h-full rounded-full bg-primary-500 transition-all duration-500" :style="{ width: `${progressPercent}%` }"></div>
                </div>
              </div>

              <!-- Hint -->
              <div v-if="latestHint" class="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p class="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-1.5">
                  <Icon icon="mdi:lightbulb-on-outline" class="text-sm" />实时建议
                </p>
                <p class="text-xs leading-5 text-surface-600">{{ latestHint }}</p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <!-- GENERATING -->
      <main v-else-if="phase === 'generating'" key="generating" class="page-shell py-24">
        <div class="mx-auto max-w-lg text-center">
          <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary-50">
            <Icon icon="mdi:loading" class="animate-spin text-5xl text-primary-600" />
          </div>
          <h2 class="mt-8 text-2xl font-bold text-surface-900">正在生成面试报告</h2>
          <p class="mt-3 text-base leading-7 text-surface-500">
            AI 正在分析你的回答表现，从技术深度、表达逻辑、知识广度等维度综合评估...
          </p>
          <div class="mt-8 flex justify-center gap-1.5">
            <span class="thinking-dot h-2.5 w-2.5 rounded-full bg-primary-400"></span>
            <span class="thinking-dot h-2.5 w-2.5 rounded-full bg-primary-400" style="animation-delay:0.15s"></span>
            <span class="thinking-dot h-2.5 w-2.5 rounded-full bg-primary-400" style="animation-delay:0.3s"></span>
          </div>
        </div>
      </main>

      <!-- REPORT / DONE -->
      <main v-else key="done" class="page-shell py-10 md:py-12">
        <section class="overflow-hidden rounded-[32px] border border-surface-200 bg-white" style="box-shadow:0 4px 24px rgba(15,23,42,0.06);">
          <!-- Report header -->
          <div class="px-6 py-8 md:px-10 md:py-10" style="background:linear-gradient(135deg,rgba(49,95,214,0.04),rgba(23,128,107,0.02));">
            <div class="max-w-3xl">
              <span class="eyebrow mb-3">面试报告</span>
              <h1 class="mt-2 text-3xl font-bold text-surface-900 md:text-4xl" style="letter-spacing:-0.025em;">面试复盘报告已生成</h1>
              <p class="mt-3 text-base leading-8 text-surface-600">保留关键指标、维度图和行动建议，帮你判断这次练习值不值得继续沿同一方向准备。</p>
            </div>

            <div class="mt-8 grid gap-4 sm:grid-cols-3">
              <div class="rounded-2xl bg-white/80 border border-surface-200 p-5 backdrop-blur">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">综合得分</p>
                <p class="mt-2 text-3xl font-bold" :class="report.overallScore >= 80 ? 'text-secondary-600' : report.overallScore >= 65 ? 'text-amber-600' : 'text-rose-600'">{{ report.overallScore || 0 }}</p>
                <p class="mt-1 text-sm text-surface-500">技术深度·逻辑·表达</p>
              </div>
              <div class="rounded-2xl bg-white/80 border border-surface-200 p-5 backdrop-blur">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">结果评级</p>
                <p class="mt-2 text-3xl font-bold" :class="reportRatingClass">{{ report.rating || '待评估' }}</p>
                <p class="mt-1 text-sm text-surface-500">辅助复盘，不建议只看分数</p>
              </div>
              <div class="rounded-2xl bg-white/80 border border-surface-200 p-5 backdrop-blur">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">面试信息</p>
                <p class="mt-2 text-2xl font-bold text-surface-900">{{ report.questionCount || questionCount }} 题 · {{ elapsedTime }}</p>
                <p class="mt-1 text-sm text-surface-500">{{ uploadedFile ? '基于简历定制' : '通用模式' }}</p>
              </div>
            </div>
          </div>

          <!-- Report body -->
          <div class="px-6 py-8 md:px-10 md:py-10">
            <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>
                <h2 class="text-xl font-bold text-surface-900">能力维度与总结</h2>
                <div class="mt-4 rounded-2xl border border-surface-200 bg-white p-4">
                  <div ref="reportChartRef" class="h-60 w-full"></div>
                </div>
                <div class="mt-5 rounded-2xl border border-surface-200 bg-surface-50/60 p-5">
                  <p class="text-sm font-semibold text-surface-900">综合评价</p>
                  <p class="mt-2 text-sm leading-7 text-surface-600">
                    {{ report.summary || '报告生成时未拿到完整总结，建议继续完成下一轮模拟面试后再观察变化。' }}
                  </p>
                </div>
              </div>

              <aside class="surface-subtle rounded-2xl p-5">
                <p class="text-sm font-semibold text-surface-900">本次关键词</p>
                <div class="mt-4 flex flex-wrap gap-2">
                  <span
                    v-for="kw in report.keywords"
                    :key="kw.text"
                    :class="['rounded-full px-3 py-1.5 text-xs font-medium border',
                      kw.hit ? 'bg-secondary-50 text-secondary-700 border-secondary-200' : 'bg-white text-surface-400 border-surface-200']"
                  >{{ kw.text }} · {{ kw.hit ? '已命中' : '未覆盖' }}</span>
                  <span v-if="!report.keywords?.length" class="text-xs text-surface-400">暂无关键词数据</span>
                </div>
              </aside>
            </div>

            <!-- Strengths & Weaknesses -->
            <div class="section-divider mt-8 pt-8">
              <div class="grid gap-8 sm:grid-cols-2">
                <div>
                  <h2 class="text-lg font-bold text-surface-900 flex items-center gap-2">
                    <Icon icon="mdi:check-circle-outline" class="text-secondary-500" />突出优势
                  </h2>
                  <div class="mt-4 space-y-2">
                    <div v-for="item in report.strengths" :key="item" class="flex gap-3 rounded-xl border border-surface-200 bg-white p-3">
                      <Icon icon="mdi:check" class="mt-0.5 text-secondary-500 shrink-0" />
                      <p class="text-sm leading-6 text-surface-700">{{ item }}</p>
                    </div>
                    <p v-if="!report.strengths?.length" class="text-sm text-surface-400 px-3">继续练习可形成稳定优势标签</p>
                  </div>
                </div>
                <div>
                  <h2 class="text-lg font-bold text-surface-900 flex items-center gap-2">
                    <Icon icon="mdi:alert-circle-outline" class="text-amber-500" />待提升点
                  </h2>
                  <div class="mt-4 space-y-2">
                    <div v-for="item in report.weaknesses" :key="item" class="flex gap-3 rounded-xl border border-surface-200 bg-white p-3">
                      <Icon icon="mdi:arrow-up" class="mt-0.5 text-amber-500 shrink-0" />
                      <p class="text-sm leading-6 text-surface-700">{{ item }}</p>
                    </div>
                    <p v-if="!report.weaknesses?.length" class="text-sm text-surface-400 px-3">多轮练习后会逐步显现短板</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Suggestions -->
            <div class="section-divider mt-8 pt-8">
              <h2 class="text-lg font-bold text-surface-900 flex items-center gap-2">
                <Icon icon="mdi:lightbulb-on-outline" class="text-primary-500" />下一步建议
              </h2>
              <div class="mt-4 space-y-2">
                <div v-for="item in report.suggestions" :key="item" class="flex gap-3 rounded-xl border border-surface-200 bg-white p-3">
                  <Icon icon="mdi:chevron-right-circle" class="mt-0.5 text-primary-500 shrink-0" />
                  <p class="text-sm leading-6 text-surface-700">{{ item }}</p>
                </div>
                <p v-if="!report.suggestions?.length" class="text-sm text-surface-400 px-3">暂无结构化建议，先完成更多轮提问</p>
              </div>
            </div>

            <!-- Actions -->
            <div class="section-divider mt-8 flex flex-wrap gap-3 pt-6">
              <button class="btn-primary" @click="restartInterview">
                <Icon icon="mdi:refresh" class="text-lg" />再来一轮
              </button>
              <button class="btn-secondary" @click="exportPdfHandler">
                <Icon icon="mdi:file-pdf-box" class="text-lg" />导出 PDF
              </button>
              <router-link to="/interview-history" class="btn-secondary">
                <Icon icon="mdi:history" class="text-lg" />历史记录
              </router-link>
            </div>
          </div>
        </section>
      </main>
    </Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { exportPdf, parseResume, streamText } from '@/api/interview'

const chartPalette = { primary: '#315FD6', secondary: '#17806B', accent: '#D88D14', border: '#DDE3EC', text: '#64748B' }

const prepareFlow = [
  { title: '上传简历或直接开始', desc: '上传后问题围绕项目经历展开；没有简历也能直接练技术面。', tag: '准备', icon: 'mdi:file-document-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700' },
  { title: '在对话中连续作答', desc: '系统根据回答继续追问，而不是只给出静态题目。', tag: '过程', icon: 'mdi:message-processing-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700' },
  { title: '根据结果做有方向的复盘', desc: '报告输出得分、关键词和建议，便于继续改进。', tag: '复盘', icon: 'mdi:chart-box-outline', iconBg: 'bg-amber-50', iconColor: 'text-amber-600' },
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

const performance = reactive({ techDepth: 5, logic: 5, breadth: 5, adaptability: 5, granularity: 5 })
const keywords = ref([])
const latestHint = ref('')

const performanceChartRef = ref(null)
const reportChartRef = ref(null)
let performanceChart = null
let reportChart = null

const report = reactive({ overallScore: 0, rating: '待评估', techDepth: 5, logic: 5, breadth: 5, adaptability: 5, granularity: 5, summary: '', strengths: [], weaknesses: [], suggestions: [], keywords: [], questionCount: 0 })

const interviewModeLabel = computed(() => resumeText.value ? '基于简历定制追问' : '通用技术面试模式')
const progressPercent = computed(() => Math.min((questionCount.value / 15) * 100, 100))
const reportRatingClass = computed(() => {
  if (report.rating === '优秀') return 'text-secondary-700'
  if (report.rating === '良好') return 'text-amber-600'
  return 'text-rose-600'
})

const triggerFileInput = () => fileInputRef.value?.click()
const handleFileChange = (e) => { const f = e.target.files?.[0]; if (f) processFile(f) }
const handleDrop = (e) => { isDragOver.value = false; const f = e.dataTransfer.files?.[0]; if (f) processFile(f) }

const clearFile = () => {
  uploadedFile.value = null; parseStatus.value = 'idle'; parseError.value = ''
  resumeText.value = ''; resumePageCount.value = 0
  if (fileInputRef.value) fileInputRef.value.value = ''
}

const processFile = async (file) => {
  if (!file.name.toLowerCase().endsWith('.pdf')) { parseStatus.value = 'error'; parseError.value = '只支持 PDF 格式的简历文件。'; return }
  uploadedFile.value = file; parseStatus.value = 'parsing'; parseError.value = ''
  try {
    const data = await parseResume(file); resumeText.value = data.resume_text; resumePageCount.value = data.page_count; parseStatus.value = 'done'
  } catch (error) { parseStatus.value = 'error'; parseError.value = error.response?.data?.detail || error.message || '简历解析失败，请检查后端服务。' }
}

const startInterview = async () => {
  phase.value = 'interviewing'; startTimer(); await nextTick(); initPerformanceChart()
  isThinking.value = true
  try { await streamAIMessage('/interview/start', 'POST', { resume_text: resumeText.value }) }
  catch (error) { messages.value.push({ isUser: false, content: '抱歉，当前面试服务暂时不可用，请稍后重试。' }) }
  isThinking.value = false
}

const sendMessage = async () => {
  if (!userInput.value.trim() || isThinking.value || isSending.value) return
  const text = userInput.value.trim(); messages.value.push({ isUser: true, content: escapeHtml(text) })
  userInput.value = ''; questionCount.value += 1; scrollToBottom()
  isThinking.value = true; isSending.value = true
  const history = messages.value.map(m => ({ role: m.isUser ? 'user' : 'assistant', content: stripHtml(m.content) }))
  try { await streamAIMessage('/interview/chat', 'POST', { resume_text: resumeText.value, history: history.slice(0, -1), user_message: text }) }
  catch (error) { messages.value.push({ isUser: false, content: '抱歉，这一轮回答生成失败了，请稍后重试。' }) }
  isThinking.value = false; isSending.value = false; updatePerformanceScore()
}

const endInterview = async () => {
  if (messages.value.length === 0) { phase.value = 'prepare'; return }
  stopTimer(); phase.value = 'generating'
  const history = messages.value.map(m => ({ role: m.isUser ? 'user' : 'assistant', content: stripHtml(m.content) }))
  try {
    let jsonText = ''
    await streamText('/interview/end', 'POST', { resume_text: resumeText.value, history, resume_file_name: uploadedFile.value?.name || null }, (token) => { jsonText += token })
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/)
    if (jsonMatch) { const parsed = JSON.parse(jsonMatch[0]); Object.assign(report, parsed); report.questionCount = report.questionCount || questionCount.value }
  } catch (error) {
    report.overallScore = Math.round(((performance.techDepth + performance.logic) / 2) * 10)
    report.rating = report.overallScore >= 80 ? '优秀' : report.overallScore >= 65 ? '良好' : '待提升'
    report.summary = '报告生成失败，但本次面试已经完成。建议继续下一轮练习。'; report.questionCount = questionCount.value
  }
  phase.value = 'done'; await nextTick(); initReportChart(); saveToLocalStorage()
}

const streamAIMessage = async (url, method, body) => {
  const messageIndex = messages.value.length; messages.value.push({ isUser: false, content: '' }); scrollToBottom()
  await streamText(url, method, body, (token) => { messages.value[messageIndex].content += token; scrollToBottom() })
}

const startTimer = () => {
  timerSeconds = 0; timerInterval = setInterval(() => {
    timerSeconds += 1
    elapsedTime.value = `${String(Math.floor(timerSeconds/3600)).padStart(2,'0')}:${String(Math.floor((timerSeconds%3600)/60)).padStart(2,'0')}:${String(timerSeconds%60).padStart(2,'0')}`
  }, 1000)
}

const stopTimer = () => { if (timerInterval) clearInterval(timerInterval); timerInterval = null }

const updatePerformanceScore = () => {
  const c = questionCount.value
  performance.techDepth = Math.min(10, 4 + c * 0.3 + Math.random() * 0.5)
  performance.logic = Math.min(10, 4 + c * 0.25 + Math.random() * 0.5)
  performance.breadth = Math.min(10, 3.5 + c * 0.35 + Math.random() * 0.5)
  performance.adaptability = Math.min(10, 4.5 + c * 0.2 + Math.random() * 0.4)
  performance.granularity = Math.min(10, 4 + c * 0.28 + Math.random() * 0.5)
  updatePerformanceChart()
  const pool = ['分布式事务','高并发','缓存','消息队列','JVM','微服务','数据库索引','Redis','Spring Boot','Docker']
  if (c > 0 && c <= pool.length) keywords.value = pool.slice(0, Math.min(c+1,10)).map((t,i) => ({ text:t, hit:i<c }))
  const hints = ['建议补充更具体的项目案例，避免只说概念。','可以按"原理→实践→问题→结果"组织回答。','加上指标、性能变化或业务结果会更有说服力。','系统设计类问题先确认规模和约束再展开方案。']
  latestHint.value = hints[c % hints.length]
}

const createChartOption = (values) => ({
  radar: {
    indicator: [{ name:'广度',max:10 },{ name:'深度',max:10 },{ name:'颗粒度',max:10 },{ name:'应变',max:10 },{ name:'逻辑',max:10 }],
    shape:'circle', splitNumber:4, axisName:{ color:chartPalette.text, fontSize:11 },
    splitLine:{ lineStyle:{ color:chartPalette.border } }, axisLine:{ lineStyle:{ color:chartPalette.border } }, splitArea:{ show:false },
  },
  series:[{ type:'radar', data:[{ value:values, itemStyle:{ color:chartPalette.primary }, areaStyle:{ color:'rgba(49,95,214,0.12)' }, lineStyle:{ color:chartPalette.primary, width:2.2 } }] }],
})

const initPerformanceChart = () => { if(!performanceChartRef.value) return; performanceChart?.dispose(); performanceChart = echarts.init(performanceChartRef.value); performanceChart.setOption(createChartOption([5,5,5,5,5])) }
const updatePerformanceChart = () => { if(!performanceChart) return; performanceChart.setOption(createChartOption([performance.breadth, performance.techDepth, performance.granularity, performance.adaptability, performance.logic])) }
const initReportChart = () => { if(!reportChartRef.value) return; reportChart?.dispose(); reportChart = echarts.init(reportChartRef.value); reportChart.setOption(createChartOption([report.breadth||performance.breadth, report.techDepth||performance.techDepth, report.granularity||performance.granularity, report.adaptability||performance.adaptability, report.logic||performance.logic])) }

const saveToLocalStorage = () => {
  const record = { id:Date.now(), date:new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'}), time:new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}), duration:elapsedTime.value, score:report.overallScore, rating:report.rating, questionCount:report.questionCount, resumeFile:uploadedFile.value?.name||null, report:{...report}, messages:messages.value.map(m=>({...m})) }
  try { const existing = JSON.parse(localStorage.getItem('interview_records')||'[]'); existing.unshift(record); localStorage.setItem('interview_records', JSON.stringify(existing.slice(0,50))) }
  catch (error) { console.warn('保存面试记录失败', error) }
}

const restartInterview = () => {
  messages.value = []; userInput.value = ''; questionCount.value = 0; elapsedTime.value = '00:00:00'; timerSeconds = 0
  keywords.value = []; latestHint.value = ''
  performance.techDepth = 5; performance.logic = 5; performance.breadth = 5; performance.adaptability = 5; performance.granularity = 5
  phase.value = 'prepare'
}

const exportPdfHandler = async () => {
  try {
    const blob = await exportPdf(report); const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a'); link.href = url; link.download = `面试报告_${report.overallScore}.pdf`
    document.body.appendChild(link); link.click(); window.URL.revokeObjectURL(url); document.body.removeChild(link)
  } catch (error) { console.error('导出 PDF 失败', error); alert('导出 PDF 失败，请稍后重试。') }
}

const scrollToBottom = () => { nextTick(() => { if(chatContainerRef.value) chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight }) }

const escapeHtml = (text) => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>')
const stripHtml = (html) => html.replace(/<[^>]*>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')

const resizeCharts = () => { performanceChart?.resize(); reportChart?.resize() }

onMounted(() => { window.addEventListener('resize', resizeCharts) })
onUnmounted(() => { stopTimer(); performanceChart?.dispose(); reportChart?.dispose(); window.removeEventListener('resize', resizeCharts) })
</script>

<style scoped>
.chat-bubble-ai {
  background: linear-gradient(155deg, #FFFFFF, #FCFCFE);
  border: 1px solid rgba(221,227,236,0.6);
  color: #475569;
  border-top-left-radius: 6px;
  box-shadow: 0 1px 3px rgba(15,23,42,0.03);
}
.chat-bubble-user {
  background: linear-gradient(145deg, #3F73E0, #315FD6);
  color: #fff;
  border-top-right-radius: 6px;
  box-shadow: 0 2px 8px rgba(49,95,214,0.2);
}

.chat-scroll::-webkit-scrollbar { width: 4px; }
.chat-scroll::-webkit-scrollbar-track { background: transparent; }
.chat-scroll::-webkit-scrollbar-thumb { background: rgba(221,227,236,0.8); border-radius: 2px; }

.thinking-dot { animation: dotBounce 0.8s ease-in-out infinite; }
@keyframes dotBounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.3; }
  30% { transform: translateY(-6px); opacity: 1; }
}

.phase-enter-active { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.phase-leave-active { transition: all 0.2s ease-in; }
.phase-enter-from { opacity: 0; transform: translateY(12px); }
.phase-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
