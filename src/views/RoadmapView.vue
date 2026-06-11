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
                  <option value="1-3 个月">1-3 个月</option>
                  <option value="3-6 个月">3-6 个月</option>
                  <option value="6-12 个月">6-12 个月</option>
                </select>
              </div>
            </div>
          </div>

          <!-- 推荐学习资源 -->
          <div class="surface-panel px-5 py-5">
            <div class="flex items-center justify-between">
              <p class="text-sm font-semibold text-surface-900">推荐资源</p>
              <button class="text-xs text-primary-600 hover:text-primary-700" @click="loadRecommendResources">刷新</button>
            </div>
            <div class="section-divider mt-4 pt-4">
              <div v-if="recommendedResources.length" class="space-y-3">
                <div v-for="res in recommendedResources" :key="res.title" class="rounded-xl bg-surface-50 px-3 py-3">
                  <p class="text-sm font-medium text-surface-800">{{ res.title }}</p>
                  <p class="mt-1 text-xs text-surface-500">{{ res.direction }} · {{ res.topic }}</p>
                </div>
              </div>
              <p v-else class="text-xs text-surface-400">暂无推荐，完成诊断后可获取个性化推荐。</p>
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
                <button class="btn-secondary px-4 py-2.5" @click="loadResources">学习资源</button>
                <button class="btn-primary px-4 py-2.5" :disabled="generating" @click="handleGenerate">
                  {{ generating ? '生成中...' : '生成新路径' }}
                </button>
              </div>
            </div>

            <div class="space-y-5 pt-6">
              <article
                v-for="roadmap in filteredRoadmaps"
                :key="roadmap.id"
                class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-5 py-5 transition-colors hover:border-primary-200 hover:bg-white"
              >
                <!-- 头部：可点击折叠/展开 -->
                <div
                  class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between cursor-pointer select-none"
                  @click="toggleExpandRoadmap(roadmap.id)"
                >
                  <div class="max-w-2xl flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <iconify-icon
                        :icon="expandedRoadmaps[roadmap.id] ? 'mdi:chevron-down' : 'mdi:chevron-right'"
                        class="text-surface-400 shrink-0"
                      />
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

                <!-- 可折叠内容：任务列表 + 详情 -->
                <div v-if="expandedRoadmaps[roadmap.id]" class="section-divider mt-5 pt-5">
                  <div class="space-y-2">
                    <div
                      v-for="task in roadmap.tasks"
                      :key="task.id"
                      class="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors"
                      :class="task.is_completed ? 'bg-secondary-50/60' : 'hover:bg-surface-100 cursor-pointer'"
                      @click="!task.is_completed && handleCompleteTask(roadmap.id, task.id)"
                    >
                      <div
                        class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
                        :class="task.is_completed ? 'border-secondary-500 bg-secondary-500' : 'border-surface-300'"
                      >
                        <iconify-icon v-if="task.is_completed" icon="mdi:check" class="text-xs text-white"></iconify-icon>
                      </div>
                      <span class="text-sm" :class="task.is_completed ? 'text-surface-400 line-through' : 'text-surface-700'">
                        {{ task.title }}
                      </span>
                      <span v-if="task.week" class="ml-auto text-xs text-surface-400">第{{ task.week }}周</span>
                    </div>
                  </div>

                  <!-- 路径详情（内联） -->
                  <div v-if="pathDetailMap[roadmap.id]" class="mt-5 rounded-[20px] bg-white border border-surface-200 px-5 py-5">
                    <div class="flex items-center justify-between">
                      <p class="text-sm font-semibold text-surface-900">路径详情</p>
                      <button class="text-xs text-surface-400 hover:text-surface-600" @click.stop="pathDetailMap[roadmap.id] = null">关闭</button>
                    </div>
                    <p class="mt-2 text-sm leading-6 text-surface-600">{{ pathDetailMap[roadmap.id].description }}</p>
                    <div class="mt-4">
                      <p class="text-sm font-medium text-surface-700">任务分解 ({{ pathDetailMap[roadmap.id].tasks?.length || 0 }} 项)</p>
                      <div class="mt-2 space-y-2">
                        <div
                          v-for="task in pathDetailMap[roadmap.id].tasks"
                          :key="task.id"
                          class="flex items-center gap-3 rounded-xl bg-surface-50 px-4 py-3"
                        >
                          <div
                            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2"
                            :class="task.is_completed ? 'border-secondary-500 bg-secondary-500' : 'border-surface-300'"
                          >
                            <iconify-icon v-if="task.is_completed" icon="mdi:check" class="text-xs text-white"></iconify-icon>
                          </div>
                          <div class="flex-1">
                            <p class="text-sm" :class="task.is_completed ? 'text-surface-400 line-through' : 'text-surface-800'">{{ task.title }}</p>
                            <p v-if="task.description" class="mt-0.5 text-xs text-surface-400">{{ task.description }}</p>
                          </div>
                          <span v-if="task.week" class="text-xs text-surface-400">第{{ task.week }}周</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p class="text-sm text-surface-500">
                      <span class="font-medium text-surface-700">AI 生成</span>
                      · 最近更新 {{ roadmap.updateTime }}
                    </p>
                    <button class="btn-tonal" @click.stop="handleViewDetailInline(roadmap.id)">查看详情</button>
                  </div>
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
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listPaths, getPath, completeTask, generatePath, listResources, recommendResources } from '@/api/learningPath'

const currentCategory = ref(1)
const selectedGoal = ref('全部目标')
const selectedDuration = ref('全部时长')
const loading = ref(false)
const generating = ref(false)
const pathDetail = ref(null)
const resourceList = ref([])
const recommendedResources = ref([])
const expandedRoadmaps = reactive({})
const pathDetailMap = reactive({})

const toggleExpandRoadmap = (roadmapId) => {
  if (expandedRoadmaps[roadmapId]) {
    expandedRoadmaps[roadmapId] = false
  } else {
    expandedRoadmaps[roadmapId] = true
  }
}

const handleViewDetailInline = async (pathId) => {
  try {
    const res = await getPath(pathId)
    if (res.code === 0 && res.data) {
      pathDetailMap[pathId] = res.data
    }
  } catch {
    // ignore
  }
}

const categories = ref([
  { id: 1, name: '后端开发', icon: 'mdi:server-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 0 },
  { id: 2, name: '前端开发', icon: 'mdi:code-braces', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 0 },
  { id: 3, name: '算法工程', icon: 'mdi:brain', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 0 },
  { id: 4, name: '通用', icon: 'mdi:book-open-variant', iconBg: 'bg-surface-100', iconColor: 'text-surface-700', count: 0 },
])

const apiPaths = ref([])

const roadmaps = computed(() => {
  if (apiPaths.value.length) {
    return apiPaths.value.map(p => ({
      id: p.id,
      categoryId: mapDirectionToCat(p.direction || '后端'),
      title: p.title,
      description: p.description || '',
      level: p.path_type === 'main' ? '主路径' : '备选',
      duration: `${p.total_weeks || 4} 周`,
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
  if (dir?.includes('后端')) return 1
  if (dir?.includes('前端')) return 2
  if (dir?.includes('算法')) return 3
  return 4
}

const currentCategoryName = computed(() => categories.value.find((item) => item.id === currentCategory.value)?.name || '全部方向')

const categoryRoadmaps = computed(() => {
  if (!roadmaps.value.length) return []
  return roadmaps.value.filter((item) => item.categoryId === currentCategory.value)
})

const filteredRoadmaps = computed(() => {
  if (!categoryRoadmaps.value.length) return []
  return categoryRoadmaps.value.filter((item) => {
    const matchesGoal = selectedGoal.value === '全部目标' || item.goal === selectedGoal.value
    const matchesDuration = selectedDuration.value === '全部时长' || item.duration === selectedDuration.value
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
    const res = await listPaths()
    if (res.code === 0 && res.data) {
      apiPaths.value = res.data
      updateCategoryCounts()
    }
  } catch {
    apiPaths.value = []
  } finally {
    loading.value = false
  }
}

// 查看路径详情
const handleViewDetail = async (pathId) => {
  try {
    const res = await getPath(pathId)
    if (res.code === 0 && res.data) {
      pathDetail.value = res.data
    }
  } catch {
    // ignore
  }
}

// 标记任务完成
const handleCompleteTask = async (pathId, taskId) => {
  try {
    const res = await completeTask(pathId, taskId)
    if (res.code === 0) {
      // 刷新列表以更新状态
      await loadData()
    }
  } catch {
    // ignore
  }
}

// 生成新路径（不传 ID，后端自动使用最新诊断报告）
const handleGenerate = async () => {
  generating.value = true
  try {
    const res = await generatePath()
    if (res.code === 0) {
      await loadData()
    } else {
      alert(res.message || '生成失败，请先完成求职诊断')
    }
  } catch {
    alert('路径生成失败，请先完成求职诊断')
  } finally {
    generating.value = false
  }
}

// 加载学习资源
const loadResources = async () => {
  const directionMap = { 1: '后端', 2: '前端', 3: '算法', 4: '' }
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

onMounted(() => {
  loadData()
  loadRecommendResources()
})
</script>
