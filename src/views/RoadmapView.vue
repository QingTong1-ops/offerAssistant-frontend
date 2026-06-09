<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <h1 class="text-2xl font-bold leading-tight text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">学习路径</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">根据目标岗位生成优先级明确的学习计划。</p>
      </div>

      <!-- 指标卡片 -->
      <section class="metric-strip mt-8">
        <div v-for="metric in overviewMetrics" :key="metric.label" class="metric-item">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-2xl" :class="metric.iconBg">
              <Icon :icon="metric.icon" :class="['text-xl', metric.iconColor]" />
            </div>
            <div>
              <p class="metric-label">{{ metric.label }}</p>
              <p class="metric-value !mt-1 !text-2xl">{{ metric.value }}</p>
            </div>
          </div>
          <p class="mt-3 text-sm text-surface-500">{{ metric.desc }}</p>
        </div>
      </section>

      <section class="mt-10 grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
        <!-- 侧边栏 -->
        <aside class="space-y-5">
          <div class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">岗位方向</p>
            <div class="section-divider mt-4 pt-4">
              <button
                v-for="category in categories"
                :key="category.id"
                class="category-btn mb-3 flex w-full items-center gap-3 rounded-[20px] px-4 py-4 text-left transition-all duration-300 last:mb-0"
                :class="currentCategory === category.id
                  ? 'bg-primary-50 text-primary-700 shadow-[inset_0_1px_2px_rgba(49,95,214,0.08)]'
                  : 'bg-surface-50 text-surface-700 hover:bg-surface-100'"
                @click="currentCategory = category.id"
              >
                <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="category.iconBg">
                  <Icon :icon="category.icon" :class="['text-xl', category.iconColor]" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold" :class="currentCategory === category.id ? 'text-primary-800' : 'text-surface-900'">{{ category.name }}</p>
                  <p class="mt-1 text-xs" :class="currentCategory === category.id ? 'text-primary-500' : 'text-surface-500'">{{ category.count }} 条路径</p>
                </div>
                <span v-if="currentCategory === category.id" class="h-2 w-2 rounded-full bg-primary-500"></span>
              </button>
            </div>
          </div>

          <!-- 操作引导 -->
          <div class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">快速操作</p>
            <p class="mt-2 text-xs leading-5 text-surface-500">完成能力诊断后，可 AI 生成专属学习路径。</p>
            <div class="mt-4 space-y-2">
              <button class="btn-tonal w-full text-xs" @click="goToDiagnose">
                <Icon icon="mdi:stethoscope" class="text-base" />
                前往能力诊断
              </button>
              <button
                v-if="generatingPath"
                class="btn-primary w-full text-xs"
                disabled
              >
                <Icon icon="mdi:loading" class="animate-spin text-base" />
                生成中...
              </button>
            </div>
          </div>
        </aside>

        <!-- 主内容区 -->
        <div class="space-y-6">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">当前方向</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentCategoryName }}</h2>
                <p class="mt-2 text-sm leading-6 text-surface-500">点击路径查看任务详情，标记完成追踪进度。</p>
              </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loadingPaths" class="flex flex-col items-center justify-center py-16">
              <Icon icon="mdi:loading" class="animate-spin text-3xl text-primary-500" />
              <p class="mt-4 text-sm text-surface-500">加载学习路径...</p>
            </div>

            <!-- 空状态 -->
            <div v-else-if="!filteredPaths.length" class="flex flex-col items-center justify-center py-16">
              <div class="flex h-20 w-20 items-center justify-center rounded-full bg-surface-50">
                <Icon icon="mdi:map-outline" class="text-4xl text-surface-300" />
              </div>
              <p class="mt-5 text-sm font-medium text-surface-600">还没有学习路径</p>
              <p class="mt-2 text-xs text-surface-400">完成能力诊断后，AI 将为你生成专属学习计划</p>
              <div class="mt-6 flex flex-wrap items-center gap-3">
                <button class="btn-primary text-xs" @click="goToDiagnose">
                  <Icon icon="mdi:stethoscope" class="text-base" />
                  开始能力诊断
                </button>
                <button class="btn-secondary text-xs" @click="goToInterview">
                  <Icon icon="mdi:comment-text-outline" class="text-base" />
                  体验模拟面试
                </button>
              </div>
            </div>

            <!-- 路径卡片列表 -->
            <div v-else class="space-y-5 pt-6">
              <article
                v-for="(path, idx) in filteredPaths"
                :key="path.id"
                :class="['path-card rounded-[24px] border border-surface-200 px-5 py-5 transition-all duration-300', `stagger-${Math.min(idx + 1, 6)}`]"
                :style="{ borderLeftColor: path.path_type === 'main' ? '#315FD6' : '#17806B' }"
              >
                <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div class="max-w-2xl">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="text-lg font-semibold text-surface-900">{{ path.title }}</h3>
                      <span :class="['info-tag', path.path_type === 'main' ? 'bg-primary-50 text-primary-700 border-primary-100' : 'bg-secondary-50 text-secondary-700 border-secondary-100']">
                        {{ path.path_type === 'main' ? '主路径' : '备选方案' }}
                      </span>
                    </div>
                    <p class="mt-3 text-sm leading-7 text-surface-600">{{ path.description }}</p>
                  </div>
                  <div class="flex min-w-[160px] items-center gap-4 lg:flex-col lg:items-end">
                    <div class="lg:text-right">
                      <p class="metric-label">学习周期</p>
                      <p class="mt-1 text-2xl font-bold text-surface-900">{{ path.total_weeks }} <span class="text-sm font-normal text-surface-500">周</span></p>
                      <p class="mt-1 text-sm text-surface-500">{{ path.tasks?.length || 0 }} 个任务</p>
                    </div>
                    <!-- 完成百分比圆环 -->
                    <div class="relative flex h-[54px] w-[54px] flex-shrink-0 items-center justify-center lg:h-[60px] lg:w-[60px]">
                      <svg class="h-full w-full -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" stroke-width="3" class="text-surface-200" />
                        <circle
                          cx="18" cy="18" r="15.5" fill="none"
                          stroke="currentColor" stroke-width="3" stroke-linecap="round"
                          :class="path.path_type === 'main' ? 'text-primary-500' : 'text-secondary-500'"
                          :stroke-dasharray="`${getCompletionPercent(path)} ${100 - getCompletionPercent(path)}`"
                          stroke-dashoffset="0"
                          class="transition-[stroke-dasharray] duration-700 ease-out"
                        />
                      </svg>
                      <span class="absolute text-xs font-bold text-surface-700">{{ getCompletionPercent(path) }}%</span>
                    </div>
                  </div>
                </div>

                <!-- 进度条 -->
                <div class="mt-4">
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-surface-500">学习进度</span>
                    <span class="font-medium text-surface-700">
                      {{ (path.tasks || []).filter(t => t.is_completed).length }} / {{ path.tasks?.length || 0 }} 已完成
                    </span>
                  </div>
                  <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-100">
                    <div
                      class="h-full rounded-full transition-all duration-700 ease-out"
                      :class="path.path_type === 'main' ? 'bg-primary-500' : 'bg-secondary-500'"
                      :style="{ width: `${getCompletionPercent(path)}%` }"
                    ></div>
                  </div>
                </div>

                <!-- 任务标签 -->
                <div class="mt-4 flex flex-wrap gap-1.5">
                  <span
                    v-for="task in (path.tasks || []).slice(0, 6)"
                    :key="task.id"
                    :class="[
                      'rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200',
                      task.is_completed
                        ? 'border-secondary-200 bg-secondary-50 text-secondary-600 line-through'
                        : 'border-surface-200 bg-white text-surface-600 hover:border-primary-200 hover:text-primary-600'
                    ]"
                  >
                    {{ task.title }}
                  </span>
                  <span v-if="(path.tasks || []).length > 6" class="rounded-full bg-surface-50 px-2 py-1 text-xs text-surface-400">
                    +{{ path.tasks.length - 6 }} 个任务
                  </span>
                </div>

                <div class="section-divider mt-5 pt-5">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <p class="text-sm text-surface-500">
                      预计
                      <span class="font-semibold text-surface-700">{{ path.total_weeks }} 周</span>
                      完成，按周推进学习任务
                    </p>
                    <button class="btn-tonal group" @click="openPathDetail(path.id)">
                      查看详情
                      <Icon icon="mdi:arrow-right" class="text-sm transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- 推荐阅读顺序（时间线样式） -->
          <section class="surface-panel px-6 py-6 md:px-8 md:py-8">
            <div>
              <p class="metric-label">推荐阅读顺序</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">如果你现在就要开始，可以先按这个节奏推进</h2>
            </div>

            <div class="mt-8">
              <div v-for="(item, index) in suggestedSequence" :key="item.title" class="timeline-item">
                <div class="flex gap-5">
                  <!-- 时间线节点 -->
                  <div class="flex flex-col items-center">
                    <span
                      class="timeline-dot flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      :class="timelineColors[index % timelineColors.length]"
                    >
                      {{ index + 1 }}
                    </span>
                    <!-- 连接线 -->
                    <div v-if="index < suggestedSequence.length - 1" class="timeline-line mt-2 h-10 w-0.5 rounded-full" :class="timelineLineColors[index % timelineLineColors.length]"></div>
                  </div>
                  <!-- 内容 -->
                  <div class="pb-8">
                    <div class="flex flex-wrap items-center gap-3">
                      <p class="text-base font-semibold text-surface-900">{{ item.title }}</p>
                      <span class="rounded-full px-2.5 py-0.5 text-xs font-medium" :class="timelineTagColors[index % timelineTagColors.length]">
                        {{ item.weeks }}
                      </span>
                    </div>
                    <p class="mt-2 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 推荐学习资源 -->
          <section v-if="recommendedResources.length" class="surface-panel px-6 py-6 md:px-8 md:py-8">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50">
                <Icon icon="mdi:book-open-variant" class="text-xl text-accent-500" />
              </div>
              <div>
                <p class="metric-label">推荐学习资源</p>
                <h2 class="text-xl font-bold text-surface-900">为你精选的配套资料</h2>
              </div>
            </div>
            <div class="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                v-for="(resource, idx) in recommendedResources"
                :key="resource.id || idx"
                :href="resource.url || '#'"
                target="_blank"
                rel="noopener noreferrer"
                class="resource-card flex items-start gap-3 rounded-2xl border border-surface-200 bg-surface-50/50 px-4 py-4 transition-all duration-300 hover:border-primary-200 hover:bg-white hover:shadow-soft"
              >
                <div class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl" :class="resourceIconBg(idx)">
                  <Icon :icon="resourceIcon(idx)" class="text-lg" :class="resourceIconColor(idx)" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold text-surface-900">{{ resource.title }}</p>
                  <div class="mt-2 flex flex-wrap items-center gap-1.5">
                    <span v-if="resource.resource_type" class="rounded-full bg-surface-100 px-2 py-0.5 text-[10px] font-medium text-surface-500">
                      {{ resource.resource_type }}
                    </span>
                    <span v-if="resource.direction" class="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-600">
                      {{ resource.direction }}
                    </span>
                    <span v-if="resource.topic" class="rounded-full bg-secondary-50 px-2 py-0.5 text-[10px] font-medium text-secondary-600">
                      {{ resource.topic }}
                    </span>
                    <span v-if="resource.difficulty" class="rounded-full bg-surface-100 px-2 py-0.5 text-[10px] font-medium text-surface-500">
                      {{ resource.difficulty }}
                    </span>
                    <span v-if="resource.cost" class="rounded-full px-2 py-0.5 text-[10px] font-medium" :class="resource.cost === '免费' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'">
                      {{ resource.cost }}
                    </span>
                  </div>
                  <div class="mt-2">
                    <span class="inline-flex items-center gap-1 text-[11px] text-primary-500">
                      <Icon icon="mdi:open-in-new" class="text-xs" />
                      查看资源
                    </span>
                  </div>
                </div>
              </a>
            </div>
          </section>
        </div>
      </section>
    </main>

    <!-- 路径详情弹窗 -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showPathDetail && currentPathDetail" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" @click.self="showPathDetail = false">
          <div class="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-[28px] bg-white shadow-lift">
            <div class="h-full max-h-[85vh] overflow-y-auto px-6 py-6 pr-4">
              <!-- 弹窗头部 -->
              <div class="mb-6 flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center gap-2">
                    <span :class="['info-tag text-xs', currentPathDetail.path_type === 'main' ? 'bg-primary-50 text-primary-700 border-primary-100' : 'bg-secondary-50 text-secondary-700 border-secondary-100']">
                      {{ currentPathDetail.path_type === 'main' ? '主路径' : '备选方案' }}
                    </span>
                    <span class="text-sm text-surface-400">{{ currentPathDetail.total_weeks }} 周 · {{ currentPathDetail.tasks?.length || 0 }} 个任务</span>
                  </div>
                  <h3 class="mt-2 text-xl font-bold text-surface-900">{{ currentPathDetail.title }}</h3>
                  <p class="mt-2 text-sm leading-6 text-surface-600">{{ currentPathDetail.description }}</p>

                  <!-- 弹窗进度条 -->
                  <div class="mt-4">
                    <div class="flex items-center justify-between text-xs">
                      <span class="text-surface-500">整体进度</span>
                      <span class="font-semibold text-surface-700">
                        {{ (currentPathDetail.tasks || []).filter(t => t.is_completed).length }} / {{ currentPathDetail.tasks?.length || 0 }} 项完成
                      </span>
                    </div>
                    <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-100">
                      <div
                        class="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-400 transition-all duration-700 ease-out"
                        :style="{ width: `${getCurrentPathCompletionPercent()}%` }"
                      ></div>
                    </div>
                  </div>
                </div>
                <button class="ml-4 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600" @click="showPathDetail = false">
                  <Icon icon="mdi:close" class="text-xl" />
                </button>
              </div>

              <!-- 任务列表 -->
              <div class="space-y-2">
                <div
                  v-for="task in currentPathDetail.tasks"
                  :key="task.id"
                  class="task-item flex items-center gap-4 rounded-xl border px-4 py-4 transition-all duration-200"
                  :class="task.is_completed
                    ? 'border-secondary-200 bg-secondary-50/60'
                    : 'border-surface-200 bg-white hover:border-primary-150 hover:bg-surface-50/50'"
                >
                  <!-- 状态图标 -->
                  <div
                    class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors duration-200"
                    :class="task.is_completed ? 'bg-secondary-100 text-secondary-600' : 'bg-surface-100 text-surface-400'"
                  >
                    <Icon :icon="task.is_completed ? 'mdi:check-circle' : 'mdi:circle-outline'" :class="task.is_completed ? 'text-lg' : 'text-lg'" />
                  </div>
                  <!-- 内容 -->
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-3">
                      <span class="flex-shrink-0 rounded-full bg-surface-100 px-2 py-0.5 text-[11px] font-medium text-surface-500">
                        第{{ task.week_number }}周
                      </span>
                      <p class="text-sm font-medium" :class="task.is_completed ? 'text-surface-400 line-through' : 'text-surface-900'">
                        {{ task.title }}
                      </p>
                    </div>
                    <p v-if="task.description" class="mt-1.5 text-xs leading-5 text-surface-500">{{ task.description }}</p>
                  </div>
                  <!-- 操作 -->
                  <button
                    v-if="!task.is_completed"
                    class="flex-shrink-0 rounded-full bg-primary-50 px-4 py-1.5 text-xs font-medium text-primary-700 transition-all duration-200 hover:bg-primary-100 hover:shadow-sm"
                    @click="handleTaskComplete(task.id)"
                  >
                    标记完成
                  </button>
                  <span v-else class="flex-shrink-0 text-xs font-medium text-secondary-600">✓ 已完成</span>
                </div>
              </div>

              <!-- 弹窗底部操作 -->
              <div class="mt-6 flex items-center justify-between border-t border-surface-100 pt-5">
                <button
                  v-if="hasUncompletedTasks"
                  class="rounded-full px-4 py-2 text-xs font-medium text-surface-500 transition-colors hover:bg-surface-50 hover:text-primary-600"
                  @click="completeAllTasks"
                >
                  <Icon icon="mdi:check-all" class="mr-1 text-sm" />
                  一键全部完成
                </button>
                <span v-else class="text-xs font-medium text-secondary-600">
                  🎉 全部任务已完成！
                </span>
                <button class="btn-secondary px-5 py-2 text-sm" @click="showPathDetail = false">关闭</button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import {
  generateLearningPath,
  getLearningPaths,
  getLearningPathDetail,
  completeTask,
  getLearningResources,
  getRecommendedResources
} from '@/api/learningPath'

const router = useRouter()

const currentCategory = ref('main')

const learningPaths = ref([])
const currentPathDetail = ref(null)
const showPathDetail = ref(false)
const recommendedResources = ref([])
const loadingPaths = ref(false)
const generatingPath = ref(false)

// ── 侧边栏分类 ──
const categories = computed(() => {
  const baseCategories = [
    { id: 'main', name: '主路径', icon: 'mdi:server', iconBg: 'bg-primary-50', iconColor: 'text-primary-600' },
    { id: 'alternative', name: '备选方案', icon: 'mdi:code-braces', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-600' },
  ]
  return baseCategories.map(cat => ({
    ...cat,
    count: learningPaths.value.filter(p => p.path_type === cat.id).length,
  }))
})

const currentCategoryName = computed(() => categories.value.find((item) => item.id === currentCategory.value)?.name || '主路径')

const filteredPaths = computed(() => {
  let list = learningPaths.value
  if (currentCategory.value) {
    list = list.filter(p => p.path_type === currentCategory.value)
  }
  return list
})

// ── 辅助函数 ──
const getCompletionPercent = (path) => {
  const tasks = path.tasks || []
  if (!tasks.length) return 0
  const completed = tasks.filter(t => t.is_completed).length
  return Math.round((completed / tasks.length) * 100)
}

const getCurrentPathCompletionPercent = () => {
  if (!currentPathDetail.value) return 0
  return getCompletionPercent(currentPathDetail.value)
}

const hasUncompletedTasks = computed(() => {
  if (!currentPathDetail.value) return false
  return (currentPathDetail.value.tasks || []).some(t => !t.is_completed)
})

// ── 指标卡片 ──
const overviewMetrics = computed(() => {
  const list = learningPaths.value
  const completed = list.reduce((sum, p) => sum + (p.tasks || []).filter(t => t.is_completed).length, 0)
  const total = list.reduce((sum, p) => sum + (p.tasks || []).length, 0)
  return [
    {
      label: '学习路径总数',
      value: `${list.length} 条`,
      desc: '包含主路径与备选方案。',
      icon: 'mdi:routes',
      iconBg: 'bg-primary-50',
      iconColor: 'text-primary-600',
    },
    {
      label: '任务完成',
      value: `${completed} / ${total}`,
      desc: '已完成任务数。',
      icon: 'mdi:check-circle-outline',
      iconBg: 'bg-secondary-50',
      iconColor: 'text-secondary-600',
    },
    {
      label: '建议周期',
      value: '4 周起',
      desc: '多数路径以 4 周为一个复盘周期推进。',
      icon: 'mdi:calendar-clock-outline',
      iconBg: 'bg-accent-50',
      iconColor: 'text-accent-500',
    },
  ]
})

// ── 推荐阅读顺序 ──
const timelineColors = ['bg-primary-500', 'bg-secondary-500', 'bg-accent-500']
const timelineLineColors = ['bg-primary-200', 'bg-secondary-200', 'bg-accent-200']
const timelineTagColors = [
  'bg-primary-50 text-primary-700',
  'bg-secondary-50 text-secondary-700',
  'bg-accent-50 text-accent-700',
]

const suggestedSequence = computed(() => {
  if (currentCategory.value === 'main') {
    return [
      { title: '先补基础与框架主线', desc: '把语言、框架和数据库放进一个完整的开发链路里复习。', weeks: '第 1-2 周' },
      { title: '再补系统设计与项目表达', desc: '优先准备缓存、消息队列和项目复盘，避免只会写代码不会讲。', weeks: '第 3 周' },
      { title: '最后进入模拟面试验证', desc: '用面试结果检验这条路径是否真的把短板补起来了。', weeks: '第 4 周' },
    ]
  }

  if (currentCategory.value === 'alternative') {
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

// ── 推荐资源图标 ──
const resourceIcons = ['mdi:book-open-page-variant', 'mdi:video', 'mdi:file-document-outline', 'mdi:link-variant']
const resourceIcon = (idx) => resourceIcons[idx % resourceIcons.length]
const resourceIconColor = (idx) => {
  const colors = ['text-primary-500', 'text-secondary-500', 'text-accent-500', 'text-surface-500']
  return colors[idx % colors.length]
}
const resourceIconBg = (idx) => {
  const bgs = ['bg-primary-50', 'bg-secondary-50', 'bg-accent-50', 'bg-surface-100']
  return bgs[idx % bgs.length]
}

// ── 导航 ──
const goToDiagnose = () => router.push({ name: 'diagnose' })
const goToInterview = () => router.push({ name: 'ai-interview' })

// ── API 调用 ──
const loadLearningPaths = async () => {
  loadingPaths.value = true
  try {
    const res = await getLearningPaths()
    learningPaths.value = res.data || res || []
  } catch (err) {
    console.error('加载学习路径失败', err)
  } finally {
    loadingPaths.value = false
  }
}

const openPathDetail = async (pathId) => {
  await loadPathDetail(pathId)
  if (currentPathDetail.value) {
    showPathDetail.value = true
  }
}

const handleTaskComplete = async (taskId) => {
  if (!currentPathDetail.value) return
  await markTaskComplete(currentPathDetail.value.id, taskId)
  loadLearningPaths()
}

const completeAllTasks = async () => {
  if (!currentPathDetail.value) return
  const uncompleted = (currentPathDetail.value.tasks || []).filter(t => !t.is_completed)
  for (const task of uncompleted) {
    await markTaskComplete(currentPathDetail.value.id, task.id)
  }
  loadLearningPaths()
}

const generatePathFromDiagnosis = async (diagnosisId) => {
  generatingPath.value = true
  try {
    const res = await generateLearningPath(diagnosisId)
    if (res.code && res.code !== 0) {
      alert(res.message || '生成路径失败，请稍后重试')
      return
    }
    learningPaths.value = res.data || res || []
    currentCategory.value = 'main'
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
    currentPathDetail.value = res.data || res
  } catch (err) {
    console.error('加载路径详情失败', err)
  }
}

const markTaskComplete = async (pathId, taskId) => {
  try {
    await completeTask(pathId, taskId)
    if (currentPathDetail.value) {
      const task = (currentPathDetail.value.tasks || []).find(t => t.id === taskId)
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
    recommendedResources.value = res.data || res || []
  } catch (err) {
    console.error('加载推荐资源失败', err)
  }
}

onMounted(() => {
  loadLearningPaths()
  loadRecommendedResources()
})
</script>

<style scoped>
/* ── 路径卡片 ── */
.path-card {
  border-left: 4px solid transparent;
  animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.path-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 4px 16px rgba(15, 23, 42, 0.06),
    0 1px 2px rgba(15, 23, 42, 0.03);
  border-color: rgba(49, 95, 214, 0.2);
}

/* ── 分类按钮 ── */
.category-btn {
  position: relative;
}

.category-btn:hover {
  transform: translateX(2px);
}

/* ── 时间线 ── */
.timeline-dot {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  flex-shrink: 0;
}

.timeline-line {
  flex-shrink: 0;
  background: linear-gradient(to bottom, var(--grad-start), var(--grad-end));
}

/* ── 资源卡片 ── */
.resource-card {
  text-decoration: none;
}

.resource-card:hover {
  transform: translateY(-1px);
}

/* ── 任务列表项 ── */
.task-item {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

/* ── 弹窗过渡动画 ── */
.modal-enter-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-enter-from {
  opacity: 0;
}

.modal-enter-from > div {
  transform: scale(0.95) translateY(12px);
  opacity: 0;
}

.modal-leave-to {
  opacity: 0;
}

.modal-leave-to > div {
  transform: scale(0.97);
  opacity: 0;
}

/* ── 响应式优化 ── */
@media (max-width: 768px) {
  .path-card {
    border-left-width: 3px;
  }
}

/* ── 滚动条美化 ── */
.max-h-\[85vh\]::-webkit-scrollbar {
  width: 5px;
}

.max-h-\[85vh\]::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 8px;
}

.max-h-\[85vh\]::-webkit-scrollbar-thumb {
  background: rgba(221, 227, 236, 0.8);
  border-radius: 8px;
}

.max-h-\[85vh\]::-webkit-scrollbar-thumb:hover {
  background: rgba(197, 206, 217, 0.9);
}

/* ── 动画关键帧 ── */
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stagger-1 { animation-delay: 0.05s; }
.stagger-2 { animation-delay: 0.1s; }
.stagger-3 { animation-delay: 0.15s; }
.stagger-4 { animation-delay: 0.2s; }
.stagger-5 { animation-delay: 0.25s; }
.stagger-6 { animation-delay: 0.3s; }
</style>
