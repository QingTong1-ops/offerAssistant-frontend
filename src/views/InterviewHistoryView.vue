<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-3xl">
          <span class="eyebrow">面试历史</span>
          <h1 class="mt-5 text-3xl font-bold text-surface-900 md:text-4xl">把每次模拟面试沉淀成连续记录，而不是一排零散卡片。</h1>
          <p class="mt-4 text-base leading-8 text-surface-600">
            这里会保留你的面试结果、分数和关键总结。整体改成更接近工作台的列表布局，方便查找、比较和继续复盘。
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <div class="relative">
            <input v-model="searchQuery" class="input-field w-[240px] pl-11" placeholder="搜索面试记录">
            <iconify-icon icon="mdi:magnify" class="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400"></iconify-icon>
          </div>
          <button class="btn-secondary px-4 py-2.5 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" @click="confirmClear">
            清空记录
          </button>
        </div>
      </div>

      <section v-if="interviews.length === 0" class="surface-panel mt-10 px-8 py-16 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700">
          <iconify-icon icon="mdi:clipboard-text-clock-outline" class="text-4xl"></iconify-icon>
        </div>
        <h2 class="mt-6 text-2xl font-bold text-surface-900">还没有面试记录</h2>
        <p class="mt-3 text-sm leading-6 text-surface-500">完成一次 AI 面试后，这里会自动保存结果，方便你持续复盘。</p>
        <router-link to="/ai-interview" class="btn-primary mt-6">
          开始 AI 面试
          <iconify-icon icon="mdi:arrow-right"></iconify-icon>
        </router-link>
      </section>

      <template v-else>
        <section class="metric-strip mt-8">
          <div class="metric-item">
            <p class="metric-label">面试总数</p>
            <p class="metric-value">{{ stats.total }}</p>
            <p class="mt-2 text-sm text-surface-500">已沉淀到记录页中的模拟面试次数。</p>
          </div>
          <div class="metric-item">
            <p class="metric-label">平均得分</p>
            <p class="metric-value">{{ stats.avgScore }}</p>
            <p class="mt-2 text-sm text-surface-500">建议和短板项一起看，别只盯一个数字。</p>
          </div>
          <div class="metric-item">
            <p class="metric-label">总回答题数</p>
            <p class="metric-value">{{ stats.totalQuestions }}</p>
            <p class="mt-2 text-sm text-surface-500">累计练习量有助于判断最近复盘是否足够稳定。</p>
          </div>
        </section>

        <section class="mt-10 rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
          <div class="flex items-center justify-between border-b border-surface-200 pb-5">
            <div>
              <p class="metric-label">记录列表</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">共 {{ filteredInterviews.length }} 条记录</h2>
            </div>
            <span class="info-tag">最高得分 {{ stats.maxScore }}</span>
          </div>

          <div class="pt-3">
            <article
              v-for="interview in filteredInterviews"
              :key="interview.id"
              class="list-row cursor-pointer rounded-[22px] px-3 py-4 transition-colors hover:bg-surface-50"
              @click="toggleDetail(interview.id)"
            >
              <div class="w-full">
                <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div class="flex gap-4">
                    <div class="mt-2 h-2.5 w-2.5 rounded-full" :class="getScoreDotClass(interview.score)"></div>
                    <div>
                      <h3 class="text-sm font-semibold text-surface-900">
                        {{ interview.resumeFile ? `基于简历：${interview.resumeFile}` : '通用技术面试' }}
                      </h3>
                      <p class="mt-1 text-sm text-surface-500">{{ interview.date }} {{ interview.time }} · {{ interview.duration }}</p>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-6 lg:justify-end">
                    <div class="min-w-[170px]">
                      <div class="flex items-center justify-between text-sm">
                        <span class="text-surface-500">得分</span>
                        <span :class="['font-semibold', getScoreTextClass(interview.score)]">{{ interview.score }}</span>
                      </div>
                      <div class="mt-2 h-2 rounded-full bg-surface-200">
                        <div class="h-2 rounded-full" :class="getScoreBarClass(interview.score)" :style="{ width: `${interview.score}%` }"></div>
                      </div>
                    </div>
                    <span class="info-tag">{{ interview.questionCount }} 题</span>
                    <span :class="['text-sm font-semibold', getScoreTextClass(interview.score)]">{{ interview.rating }}</span>
                    <iconify-icon
                      icon="mdi:chevron-down"
                      class="text-surface-400 transition-transform"
                      :class="expandedId === interview.id ? 'rotate-180' : ''"
                    ></iconify-icon>
                  </div>
                </div>

                <div v-if="expandedId === interview.id && interview.report" class="section-divider mt-5 pt-5" @click.stop>
                  <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <div>
                      <div class="rounded-[22px] bg-surface-100 px-5 py-5">
                        <p class="text-sm font-semibold text-surface-900">综合总结</p>
                        <p class="mt-3 text-sm leading-7 text-surface-600">{{ interview.report.summary }}</p>
                      </div>

                      <div class="mt-5 grid gap-6 lg:grid-cols-2">
                        <div>
                          <p class="text-sm font-semibold text-surface-900">突出优势</p>
                          <div class="mt-3">
                            <div v-for="item in interview.report.strengths || []" :key="item" class="list-row">
                              <div class="flex gap-3">
                                <iconify-icon icon="mdi:check-circle-outline" class="mt-1 text-secondary-600"></iconify-icon>
                                <p class="text-sm leading-7 text-surface-600">{{ item }}</p>
                              </div>
                            </div>
                            <p v-if="!(interview.report.strengths || []).length" class="text-sm text-surface-500">暂无优势标签。</p>
                          </div>
                        </div>

                        <div>
                          <p class="text-sm font-semibold text-surface-900">待提升点</p>
                          <div class="mt-3">
                            <div v-for="item in interview.report.weaknesses || []" :key="item" class="list-row">
                              <div class="flex gap-3">
                                <iconify-icon icon="mdi:alert-circle-outline" class="mt-1 text-accent-600"></iconify-icon>
                                <p class="text-sm leading-7 text-surface-600">{{ item }}</p>
                              </div>
                            </div>
                            <p v-if="!(interview.report.weaknesses || []).length" class="text-sm text-surface-500">暂无短板标签。</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <aside class="surface-subtle px-5 py-5">
                      <p class="text-sm font-semibold text-surface-900">关键词命中</p>
                      <div class="mt-4 flex flex-wrap gap-2">
                        <span
                          v-for="kw in interview.report.keywords || []"
                          :key="kw.text"
                          :class="['rounded-full px-3 py-1 text-xs font-medium', kw.hit ? 'bg-secondary-50 text-secondary-700' : 'bg-white text-surface-500']"
                        >
                          {{ kw.text }} {{ kw.hit ? '已覆盖' : '未覆盖' }}
                        </span>
                        <span v-if="!(interview.report.keywords || []).length" class="text-sm text-surface-500">暂无关键词数据。</span>
                      </div>

                      <div class="section-divider mt-5 pt-5">
                        <button class="btn-secondary w-full text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600" @click.stop="deleteRecord(interview.id)">
                          删除这条记录
                        </button>
                      </div>
                    </aside>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { deleteRecord as deleteRecordApi, getRecords } from '@/api/interview'

const searchQuery = ref('')
const expandedId = ref(null)
const interviews = ref([])

const loadLocalRecords = () => {
  try {
    const raw = localStorage.getItem('interview_records')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const mergeRecords = (backend, local) => {
  const seen = new Set(backend.map((item) => item.id))
  const result = [...backend]
  for (const item of local) {
    if (!seen.has(item.id)) {
      result.push(item)
      seen.add(item.id)
    }
  }
  result.sort((a, b) => {
    const da = a.created_at || a.date || ''
    const db = b.created_at || b.date || ''
    return db.localeCompare(da)
  })
  return result
}

const loadRecords = async () => {
  const localRecords = loadLocalRecords()
  try {
    const backendRecords = await getRecords()
    interviews.value = mergeRecords(backendRecords, localRecords)
  } catch {
    interviews.value = localRecords
  }
}

onMounted(loadRecords)

const stats = computed(() => {
  const scores = interviews.value.map((item) => item.overall_score ?? item.score ?? 0).filter((score) => score > 0)
  const totalQuestions = interviews.value.reduce((sum, item) => sum + (item.questionCount || item.report?.questionCount || 0), 0)
  return {
    total: interviews.value.length,
    avgScore: scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—',
    maxScore: scores.length ? Math.max(...scores) : '—',
    totalQuestions,
  }
})

const formatRecord = (record) => {
  const date = record.created_at
    ? new Date(record.created_at).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
    : record.date || ''
  const time = record.created_at
    ? new Date(record.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    : record.time || ''
  return {
    ...record,
    score: record.overall_score ?? record.score ?? 0,
    date,
    time,
    rating: record.rating || '待提升',
    questionCount: record.questionCount || record.report?.questionCount || 0,
    resumeFile: record.resume_file_name || record.resumeFile || null,
    report: record.report_json
      ? (typeof record.report_json === 'string' ? JSON.parse(record.report_json) : record.report_json)
      : record.report || null,
  }
}

const filteredInterviews = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const list = !query
    ? interviews.value
    : interviews.value.filter((item) => {
      const file = item.resume_file_name || item.resumeFile || ''
      const rating = item.rating || ''
      return file.toLowerCase().includes(query) || rating.includes(query) || String(item.created_at || '').includes(query)
    })
  return list.map(formatRecord)
})

const toggleDetail = (id) => {
  expandedId.value = expandedId.value === id ? null : id
}

const syncLocalStorage = () => {
  try {
    const existing = JSON.parse(localStorage.getItem('interview_records') || '[]')
    const keep = existing.filter((record) => interviews.value.some((item) => item.id === record.id))
    localStorage.setItem('interview_records', JSON.stringify(keep))
  } catch {}
}

const deleteRecord = async (id) => {
  try {
    await deleteRecordApi(id)
  } catch {}
  interviews.value = interviews.value.filter((item) => item.id !== id)
  syncLocalStorage()
  expandedId.value = null
}

const confirmClear = async () => {
  if (!window.confirm('确定要清空所有面试记录吗？此操作不可恢复。')) return
  for (const item of interviews.value) {
    try {
      await deleteRecordApi(item.id)
    } catch {}
  }
  interviews.value = []
  localStorage.removeItem('interview_records')
}

const getScoreTextClass = (score) => {
  if (score >= 80) return 'text-secondary-700'
  if (score >= 60) return 'text-accent-600'
  return 'text-rose-600'
}

const getScoreBarClass = (score) => {
  if (score >= 80) return 'bg-secondary-500'
  if (score >= 60) return 'bg-accent-500'
  return 'bg-rose-500'
}

const getScoreDotClass = (score) => {
  if (score >= 80) return 'bg-secondary-500'
  if (score >= 60) return 'bg-accent-500'
  return 'bg-rose-500'
}
</script>
