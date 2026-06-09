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
                  <Icon :icon="category.icon" :class="['text-xl', category.iconColor]" />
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
import {
  generateLearningPath,
  getLearningPaths,
  getLearningPathDetail,
  completeTask,
  getLearningResources,
  getRecommendedResources
} from '@/api/learningPath'

const currentCategory = ref(1)
const selectedGoal = ref('全部目标')
const selectedDuration = ref('全部时长')

const learningPaths = ref([])
const currentPathDetail = ref(null)
const recommendedResources = ref([])
const loadingPaths = ref(false)
const generatingPath = ref(false)

const categories = ref([
  { id: 1, name: '后端开发', icon: 'mdi:server-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 2 },
  { id: 2, name: '前端开发', icon: 'mdi:code-braces', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 2 },
  { id: 3, name: '算法工程', icon: 'mdi:brain', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 1 },
  { id: 4, name: '测试开发', icon: 'mdi:bug-outline', iconBg: 'bg-surface-100', iconColor: 'text-surface-700', count: 1 },
])

const roadmaps = ref([
  {
    id: 1,
    categoryId: 1,
    title: 'Java 后端校招冲刺路径',
    description: '从语言、框架到系统设计和面试表达，适合准备秋招的后端同学做 3 个月的集中冲刺。',
    level: '中高级',
    duration: '3-6 个月',
    goal: '求职冲刺',
    modules: 8,
    enrollments: 2500,
    rating: 4.8,
    instructor: '张老师',
    updateTime: '2026-05-20',
    modulesList: ['Java 基础', 'Spring Boot', 'MySQL', 'Redis', '消息队列', '系统设计', '项目复盘', '面试模拟'],
  },
  {
    id: 2,
    categoryId: 1,
    title: 'Spring Cloud 微服务进阶',
    description: '适合已经有单体项目经验的同学，把服务治理、网关、配置中心和链路追踪补齐。',
    level: '高级',
    duration: '1-3 个月',
    goal: '技能提升',
    modules: 6,
    enrollments: 1800,
    rating: 4.9,
    instructor: '李老师',
    updateTime: '2026-05-12',
    modulesList: ['服务注册', '配置中心', '网关', '链路追踪', '容错限流', '部署实践'],
  },
  {
    id: 3,
    categoryId: 2,
    title: '前端工程化成长路径',
    description: '从基础语法、框架能力到组件化、性能优化和协作流程，适合准备中后台前端岗位。',
    level: '中级',
    duration: '3-6 个月',
    goal: '求职冲刺',
    modules: 7,
    enrollments: 2100,
    rating: 4.7,
    instructor: '王老师',
    updateTime: '2026-05-16',
    modulesList: ['JavaScript', 'Vue/React', '状态管理', '工程化', '性能优化', '组件设计', '项目讲解'],
  },
  {
    id: 4,
    categoryId: 2,
    title: '前端转全栈桥接路径',
    description: '适合已有前端基础、想补接口开发和部署链路的同学，帮助你把能力边界再拓宽一点。',
    level: '中级',
    duration: '6-12 个月',
    goal: '岗位转向',
    modules: 6,
    enrollments: 960,
    rating: 4.6,
    instructor: '周老师',
    updateTime: '2026-05-10',
    modulesList: ['Node.js', '接口设计', '数据库基础', '权限系统', '部署上线', '项目整合'],
  },
  {
    id: 5,
    categoryId: 3,
    title: '算法岗实验与落地路径',
    description: '聚焦模型理解、实验设计、指标分析和工程落地，适合算法岗或推荐方向准备者。',
    level: '高级',
    duration: '3-6 个月',
    goal: '求职冲刺',
    modules: 6,
    enrollments: 1320,
    rating: 4.8,
    instructor: '陈老师',
    updateTime: '2026-05-18',
    modulesList: ['数学基础', '模型原理', '实验设计', '指标分析', '工程部署', '论文复盘'],
  },
  {
    id: 6,
    categoryId: 4,
    title: '测试开发基础到实战',
    description: '把接口测试、自动化、质量流程和问题定位串起来，适合测试开发与质量方向同学。',
    level: '中级',
    duration: '1-3 个月',
    goal: '技能提升',
    modules: 5,
    enrollments: 860,
    rating: 4.5,
    instructor: '赵老师',
    updateTime: '2026-05-09',
    modulesList: ['测试基础', '接口自动化', '质量流程', '日志分析', '脚本能力'],
  },
])

const currentCategoryName = computed(() => categories.value.find((item) => item.id === currentCategory.value)?.name || '后端开发')

const categoryRoadmaps = computed(() => roadmaps.value.filter((item) => item.categoryId === currentCategory.value))

const filteredRoadmaps = computed(() => categoryRoadmaps.value.filter((item) => {
  const matchesGoal = selectedGoal.value === '全部目标' || item.goal === selectedGoal.value
  const matchesDuration = selectedDuration.value === '全部时长' || item.duration === selectedDuration.value
  return matchesGoal && matchesDuration
}))

const overviewMetrics = computed(() => {
  const list = categoryRoadmaps.value
  return [
    { label: '当前方向路径数', value: `${list.length} 条`, desc: '只保留与你当前方向相关的路径，避免列表过载。' },
    { label: '推荐周期', value: '4 周起', desc: '多数路径更适合以 4 周为一个复盘周期推进。' },
    { label: '适合求职冲刺', value: `${list.filter((item) => item.goal === '求职冲刺').length} 条`, desc: '更适合短期内面向投递和面试准备的学习安排。' },
  ]
})

const suggestedSequence = computed(() => {
  if (currentCategory.value === 1) {
    return [
      { title: '先补基础与框架主线', desc: '把语言、框架和数据库放进一个完整的开发链路里复习。', weeks: '第 1-2 周' },
      { title: '再补系统设计与项目表达', desc: '优先准备缓存、消息队列和项目复盘，避免只会写代码不会讲。', weeks: '第 3 周' },
      { title: '最后进入模拟面试验证', desc: '用面试结果检验这条路径是否真的把短板补起来了。', weeks: '第 4 周' },
    ]
  }

  if (currentCategory.value === 2) {
    return [
      { title: '先夯实框架与工程化', desc: '让页面开发能力和项目组织能力同时稳定下来。', weeks: '第 1-2 周' },
      { title: '再补性能与组件设计', desc: '把中高级面试里更容易追问的内容提前准备好。', weeks: '第 3 周' },
      { title: '用项目讲解做最终复盘', desc: '确保你能把技术点串成完整叙述，而不是零散知识点。', weeks: '第 4 周' },
    ]
  }

  return [
    { title: '先梳理当前岗位主线', desc: '把目标岗位真正看重的能力拆出来，避免漫无目的地学。', weeks: '第 1 周' },
    { title: '围绕关键模块做集中学习', desc: '优先把最影响结果的短板拉到可用水平。', weeks: '第 2-3 周' },
    { title: '通过项目或练习验证效果', desc: '只有输出过的知识，才更容易在面试里稳定说出来。', weeks: '第 4 周' },
  ]
})

const loadLearningPaths = async () => {
  loadingPaths.value = true
  try {
    const res = await getLearningPaths()
    learningPaths.value = res
  } catch (err) {
    console.error('加载学习路径失败', err)
  } finally {
    loadingPaths.value = false
  }
}

const generatePathFromDiagnosis = async (diagnosisId) => {
  generatingPath.value = true
  try {
    const res = await generateLearningPath(diagnosisId)
    learningPaths.value = res
  } catch (err) {
    console.error('生成学习路径失败', err)
    alert('生成路径失败，请稍后重试')
  } finally {
    generatingPath.value = false
  }
}

const loadPathDetail = async (pathId) => {
  try {
    const res = await getLearningPathDetail(pathId)
    currentPathDetail.value = res
  } catch (err) {
    console.error('加载路径详情失败', err)
  }
}

const markTaskComplete = async (pathId, taskId) => {
  try {
    await completeTask(pathId, taskId)
    if (currentPathDetail.value) {
      const task = currentPathDetail.value.tasks.find(t => t.id === taskId)
      if (task) task.is_completed = true
    }
  } catch (err) {
    console.error('标记任务完成失败', err)
    alert('操作失败，请稍后重试')
  }
}

const loadRecommendedResources = async () => {
  try {
    const res = await getRecommendedResources()
    recommendedResources.value = res
  } catch (err) {
    console.error('加载推荐资源失败', err)
  }
}

onMounted(() => {
  loadLearningPaths()
  loadRecommendedResources()
})
</script>
