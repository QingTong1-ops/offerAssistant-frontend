<template>
  <div class="min-h-screen bg-gray-50">
    <NavBar />
    <main class="max-w-[1440px] mx-auto px-8 py-10">
      <div class="space-y-6">
        <!-- 标题栏 -->
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold">面试历史记录</h1>
          <div class="flex items-center gap-4">
            <div class="relative">
              <input
                class="bg-white border border-gray-200 rounded-lg px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-[#165DFF]"
                placeholder="搜索面试记录..."
                v-model="searchQuery"
              />
              <iconify-icon class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" icon="mdi:magnify"></iconify-icon>
            </div>
            <button
              class="flex items-center gap-1 text-xs text-red-500 border border-red-100 bg-red-50 px-3 py-2 rounded hover:bg-red-100 transition-colors"
              @click="confirmClear"
            >
              <iconify-icon icon="mdi:trash-can-outline"></iconify-icon>
              清空记录
            </button>
          </div>
        </div>

        <!-- 统计卡片 -->
        <div class="grid grid-cols-4 gap-6">
          <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm text-gray-500">总面试次数</span>
              <iconify-icon class="text-[#165DFF] text-xl" icon="mdi:history"></iconify-icon>
            </div>
            <div class="text-3xl font-bold">{{ stats.total }}</div>
            <div class="text-xs text-gray-400 mt-1">近7天: {{ stats.recent }} 次</div>
          </div>
          <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm text-gray-500">平均得分</span>
              <iconify-icon class="text-[#165DFF] text-xl" icon="mdi:star"></iconify-icon>
            </div>
            <div class="text-3xl font-bold">{{ stats.avgScore }}</div>
            <div class="text-xs text-gray-400 mt-1">综合评分均值</div>
          </div>
          <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm text-gray-500">最高得分</span>
              <iconify-icon class="text-[#165DFF] text-xl" icon="mdi:trophy"></iconify-icon>
            </div>
            <div class="text-3xl font-bold">{{ stats.maxScore }}</div>
            <div class="text-xs text-gray-400 mt-1">历史最佳</div>
          </div>
          <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <span class="text-sm text-gray-500">总回答题数</span>
              <iconify-icon class="text-[#165DFF] text-xl" icon="mdi:comment-question"></iconify-icon>
            </div>
            <div class="text-3xl font-bold">{{ stats.totalQuestions }}</div>
            <div class="text-xs text-gray-400 mt-1">累计练习量</div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="interviews.length === 0" class="bg-white rounded-xl border border-gray-200 shadow-sm p-20 text-center">
          <iconify-icon class="text-6xl text-gray-200 mb-6" icon="mdi:clipboard-text-clock-outline"></iconify-icon>
          <h3 class="text-lg font-bold text-gray-400 mb-2">暂无面试记录</h3>
          <p class="text-sm text-gray-400 mb-6">去 AI 面试页完成一次面试，记录将自动保存在这里</p>
          <router-link
            to="/ai-interview"
            class="inline-block bg-[#165DFF] text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
          >
            开始 AI 面试
          </router-link>
        </div>

        <!-- 记录列表 -->
        <div v-else class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <span class="text-sm font-bold">面试记录列表</span>
              <span class="text-xs text-gray-400">共 {{ filteredInterviews.length }} 条记录</span>
            </div>
          </div>

          <div class="divide-y divide-gray-100">
            <div
              v-for="interview in filteredInterviews"
              :key="interview.id"
              class="interview-card p-6 cursor-pointer hover:bg-gray-50"
              @click="toggleDetail(interview.id)"
            >
              <!-- 摘要行 -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <div :class="['w-12 h-12 rounded-lg flex items-center justify-center', getScoreBg(interview.score)]">
                    <iconify-icon :class="['text-2xl', getScoreIconColor(interview.score)]" icon="mdi:account-tie"></iconify-icon>
                  </div>
                  <div>
                    <h3 class="font-bold text-gray-800">
                      {{ interview.resumeFile ? `基于简历: ${interview.resumeFile}` : '通用技术面试' }}
                    </h3>
                    <div class="text-xs text-gray-500 mt-0.5">{{ interview.date }} {{ interview.time }} · 时长 {{ interview.duration }}</div>
                  </div>
                </div>

                <div class="flex items-center gap-8">
                  <!-- 得分进度条 -->
                  <div class="min-w-[180px]">
                    <div class="flex items-center justify-between mb-1.5">
                      <span class="text-xs text-gray-500">综合得分</span>
                      <span :class="['text-lg font-bold', getScoreTextClass(interview.score)]">{{ interview.score }}</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-1.5">
                      <div :class="['h-1.5 rounded-full transition-all', getScoreBarClass(interview.score)]" :style="{ width: interview.score + '%' }"></div>
                    </div>
                  </div>

                  <!-- 数据列 -->
                  <div class="flex items-center gap-6">
                    <div class="text-center">
                      <div class="text-sm font-bold">{{ interview.questionCount }}</div>
                      <div class="text-xs text-gray-400">问题数</div>
                    </div>
                    <div class="text-center">
                      <div :class="['text-sm font-bold', getScoreTextClass(interview.score)]">{{ interview.rating }}</div>
                      <div class="text-xs text-gray-400">评级</div>
                    </div>
                    <iconify-icon
                      class="text-gray-400 text-xl transition-transform"
                      :class="expandedId === interview.id ? 'rotate-180' : ''"
                      icon="mdi:chevron-down"
                    ></iconify-icon>
                  </div>
                </div>
              </div>

              <!-- 展开详情 -->
              <div v-if="expandedId === interview.id && interview.report" class="mt-6 pt-6 border-t border-gray-100 space-y-4" @click.stop>
                <p class="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl leading-relaxed">{{ interview.report.summary }}</p>
                <div class="grid grid-cols-2 gap-6">
                  <div>
                    <h4 class="text-xs font-bold text-green-700 mb-2">✅ 突出优势</h4>
                    <ul class="space-y-1">
                      <li v-for="s in (interview.report.strengths || [])" :key="s" class="text-xs text-gray-600 flex items-start gap-1.5">
                        <iconify-icon class="text-green-500 shrink-0 mt-0.5" icon="mdi:check-circle"></iconify-icon>{{ s }}
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 class="text-xs font-bold text-red-600 mb-2">⚠️ 待提升点</h4>
                    <ul class="space-y-1">
                      <li v-for="w in (interview.report.weaknesses || [])" :key="w" class="text-xs text-gray-600 flex items-start gap-1.5">
                        <iconify-icon class="text-amber-500 shrink-0 mt-0.5" icon="mdi:alert-circle"></iconify-icon>{{ w }}
                      </li>
                    </ul>
                  </div>
                </div>
                <!-- 关键词 -->
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="kw in (interview.report.keywords || [])"
                    :key="kw.text"
                    :class="['px-2 py-1 text-[10px] rounded-full font-medium', kw.hit ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500']"
                  >{{ kw.text }} {{ kw.hit ? '✓' : '✗' }}</span>
                </div>
                <!-- 删除按钮 -->
                <div class="flex justify-end pt-2">
                  <button
                    class="text-xs text-red-400 hover:text-red-600 flex items-center gap-1"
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

// 从后端 API + localStorage 合并加载记录
const loadRecords = async () => {
  // 并行加载后端和本地记录
  const localRecords = loadLocalRecords()

  try {
    const backendRecords = await getRecords()
    // 合并去重：后端记录优先，localStorage 记录作为补充
    interviews.value = mergeRecords(backendRecords, localRecords)
  } catch {
    // 后端不可用时降级为 localStorage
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

// 合并后端与本地记录（按 id 去重）
const mergeRecords = (backend, local) => {
  const seen = new Set(backend.map(r => r.id))
  const result = [...backend]
  for (const r of local) {
    if (!seen.has(r.id)) {
      result.push(r)
      seen.add(r.id)
    }
  }
  // 按日期降序
  result.sort((a, b) => {
    const da = a.created_at || a.date || ''
    const db = b.created_at || b.date || ''
    return db.localeCompare(da)
  })
  return result
}

onMounted(loadRecords)

// 统计数据（兼容后端和本地字段）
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

// 展开/折叠
const toggleDetail = (id) => {
  expandedId.value = expandedId.value === id ? null : id
}

// 删除单条（后端 + 本地同步）
const deleteRecord = async (id) => {
  // 先调后端 API
  try {
    await deleteRecordApi(id)
  } catch {
    // 后端删除失败也继续清理本地（可能记录仅存在于本地）
  }
  // 清理本地
  interviews.value = interviews.value.filter(r => r.id !== id)
  syncLocalStorage()
  expandedId.value = null
}

// 清空全部
const confirmClear = async () => {
  if (!window.confirm('确定要清空所有面试记录吗？此操作不可恢复。')) return
  // 逐条调后端删除
  for (const r of interviews.value) {
    try { await deleteRecordApi(r.id) } catch {}
  }
  interviews.value = []
  localStorage.removeItem('interview_records')
}

// 同步当前列表回 localStorage（过滤掉后端记录，仅保留纯本地记录）
const syncLocalStorage = () => {
  try {
    const existing = JSON.parse(localStorage.getItem('interview_records') || '[]')
    const keep = existing.filter(r => interviews.value.some(i => i.id === r.id))
    localStorage.setItem('interview_records', JSON.stringify(keep))
  } catch {}
}

// 记录格式化（兼容后端字段和本地字段）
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

// 过滤后的记录（应用搜索 + 格式化）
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

// 样式辅助
const getScoreTextClass = (score) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-amber-600'
  return 'text-red-500'
}
const getScoreBarClass = (score) => {
  if (score >= 80) return 'bg-green-500'
  if (score >= 60) return 'bg-amber-500'
  return 'bg-red-400'
}
const getScoreBg = (score) => {
  if (score >= 80) return 'bg-green-100'
  if (score >= 60) return 'bg-amber-100'
  return 'bg-red-100'
}
const getScoreIconColor = (score) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-amber-600'
  return 'text-red-500'
}
</script>

<style scoped>
.interview-card {
  transition: all 0.2s ease;
}
.interview-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
</style>
