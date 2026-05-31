<template>
  <div class="min-h-screen bg-surface-50">
    <NavBar />
    <main class="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div class="space-y-8">
        <!-- 标题栏 -->
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-surface-900">面试历史记录</h1>
            <p class="text-sm text-surface-400 mt-1">查看和管理你的面试记录</p>
          </div>
          <div class="flex items-center gap-3">
            <div class="relative">
              <input
                class="bg-white border border-surface-200 rounded-lg pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-100 transition-colors"
                placeholder="搜索面试记录..."
                v-model="searchQuery"
              />
              <iconify-icon class="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400" icon="mdi:magnify"></iconify-icon>
            </div>
            <button
              class="flex items-center gap-1 text-xs text-rose-500 border border-rose-100 bg-rose-50 px-3 py-2 rounded-lg hover:bg-rose-100 transition-colors"
              @click="confirmClear"
            >
              <iconify-icon icon="mdi:trash-can-outline"></iconify-icon>
              清空
            </button>
          </div>
        </div>

        <!-- 统计行（内联，不用卡片） -->
        <div class="flex items-center gap-8 py-5 px-6 bg-white rounded-2xl border border-surface-100">
          <div class="flex items-center gap-3">
            <iconify-icon class="text-primary-500 text-xl" icon="mdi:history"></iconify-icon>
            <div>
              <div class="text-2xl font-bold text-surface-900">{{ stats.total }}</div>
              <div class="text-xs text-surface-400">总面试次数</div>
            </div>
          </div>
          <div class="w-px h-10 bg-surface-100"></div>
          <div class="flex items-center gap-3">
            <iconify-icon class="text-amber-500 text-xl" icon="mdi:star"></iconify-icon>
            <div>
              <div class="text-2xl font-bold text-surface-900">{{ stats.avgScore }}</div>
              <div class="text-xs text-surface-400">平均得分</div>
            </div>
          </div>
          <div class="w-px h-10 bg-surface-100"></div>
          <div class="flex items-center gap-3">
            <iconify-icon class="text-emerald-500 text-xl" icon="mdi:trophy"></iconify-icon>
            <div>
              <div class="text-2xl font-bold text-surface-900">{{ stats.maxScore }}</div>
              <div class="text-xs text-surface-400">最高得分</div>
            </div>
          </div>
          <div class="w-px h-10 bg-surface-100"></div>
          <div class="flex items-center gap-3">
            <iconify-icon class="text-primary-400 text-xl" icon="mdi:comment-question"></iconify-icon>
            <div>
              <div class="text-2xl font-bold text-surface-900">{{ stats.totalQuestions }}</div>
              <div class="text-xs text-surface-400">总回答题数</div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="interviews.length === 0" class="py-20 text-center">
          <iconify-icon class="text-6xl text-surface-200 mb-5" icon="mdi:clipboard-text-clock-outline"></iconify-icon>
          <h3 class="text-lg font-semibold text-surface-400 mb-2">暂无面试记录</h3>
          <p class="text-sm text-surface-300 mb-8">去 AI 面试页完成一次面试，记录将自动保存在这里</p>
          <router-link
            to="/ai-interview"
            class="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors"
          >
            开始 AI 面试
            <iconify-icon icon="mdi:arrow-right" class="text-lg"></iconify-icon>
          </router-link>
        </div>

        <!-- 记录列表 -->
        <div v-else class="bg-white rounded-2xl border border-surface-100 overflow-hidden">
          <div class="px-6 py-3.5 border-b border-surface-100 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-sm font-semibold text-surface-800">面试记录</span>
              <span class="text-xs text-surface-400">共 {{ filteredInterviews.length }} 条</span>
            </div>
          </div>

          <div class="divide-y divide-surface-100">
            <div
              v-for="interview in filteredInterviews"
              :key="interview.id"
              class="px-6 py-4 cursor-pointer hover:bg-surface-50 transition-colors"
              @click="toggleDetail(interview.id)"
            >
              <!-- 摘要行 -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4 min-w-0">
                  <div class="w-2 h-2 rounded-full shrink-0"
                    :class="interview.score >= 80 ? 'bg-emerald-500' : interview.score >= 60 ? 'bg-amber-500' : 'bg-rose-400'"
                  ></div>
                  <div class="min-w-0">
                    <h3 class="font-semibold text-surface-800 text-sm truncate">
                      {{ interview.resumeFile ? `基于简历: ${interview.resumeFile}` : '通用技术面试' }}
                    </h3>
                    <div class="text-xs text-surface-400 mt-0.5">{{ interview.date }} {{ interview.time }} · {{ interview.duration }}</div>
                  </div>
                </div>

                <div class="flex items-center gap-8 shrink-0">
                  <div class="min-w-[160px]">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-xs text-surface-400">得分</span>
                      <span :class="['text-base font-bold', getScoreTextClass(interview.score)]">{{ interview.score }}</span>
                    </div>
                    <div class="w-full bg-surface-100 rounded-full h-1.5">
                      <div :class="['h-1.5 rounded-full transition-all', getScoreBarClass(interview.score)]" :style="{ width: interview.score + '%' }"></div>
                    </div>
                  </div>

                  <div class="flex items-center gap-5 text-center">
                    <div>
                      <div class="text-sm font-semibold text-surface-700">{{ interview.questionCount }}</div>
                      <div class="text-xs text-surface-400">问题数</div>
                    </div>
                    <div>
                      <div :class="['text-sm font-semibold', getScoreTextClass(interview.score)]">{{ interview.rating }}</div>
                      <div class="text-xs text-surface-400">评级</div>
                    </div>
                    <iconify-icon
                      class="text-surface-400 text-lg transition-transform"
                      :class="expandedId === interview.id ? 'rotate-180' : ''"
                      icon="mdi:chevron-down"
                    ></iconify-icon>
                  </div>
                </div>
              </div>

              <!-- 展开详情 -->
              <div v-if="expandedId === interview.id && interview.report" class="mt-5 pt-5 border-t border-surface-100 space-y-4" @click.stop>
                <p class="text-sm text-surface-600 bg-surface-50 p-4 rounded-xl leading-relaxed">{{ interview.report.summary }}</p>
                <div class="grid grid-cols-2 gap-6">
                  <div>
                    <h4 class="text-xs font-semibold text-emerald-700 mb-2 uppercase tracking-wide">优势</h4>
                    <ul class="space-y-1">
                      <li v-for="s in (interview.report.strengths || [])" :key="s" class="text-xs text-surface-600 flex items-start gap-1.5">
                        <iconify-icon class="text-emerald-500 shrink-0 mt-0.5" icon="mdi:check-circle"></iconify-icon>{{ s }}
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 class="text-xs font-semibold text-rose-600 mb-2 uppercase tracking-wide">待提升</h4>
                    <ul class="space-y-1">
                      <li v-for="w in (interview.report.weaknesses || [])" :key="w" class="text-xs text-surface-600 flex items-start gap-1.5">
                        <iconify-icon class="text-amber-500 shrink-0 mt-0.5" icon="mdi:alert-circle"></iconify-icon>{{ w }}
                      </li>
                    </ul>
                  </div>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="kw in (interview.report.keywords || [])"
                    :key="kw.text"
                    :class="['px-2.5 py-1 text-[11px] rounded-full font-medium', kw.hit ? 'bg-emerald-50 text-emerald-600' : 'bg-surface-100 text-surface-400']"
                  >{{ kw.text }} {{ kw.hit ? '✓' : '✗' }}</span>
                </div>
                <div class="flex justify-end pt-1">
                  <button
                    class="text-xs text-rose-400 hover:text-rose-600 flex items-center gap-1 transition-colors"
                    @click.stop="deleteRecord(interview.id)"
                  >
                    <iconify-icon icon="mdi:trash-can-outline"></iconify-icon>
                    删除此记录
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { getRecords, deleteRecord as deleteRecordApi } from '@/api/interview'

const searchQuery = ref('')
const expandedId = ref(null)
const interviews = ref([])

const loadRecords = async () => {
  const localRecords = loadLocalRecords()
  try {
    const backendRecords = await getRecords()
    interviews.value = mergeRecords(backendRecords, localRecords)
  } catch {
    interviews.value = localRecords
  }
}

const loadLocalRecords = () => {
  try {
    const raw = localStorage.getItem('interview_records')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const mergeRecords = (backend, local) => {
  const seen = new Set(backend.map(r => r.id))
  const result = [...backend]
  for (const r of local) {
    if (!seen.has(r.id)) {
      result.push(r)
      seen.add(r.id)
    }
  }
  result.sort((a, b) => {
    const da = a.created_at || a.date || ''
    const db = b.created_at || b.date || ''
    return db.localeCompare(da)
  })
  return result
}

onMounted(loadRecords)

const stats = computed(() => {
  const total = interviews.value.length
  const now = new Date()
  const sevenDaysAgo = new Date(now - 7 * 24 * 3600 * 1000)
  const recent = interviews.value.filter(r => {
    const dateVal = r.created_at ? new Date(r.created_at) : new Date(r.id)
    return dateVal >= sevenDaysAgo
  }).length
  const scores = interviews.value.map(r => r.overall_score ?? r.score ?? 0).filter(s => s > 0)
  const avgScore = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—'
  const maxScore = scores.length ? Math.max(...scores) : '—'
  const totalQuestions = interviews.value.reduce((sum, r) => sum + (r.questionCount || r.report?.questionCount || 0), 0)
  return { total, recent, avgScore, maxScore, totalQuestions }
})

const toggleDetail = (id) => {
  expandedId.value = expandedId.value === id ? null : id
}

const deleteRecord = async (id) => {
  try {
    await deleteRecordApi(id)
  } catch {}
  interviews.value = interviews.value.filter(r => r.id !== id)
  syncLocalStorage()
  expandedId.value = null
}

const confirmClear = async () => {
  if (!window.confirm('确定要清空所有面试记录吗？此操作不可恢复。')) return
  for (const r of interviews.value) {
    try { await deleteRecordApi(r.id) } catch {}
  }
  interviews.value = []
  localStorage.removeItem('interview_records')
}

const syncLocalStorage = () => {
  try {
    const existing = JSON.parse(localStorage.getItem('interview_records') || '[]')
    const keep = existing.filter(r => interviews.value.some(i => i.id === r.id))
    localStorage.setItem('interview_records', JSON.stringify(keep))
  } catch {}
}

const formatRecord = (r) => {
  const dateStr = r.created_at
    ? new Date(r.created_at).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
    : r.date || ''
  const timeStr = r.created_at
    ? new Date(r.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    : r.time || ''
  return {
    ...r,
    score: r.overall_score ?? r.score ?? 0,
    date: dateStr,
    time: timeStr,
    rating: r.rating || '待提升',
    questionCount: r.questionCount || (r.report?.questionCount ?? 0),
    resumeFile: r.resume_file_name || r.resumeFile || null,
    report: r.report_json ? (typeof r.report_json === 'string' ? JSON.parse(r.report_json) : r.report_json) : r.report || null,
    messages: r.messages || null,
  }
}

const filteredInterviews = computed(() => {
  const raw = searchQuery.value
    ? interviews.value.filter(r => {
        const q = searchQuery.value.toLowerCase()
        const file = r.resume_file_name || r.resumeFile || ''
        const rating = r.rating || ''
        return file.toLowerCase().includes(q) || rating.includes(q) || (r.created_at || '').includes(q)
      })
    : interviews.value
  return raw.map(formatRecord)
})

const getScoreTextClass = (score) => {
  if (score >= 80) return 'text-emerald-600'
  if (score >= 60) return 'text-amber-600'
  return 'text-rose-500'
}
const getScoreBarClass = (score) => {
  if (score >= 80) return 'bg-emerald-500'
  if (score >= 60) return 'bg-amber-500'
  return 'bg-rose-400'
}
</script>
