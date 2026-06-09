<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <!-- <h1 class=”text-2xl font-bold text-surface-900 md:text-3xl” style=”letter-spacing: -0.02em;”>学习路径</h1> -->
        <h1 class="text-2xl font-bold leading-tight text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">学习路径</h1>
        <p class=”mt-2 text-sm leading-6 text-surface-500”>根据目标岗位生成优先级明确的学习计划。</p>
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
        </aside>

        <div class="space-y-6">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">当前方向</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentCategoryName }}</h2>
                <p class="mt-2 text-sm leading-6 text-surface-500">路径本身保留独立面板，方便对比和决策；其他说明内容尽量回到连续排版。</p>
              </div>
              <div class="flex flex-wrap gap-3">
                <button class="btn-secondary px-4 py-2.5">我的路径</button>
                <button class="btn-primary px-4 py-2.5">开始学习</button>
              </div>
            </div>

            <div class="space-y-5 pt-6">
              <article
                v-for="roadmap in filteredRoadmaps"
                :key="roadmap.id"
                class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-5 py-5 transition-colors hover:border-primary-200 hover:bg-white"
              >
                <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div class="max-w-2xl">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="text-lg font-semibold text-surface-900">{{ roadmap.title }}</h3>
                      <span class="info-tag">{{ roadmap.level }}</span>
                      <span class="info-tag">{{ roadmap.duration }}</span>
                      <span class="info-tag">{{ roadmap.goal }}</span>
                    </div>
                    <p class="mt-3 text-sm leading-7 text-surface-600">{{ roadmap.description }}</p>
                  </div>
                  <div class="min-w-[180px] lg:text-right">
                    <p class="metric-label">学习信息</p>
                    <p class="mt-2 text-2xl font-bold text-surface-900">{{ roadmap.modules }} 模块</p>
                    <p class="mt-2 text-sm text-surface-500">{{ roadmap.enrollments }} 人加入 · {{ roadmap.rating }} 分</p>
                  </div>
                </div>

                <div class="section-divider mt-5 pt-5">
                  <div class="flex flex-wrap gap-2">
                    <span v-for="module in roadmap.modulesList" :key="module" class="rounded-full bg-white px-3 py-1 text-xs font-medium text-surface-600">
                      {{ module }}
                    </span>
                  </div>
                  <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <p class="text-sm text-surface-500">
                      <span class="font-medium text-surface-700">{{ roadmap.instructor }}</span>
                      · 最近更新 {{ roadmap.updateTime }}
                    </p>
                    <button class="btn-tonal">查看详情</button>
                  </div>
                </div>
              </article>

              <div v-if="!filteredRoadmaps.length" class="py-8 text-center">
                <p class="text-sm text-surface-500">当前筛选条件下没有匹配的学习路径。</p>
              </div>
            </div>
          </section>

          <section class="surface-panel px-6 py-6 md:px-8 md:py-8">
            <div>
              <p class="metric-label">推荐阅读顺序</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">如果你现在就要开始，可以先按这个节奏推进</h2>
            </div>

            <div class="mt-6">
              <div v-for="(item, index) in suggestedSequence" :key="item.title" class="list-row">
                <div class="flex gap-4">
                  <span class="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">{{ index + 1 }}</span>
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                  </div>
                </div>
                <span class="info-tag">{{ item.weeks }}</span>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listPaths, completeTask, listResources } from '@/api/learningPath'

const currentCategory = ref(1)
const selectedGoal = ref('全部目标')
const selectedDuration = ref('全部时长')
const loading = ref(false)

const categories = ref([
  { id: 1, name: '后端开发', icon: 'mdi:server-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 0 },
  { id: 2, name: '前端开发', icon: 'mdi:code-braces', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 0 },
  { id: 3, name: '算法工程', icon: 'mdi:brain', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 0 },
  { id: 4, name: '通用', icon: 'mdi:book-open-variant', iconBg: 'bg-surface-100', iconColor: 'text-surface-700', count: 0 },
])

// 从 API 加载的路径数据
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
      enrollments: 0,
      rating: '—',
      instructor: 'AI 生成',
      updateTime: p.created_at ? p.created_at.slice(0, 10) : '',
      modulesList: p.tasks ? p.tasks.map(t => t.title) : [],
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
  return [
    { label: '当前方向路径数', value: `${list.length} 条`, desc: '基于诊断报告 AI 生成的学习路径。' },
    { label: '推荐周期', value: '4 周起', desc: '多数路径适合以 4 周为复盘周期推进。' },
    { label: '已生成路径', value: `${roadmaps.value.length} 条`, desc: '累计 AI 为你生成的学习计划。' },
  ]
})

const suggestedSequence = computed(() => [
  { title: '先梳理当前岗位主线', desc: '把目标岗位真正看重的能力拆出来，避免漫无目的地学。', weeks: '第 1 周' },
  { title: '围绕关键模块做集中学习', desc: '优先把最影响结果的短板拉到可用水平。', weeks: '第 2-3 周' },
  { title: '通过项目或练习验证效果', desc: '只有输出过的知识，才更容易在面试里稳定说出来。', weeks: '第 4 周' },
])

const loadData = async () => {
  loading.value = true
  try {
    const res = await listPaths()
    if (res.code === 0 && res.data) {
      apiPaths.value = res.data
    }
  } catch {
    apiPaths.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => loadData())
</script>
