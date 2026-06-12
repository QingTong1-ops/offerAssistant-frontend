<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <h1 class="text-2xl font-bold leading-tight text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">学习路径</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">根据目标岗位生成优先级明确的学习计划。</p>
      </div>

      <section class="metric-strip mt-8">
        <div v-for="metric in overviewMetrics" :key="metric.label" class="metric-item">
          <p class="metric-label">{{ metric.label }}</p>
          <p class="metric-value">{{ metric.value }}</p>
          <p class="mt-2 text-sm text-surface-500">{{ metric.desc }}</p>
        </div>
      </section>

      <section class="mt-10 grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside class="space-y-5">
          <div class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">岗位方向</p>
            <div class="section-divider mt-4 pt-4">
              <button
                v-for="category in categories"
                :key="category.id"
                class="mb-3 flex w-full items-center gap-3 rounded-[20px] px-4 py-4 text-left transition-colors last:mb-0"
                :class="currentCategory === category.id ? 'bg-primary-50 text-primary-700' : 'bg-surface-50 text-surface-700 hover:bg-surface-100'"
                @click="currentCategory = category.id"
              >
                <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="category.iconBg">
                  <iconify-icon :icon="category.icon" :class="['text-xl', category.iconColor]"></iconify-icon>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold text-surface-900">{{ category.name }}</p>
                  <p class="mt-1 text-xs text-surface-500">{{ category.count }} 条路径</p>
                </div>
              </button>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">路径偏好</p>
            <div class="section-divider mt-4 pt-4">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学习目标</label>
                <select v-model="selectedGoal" class="select-field">
                  <option value="全部目标">全部目标</option>
                  <option value="求职冲刺">求职冲刺</option>
                  <option value="技能提升">技能提升</option>
                  <option value="岗位转向">岗位转向</option>
                </select>
              </div>
              <div class="mt-4">
                <label class="mb-2 block text-sm font-medium text-surface-700">计划周期</label>
                <select v-model="selectedDuration" class="select-field">
                  <option value="全部时长">全部时长</option>
                  <option value="1-6">1-6 周</option>
                  <option value="7-12">7-12 周</option>
                  <option value="13-18">13-18 周</option>
                  <option value="19-24">19-24 周</option>
                </select>
              </div>
            </div>
          </div>

          </aside>

        <div class="space-y-6">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">当前方向</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentCategoryName }}</h2>
                <p class="mt-2 text-sm leading-6 text-surface-500">AI 根据诊断报告为你生成的学习路径，点击任务可标记完成。</p>
              </div>
              <div class="flex flex-wrap gap-3">
                <button class="btn-secondary px-4 py-2.5" @click="openResourceModal">学习资源</button>
                <button class="btn-primary px-4 py-2.5" :disabled="generating" @click="handleGenerate">
                  {{ generating ? '生成中...' : (hasCurrentCategoryPaths ? '重新生成' : '生成新路径') }}
                </button>
              </div>
            </div>

            <div class="space-y-5 pt-6">
              <article
                v-for="roadmap in filteredRoadmaps"
                :key="roadmap.id"
                class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-5 py-5 transition-colors hover:border-primary-200 hover:bg-white cursor-pointer"
                @click="openPathDialog(roadmap)"
              >
                <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div class="max-w-2xl flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="text-lg font-semibold text-surface-900">{{ roadmap.title }}</h3>
                      <span class="info-tag">{{ roadmap.level }}</span>
                      <span class="info-tag">{{ roadmap.duration }}</span>
                      <span class="info-tag">{{ roadmap.goal }}</span>
                    </div>
                    <p class="mt-3 text-sm leading-7 text-surface-600">{{ roadmap.description }}</p>
                  </div>
                  <div class="min-w-[180px] lg:text-right">
                    <p class="metric-label">完成进度</p>
                    <p class="mt-2 text-2xl font-bold text-surface-900">{{ roadmap.isCompleted }}/{{ roadmap.totalTasks }}</p>
                    <p class="mt-2 text-sm text-surface-500">{{ roadmap.modules }} 个任务</p>
                  </div>
                </div>
                <div class="mt-4 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 text-xs text-surface-400">
                    <iconify-icon icon="mdi:information-outline" class="text-sm" />
                    <span>点击查看路径详情与任务列表</span>
                  </div>
                  <button
                    class="flex items-center gap-1 rounded-[14px] px-3 py-1.5 text-xs font-medium text-surface-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    title="删除路径"
                    @click.stop="handleDeletePath(roadmap)"
                  >
                    <iconify-icon icon="mdi:delete-outline" class="text-sm" />
                    删除
                  </button>
                </div>
              </article>

              <div v-if="!filteredRoadmaps.length && !loading" class="py-8 text-center">
                <p class="text-sm text-surface-500">当前筛选条件下没有匹配的学习路径。</p>
                <p class="mt-2 text-xs text-surface-400">可通过「求职诊断」生成个性化学习路径。</p>
              </div>

              <div v-if="loading" class="py-8 text-center">
                <p class="text-sm text-surface-500">加载中...</p>
              </div>
            </div>
          </section>

          <!-- 学习资源面板 -->
          <section v-if="resourceList.length" class="surface-panel px-6 py-6 md:px-8 md:py-8">
            <div>
              <p class="metric-label">学习资源</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">当前方向的推荐学习内容</h2>
            </div>
            <div class="mt-6">
              <div v-for="res in resourceList" :key="res.title" class="list-row">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-sm font-semibold text-surface-900">{{ res.title }}</p>
                    <span class="info-tag">{{ res.topic || res.direction }}</span>
                    <span v-if="res.resource_type" class="info-tag">{{ res.resource_type }}</span>
                  </div>
                  <p v-if="res.url" class="mt-2 text-xs text-primary-600 truncate">{{ res.url }}</p>
                </div>
              </div>
            </div>
          </section>

        </div>
      </section>
    </main>
  </div>

  <!-- AI 个性化资源推荐弹窗 -->
  <Teleport to="body">
    <div
      v-if="showResourceModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      @click.self="showResourceModal = false"
    >
      <div class="surface-panel mx-4 w-full max-w-xl px-6 py-8 max-h-[80vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-surface-900">AI 个性化学习资源推荐</h3>
          <button class="text-surface-400 hover:text-surface-600" @click="showResourceModal = false">
            <iconify-icon icon="mdi:close" class="text-xl"></iconify-icon>
          </button>
        </div>
        <p class="mt-2 text-sm leading-6 text-surface-500">基于你的最新诊断报告薄弱维度，AI 从资源库中推荐最匹配的学习内容。</p>

        <!-- 加载中 -->
        <div v-if="loadingResources" class="mt-6 py-10 text-center">
          <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-500"></iconify-icon>
          <p class="mt-3 text-sm text-surface-500">AI 正在为你筛选资源...</p>
        </div>

        <!-- 空状态 / 错误 -->
        <div v-else-if="!recommendedResources.length && !fallbackResources.length" class="mt-6 py-10 text-center">
          <iconify-icon icon="mdi:information-outline" class="text-3xl text-surface-300"></iconify-icon>
          <p class="mt-3 text-sm text-surface-500 whitespace-pre-line">{{ resourceError || '暂无推荐资源，请先完成求职诊断。' }}</p>
          <button class="btn-tonal mt-4" @click="openResourceModal">重新加载</button>
        </div>

        <!-- AI 推荐资源列表 -->
        <div v-else class="mt-5 space-y-3">
          <!-- 降级提示 -->
          <div v-if="!recommendedResources.length && fallbackResources.length" class="mb-4 rounded-[16px] bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            {{ resourceError }}
          </div>

          <template v-for="res in (recommendedResources.length ? recommendedResources : fallbackResources)" :key="res.id">
            <div class="rounded-[20px] border border-surface-200 bg-surface-50/70 px-5 py-4 transition-colors hover:bg-white">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-semibold text-surface-900">{{ res.title }}</h4>
              </div>
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <span class="info-tag">{{ res.direction }}</span>
                <span class="info-tag">{{ res.topic }}</span>
                <span v-if="res.resource_type" class="info-tag">{{ res.resource_type }}</span>
                <span v-if="res.cost" class="info-tag" :class="res.cost === '免费' ? 'bg-secondary-50 text-secondary-700' : ''">{{ res.cost }}</span>
                <span v-if="res.difficulty" class="info-tag">{{ res.difficulty }}</span>
              </div>
              <a
                v-if="res.url"
                :href="res.url"
                target="_blank"
                rel="noopener"
                class="mt-2 inline-block text-xs text-primary-600 break-all hover:underline"
              >{{ res.url }}</a>
            </div>
          </template>
        </div>

        <div class="mt-5 flex gap-3">
          <button class="btn-secondary flex-1 justify-center" @click="showResourceModal = false">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 路径详情弹窗 -->
  <Teleport to="body">
    <div
      v-if="showPathDialog && selectedPath"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      @click.self="closePathDialog"
    >
      <div class="mx-4 w-full max-w-2xl max-h-[85vh] flex flex-col bg-white shadow-2xl">
        <!-- 弹窗头部（固定） -->
        <div class="px-6 pt-6 pb-4 shrink-0 border-b border-surface-100">
          <div class="flex items-center justify-between gap-4">
            <h3 class="text-xl font-bold text-surface-900">{{ selectedPath.title }}</h3>
            <button class="shrink-0 rounded bg-surface-100 px-3 py-1.5 text-sm font-medium text-surface-600 transition-colors hover:bg-surface-200 hover:text-surface-800" @click="closePathDialog">关闭</button>
          </div>
          <div class="flex flex-wrap items-center gap-2 mt-2">
            <span class="info-tag">{{ selectedPath.level }}</span>
            <span class="info-tag">{{ selectedPath.duration }}</span>
            <span class="info-tag">{{ selectedPath.goal }}</span>
          </div>
          <p class="mt-2 text-sm leading-6 text-surface-500">{{ selectedPath.description }}</p>
        </div>

        <!-- 可滚动内容 -->
        <div class="overflow-y-auto flex-1">
          <div v-if="loadingPathDetail" class="py-16 text-center">
            <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-500"></iconify-icon>
            <p class="mt-3 text-sm text-surface-500">加载路径详情...</p>
          </div>

          <template v-if="!loadingPathDetail">
          <!-- 进度概览 -->
          <div class="mt-5 mx-6 bg-surface-50 border border-surface-200 px-5 py-4">
            <div class="flex items-center gap-6">
              <div>
                <p class="text-xs text-surface-500">完成进度</p>
                <p class="mt-1 text-2xl font-bold text-surface-900">{{ selectedPath.tasks?.filter(t => t.is_completed).length || 0 }}/{{ selectedPath.totalTasks }}</p>
              </div>
              <div>
                <p class="text-xs text-surface-500">任务总数</p>
                <p class="mt-1 text-2xl font-bold text-surface-900">{{ selectedPath.modules }} 个</p>
              </div>
              <div>
                <p class="text-xs text-surface-500">计划周期</p>
                <p class="mt-1 text-2xl font-bold text-surface-900">{{ selectedPath.duration }}</p>
              </div>
            </div>
          </div>

          <!-- 任务列表 -->
          <div class="mt-5 px-6">
            <p class="text-sm font-semibold text-surface-900">任务列表 ({{ selectedPath.tasks?.length || 0 }} 项)</p>
            <div v-if="selectedPath.tasks?.length" class="mt-3 space-y-2">
              <div
                v-for="(task, idx) in selectedPath.tasks"
                :key="task.id"
                class="group flex items-center gap-3 px-3 py-2.5 transition-colors border"
                :class="task.is_completed ? 'bg-secondary-50/60 border-surface-200' : 'hover:bg-surface-100 cursor-pointer border-transparent'"
                @click.stop="!task.is_completed && handleCompleteTask(selectedPath.id, task.id)"
              >
                <div
                  class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
                  :class="task.is_completed ? 'border-secondary-500 bg-secondary-500' : 'border-surface-300 group-hover:border-primary-400'"
                >
                  <iconify-icon v-if="task.is_completed" icon="mdi:check" class="text-xs text-white"></iconify-icon>
                  <span v-else class="text-[11px] text-surface-400 group-hover:text-primary-500">{{ idx + 1 }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <span class="text-sm" :class="task.is_completed ? 'text-surface-400 line-through' : 'text-surface-700'">
                    {{ task.title }}
                  </span>
                  <p v-if="task.description" class="mt-0.5 text-xs text-surface-400">{{ task.description }}</p>
                  <p v-if="task.resource_ids" class="mt-1 text-xs text-primary-500">
                    <iconify-icon icon="mdi:link-variant" class="text-xs mr-0.5 inline"></iconify-icon>
                    关联资源: {{ task.resource_ids }}
                  </p>
                </div>
                <span v-if="task.week" class="ml-auto text-xs text-surface-400 shrink-0">第{{ task.week }}周</span>
                <span v-if="!task.is_completed" class="hidden items-center gap-1 text-[11px] text-primary-500 shrink-0 group-hover:flex">
                  <iconify-icon icon="mdi:gesture-tap" class="text-xs"></iconify-icon>
                  点击标记完成
                </span>
              </div>
            </div>
            <div v-else class="mt-3 py-8 text-center text-sm text-surface-400">
              暂无任务数据
            </div>
          </div>

          <!-- 弹窗底部 -->
          <div class="mt-5 flex items-center justify-between border-t border-surface-200 px-6 py-4">
            <p class="text-sm text-surface-500">
              <span class="font-medium text-surface-700">AI 生成</span>
              · 最近更新 {{ selectedPath.updateTime }}
            </p>
          </div>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listPaths, getPath, completeTask, deletePath, generatePath, listResources, recommendResources } from '@/api/learningPath'
import { listReports } from '@/api/diagnosis'

const currentCategory = ref(1)
const selectedGoal = ref('全部目标')
const selectedDuration = ref('全部时长')
const loading = ref(false)
const diagnosisDirection = ref('后端')  // 从最新诊断报告里取 target_position 推导方向
const diagnosisReports = ref([])        // 所有诊断报告缓存，用于按方向匹配生成
const generating = ref(false)
const resourceList = ref([])
const recommendedResources = ref([])
const showPathDialog = ref(false)
const selectedPath = ref(null)
const showResourceModal = ref(false)
const loadingResources = ref(false)
const loadingPathDetail = ref(false)

/** 将 getPath API 返回的路径详情转为弹窗/列表使用的结构 */
const mapPathDetail = (p) => ({
  id: p.id,
  title: p.title,
  description: p.description || '',
  level: p.path_type === 'main' ? '主路径' : '备选',
  duration: `${p.total_weeks || 4} 周`,
  totalWeeks: p.total_weeks || 4,
  goal: p.path_type === 'main' ? '求职冲刺' : '技能提升',
  modules: p.tasks ? p.tasks.length : 0,
  tasks: (p.tasks || []).map(t => ({
    id: t.id,
    week: t.week_number,
    title: t.title,
    description: t.description,
    is_completed: t.is_completed,
    resource_ids: t.resource_ids || '',
  })),
  updateTime: p.created_at ? p.created_at.slice(0, 10) : '',
  totalTasks: p.tasks ? p.tasks.length : 0,
})

const openPathDialog = async (roadmap) => {
  showPathDialog.value = true
  selectedPath.value = roadmap
  loadingPathDetail.value = true
  try {
    const res = await getPath(roadmap.id)
    if (res.code === 0 && res.data) {
      selectedPath.value = mapPathDetail(res.data)
    }
  } catch { /* ignore */ } finally {
    loadingPathDetail.value = false
  }
}

const closePathDialog = () => {
  showPathDialog.value = false
  selectedPath.value = null
}

const categories = ref([
  { id: 1, name: '后端开发', icon: 'mdi:server-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 0 },
  { id: 2, name: '前端开发', icon: 'mdi:code-braces', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 0 },
  { id: 3, name: '算法工程', icon: 'mdi:brain', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 0 },
  { id: 4, name: '运维测试', icon: 'mdi:test-tube', iconBg: 'bg-rose-50', iconColor: 'text-rose-600', count: 0 },
])

const apiPaths = ref([])

  /** 从路径自身标题/描述检测岗位方向（每条路径独立分类，不会互相干扰） */
  const detectPathCategory = (p) => {
    const text = [p.title, p.description].filter(Boolean).join(" ")
    return mapDirectionToCat(text)
  }

const roadmaps = computed(() => {
  if (apiPaths.value.length) {
    return apiPaths.value.map(p => ({
      id: p.id,
      categoryId: detectPathCategory(p),
      title: p.title,
      description: p.description || '',
      level: p.path_type === 'main' ? '主路径' : '备选',
      duration: `${p.total_weeks || 4} 周`,
      totalWeeks: p.total_weeks || 4,
      goal: p.path_type === 'main' ? '求职冲刺' : '技能提升',
      modules: p.tasks ? p.tasks.length : 0,
      tasks: p.tasks || [],
      updateTime: p.created_at ? p.created_at.slice(0, 10) : '',
      isCompleted: p.tasks ? p.tasks.filter(t => t.is_completed).length : 0,
      totalTasks: p.tasks ? p.tasks.length : 0,
    }))
  }
  return []
})

function mapDirectionToCat(dir) {
  // 诊断记录 target_position → 学习路径分类
  // 后端开发工程师 → 后端开发 / 前端开发工程师 → 前端开发 / 算法工程师 → 算法工程 / 测试开发工程师 → 运维测试
  const d = (dir || '')
  if (d.includes('后端')) return 1
  if (d.includes('前端')) return 2
  if (d.includes('算法')) return 3
  if (d.includes('测试') || d.includes('运维')) return 4
  return 1 // 默认后端
}

const currentCategoryName = computed(() => categories.value.find((item) => item.id === currentCategory.value)?.name || '全部方向')

const categoryRoadmaps = computed(() => {
  if (!roadmaps.value.length) return []
  return roadmaps.value.filter((item) => item.categoryId === currentCategory.value)
})

/** 当前所选岗位方向是否已有学习路径 */
const hasCurrentCategoryPaths = computed(() => categoryRoadmaps.value.length > 0)

const filteredRoadmaps = computed(() => {
  if (!categoryRoadmaps.value.length) return []
  return categoryRoadmaps.value.filter((item) => {
    const matchesGoal = selectedGoal.value === '全部目标' || item.goal === selectedGoal.value
    const matchesDuration = selectedDuration.value === '全部时长' || (() => {
      const [min, max] = selectedDuration.value.split('-').map(Number)
      return item.totalWeeks >= min && item.totalWeeks <= max
    })()
    return matchesGoal && matchesDuration
  })
})

const overviewMetrics = computed(() => {
  const list = categoryRoadmaps.value
  const completedCount = list.reduce((sum, r) => sum + r.isCompleted, 0)
  const totalCount = list.reduce((sum, r) => sum + r.totalTasks, 0)
  return [
    { label: '当前方向路径数', value: `${list.length} 条`, desc: '基于诊断报告 AI 生成的学习路径。' },
    { label: '任务完成', value: totalCount ? `${completedCount}/${totalCount}` : '0', desc: '当前方向下已完成的学习任务。' },
    { label: '已生成路径', value: `${roadmaps.value.length} 条`, desc: '累计 AI 为你生成的学习计划。' },
  ]
})

// 更新分类计数
function updateCategoryCounts() {
  categories.value.forEach(cat => {
    cat.count = roadmaps.value.filter(r => r.categoryId === cat.id).length
  })
}


// 加载路径列表
const loadData = async () => {
  loading.value = true
  try {
    const [pathRes, diagRes] = await Promise.all([
      listPaths(),
      listReports(),
    ])
    if (pathRes.code === 0 && pathRes.data) {
      apiPaths.value = pathRes.data
      // 从最新诊断报告的 target_position 推导岗位方向
      if (diagRes.code === 0 && diagRes.data?.length) {
        diagnosisReports.value = diagRes.data
        diagnosisDirection.value = diagRes.data[0].target_position || '后端'
        // 自动选中对应分类
        currentCategory.value = mapDirectionToCat(diagnosisDirection.value)
      }
      updateCategoryCounts()
    }
  } catch {
    apiPaths.value = []
  } finally {
    loading.value = false
  }
}

// 标记任务完成
const handleCompleteTask = async (pathId, taskId) => {
  try {
    const res = await completeTask(pathId, taskId)
    if (res.code === 0) {
      try {
        const detail = await getPath(pathId)
        if (detail.code === 0 && detail.data) {
          const mapped = mapPathDetail(detail.data)
          if (showPathDialog.value && selectedPath.value?.id === pathId) {
            selectedPath.value = mapped
          }
          const idx = apiPaths.value.findIndex(p => p.id === pathId)
          if (idx !== -1) apiPaths.value[idx] = detail.data
        }
      } catch { /* ignore */ }
      updateCategoryCounts()
    }
  } catch { /* ignore */ }
}

// 删除路径
const handleDeletePath = async (roadmap) => {
  if (!confirm('确定要删除这条学习路径吗？')) return
  try {
    const res = await deletePath(roadmap.id)
    if (res.code === 0) {
      if (showPathDialog.value && selectedPath.value?.id === roadmap.id) {
        closePathDialog()
      }
      const idx = apiPaths.value.findIndex(p => p.id === roadmap.id)
      if (idx !== -1) apiPaths.value.splice(idx, 1)
      updateCategoryCounts()
    }
  } catch { /* ignore */ }
}

/** 根据侧边栏分类找到匹配的诊断报告（用于按方向生成路径） */
const findReportForCategory = (catId) => {
  return diagnosisReports.value.find(r => mapDirectionToCat(r.target_position) === catId)
}

// 生成新路径（优先匹配当前岗位方向的诊断报告）
const handleGenerate = async () => {
  generating.value = true
  try {
    // 找匹配当前侧边栏方向的诊断报告，确定方向后再生成
    const matchedReport = findReportForCategory(currentCategory.value)
    const res = await generatePath(matchedReport?.id)
    if (res.code === 0) {
      await loadData()
    } else {
      // 后端独立提交每条路径，可能部分已保存，刷新列表检查
      await loadData()
      alert(res.message || '生成失败，请先完成求职诊断')
    }
  } catch (err) {
    // 超时或网络错误 — 后端可能仍在处理，刷新列表并给出明确提示
    await loadData()
    const isTimeout = err?.code === 'ECONNABORTED'
    alert(isTimeout
      ? 'AI 生成耗时较长，正在后台处理中，请稍后刷新页面查看。'
      : '路径生成失败，请先完成求职诊断')
  } finally {
    generating.value = false
  }
}

// 加载学习资源（按当前方向筛选）
const loadResources = async () => {
  const directionMap = { 1: '后端', 2: '前端', 3: '算法', 4: '运维测试' }
  const direction = directionMap[currentCategory.value] || ''
  try {
    const res = await listResources({ direction: direction || undefined })
    if (res.code === 0 && res.data) {
      resourceList.value = res.data
    }
  } catch {
    resourceList.value = []
  }
}

// 加载全部学习资源（不筛选方向，作为最终降级）
const loadAllResources = async () => {
  try {
    const res = await listResources()
    if (res.code === 0 && res.data) {
      resourceList.value = res.data
    }
  } catch {
    resourceList.value = []
  }
}

// 加载推荐资源
const loadRecommendResources = async () => {
  try {
    const res = await recommendResources()
    if (res.code === 0 && res.data) {
      recommendedResources.value = res.data
    }
  } catch {
    recommendedResources.value = []
  }
}

// 打开学习资源推荐弹窗
const resourceError = ref('')
const fallbackResources = ref([])  // AI 推荐为空时的降级资源列表
const openResourceModal = async () => {
  showResourceModal.value = true
  loadingResources.value = true
  resourceError.value = ''
  fallbackResources.value = []
  recommendedResources.value = []
  try {
    const res = await recommendResources()
    console.log('[学习资源] AI推荐响应:', JSON.stringify({ code: res.code, msg: res.message, len: res.data?.length }))
    if (res.code === 0) {
      recommendedResources.value = res.data || []
      if (!res.data?.length) {
        // 后端返回空：降级加载当前方向全部资源
        resourceError.value = 'AI 未找到匹配的薄弱维度，以下为当前方向全部可用资源。'
        await loadResources()
        console.log('[学习资源] 降级-方向筛选:', resourceList.value.length, '条')
        // 如果方向筛选也为空，再次降级：不加筛选加载全部资源
        if (!resourceList.value.length) {
          await loadAllResources()
          console.log('[学习资源] 二次降级-全部资源:', resourceList.value.length, '条')
        }
        fallbackResources.value = resourceList.value
      }
    } else {
      recommendedResources.value = []
      resourceError.value = res.message || '资源推荐失败，请稍后重试'
    }
  } catch (err) {
    console.error('[学习资源] 请求异常:', err)
    recommendedResources.value = []
    resourceError.value = '请求超时或网络异常，请稍后重试'
  } finally {
    loadingResources.value = false
  }
}

onMounted(() => {
  loadData()
  loadRecommendResources()
})
</script>
