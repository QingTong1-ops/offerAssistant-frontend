<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="max-w-3xl">
        <span class="eyebrow">结构化练习</span>
        <h1 class="mt-5 text-3xl font-bold text-surface-900 md:text-4xl">把练习题按主题和难度组织好，让训练像准备计划，不像随手刷题。</h1>
        <p class="mt-4 text-base leading-8 text-surface-600">
          这里保留真正需要比较的题目列表，分类、难度和统计信息则回到更安静的侧栏里。这样你可以先决定练什么，再进入具体练习。
        </p>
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
            <p class="text-sm font-semibold text-surface-900">练习分类</p>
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
                  <p class="mt-1 text-xs text-surface-500">{{ category.count }} 题</p>
                </div>
              </button>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">难度筛选</p>
            <div class="section-divider mt-4 pt-4 space-y-3">
              <label v-for="option in difficultyOptions" :key="option.key" class="flex items-center gap-3 text-sm text-surface-700">
                <input v-model="selectedDifficulties" :value="option.key" type="checkbox" class="accent-primary-600">
                <span>{{ option.label }}</span>
              </label>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">当前练习摘要</p>
            <div class="section-divider mt-4 pt-4">
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">已完成</p>
                  <p class="mt-1 text-sm text-surface-500">当前分类下已完成的练习进度。</p>
                </div>
                <span class="info-tag">45 / 120</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">平均正确率</p>
                  <p class="mt-1 text-sm text-surface-500">更适合看趋势，而不是只看单次表现。</p>
                </div>
                <span class="info-tag">78%</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">连续练习</p>
                  <p class="mt-1 text-sm text-surface-500">保持稳定节奏比突击更重要。</p>
                </div>
                <span class="info-tag">7 天</span>
              </div>
            </div>
          </div>
        </aside>

        <div class="space-y-6">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">当前分类</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentCategoryName }}</h2>
                <p class="mt-2 text-sm leading-6 text-surface-500">每道题作为独立决策项保留独立块，方便你比较难度、练习时长和收益。</p>
              </div>
              <div class="flex flex-wrap gap-3">
                <button class="btn-secondary px-4 py-2.5">排序</button>
                <button class="btn-primary px-4 py-2.5">开始练习</button>
              </div>
            </div>

            <div class="space-y-4 pt-6">
              <article
                v-for="question in filteredQuestions"
                :key="question.id"
                class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-5 py-5 transition-colors hover:border-primary-200 hover:bg-white"
              >
                <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div class="max-w-2xl">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="text-lg font-semibold text-surface-900">{{ question.title }}</h3>
                      <span :class="['rounded-full px-3 py-1 text-xs font-medium', getDifficultyClass(question.difficulty)]">
                        {{ question.difficultyText }}
                      </span>
                      <span class="info-tag">{{ question.time }} 分钟</span>
                    </div>
                    <p class="mt-3 text-sm leading-7 text-surface-600">{{ question.description }}</p>
                  </div>
                  <div class="min-w-[180px] lg:text-right">
                    <p class="metric-label">练习数据</p>
                    <p class="mt-2 text-2xl font-bold text-surface-900">{{ question.correctRate }}%</p>
                    <p class="mt-2 text-sm text-surface-500">{{ question.views }} 次练习</p>
                  </div>
                </div>

                <div class="section-divider mt-5 pt-5">
                  <div class="flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap gap-2">
                      <span class="rounded-full bg-white px-3 py-1 text-xs font-medium text-surface-600">主题 {{ question.topic }}</span>
                      <span class="rounded-full bg-white px-3 py-1 text-xs font-medium text-surface-600">推荐岗位 {{ question.role }}</span>
                    </div>
                    <button class="btn-tonal">开始练习</button>
                  </div>
                </div>
              </article>

              <div v-if="!filteredQuestions.length" class="py-10 text-center">
                <p class="text-sm text-surface-500">当前筛选条件下没有匹配的练习题。</p>
              </div>
            </div>
          </section>

          <section class="surface-panel px-6 py-6 md:px-8 md:py-8">
            <div>
              <p class="metric-label">推荐练习</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">如果你现在想要一口气练一组，可以从这些集合开始</h2>
            </div>

            <div class="mt-6">
              <div v-for="pack in recommendedPacks" :key="pack.title" class="list-row">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-sm font-semibold text-surface-900">{{ pack.title }}</p>
                    <span class="info-tag">{{ pack.count }} 题</span>
                  </div>
                  <p class="mt-2 text-sm leading-6 text-surface-500">{{ pack.desc }}</p>
                </div>
                <button class="btn-tonal shrink-0">加入练习</button>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'

const currentCategory = ref(1)
const selectedDifficulties = ref(['easy', 'medium', 'hard', 'expert'])

const difficultyOptions = [
  { key: 'easy', label: '简单' },
  { key: 'medium', label: '中等' },
  { key: 'hard', label: '困难' },
  { key: 'expert', label: '专家' },
]

const categories = ref([
  { id: 1, name: '技术基础', icon: 'mdi:book-open-variant', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 4 },
  { id: 2, name: '算法与数据结构', icon: 'mdi:brain', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 3 },
  { id: 3, name: '系统设计', icon: 'mdi:sitemap-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 3 },
  { id: 4, name: '工程实践', icon: 'mdi:code-braces', iconBg: 'bg-surface-100', iconColor: 'text-surface-700', count: 2 },
])

const questions = ref([
  {
    id: 1,
    categoryId: 1,
    title: '解释什么是 HTTP 协议，以及它的主要特点',
    description: '从请求方法、状态码、无状态特征到常见的缓存和连接复用机制，梳理你对基础协议的理解。',
    difficulty: 'easy',
    difficultyText: '简单',
    time: 5,
    views: 1250,
    correctRate: 85,
    topic: '网络',
    role: '后端 / 前端',
  },
  {
    id: 2,
    categoryId: 1,
    title: '实现一个单例模式，并解释不同写法的差异',
    description: '适合检查你是否能从语法层面上升到线程安全、初始化方式和使用场景的判断。',
    difficulty: 'medium',
    difficultyText: '中等',
    time: 10,
    views: 980,
    correctRate: 72,
    topic: '设计模式',
    role: '后端',
  },
  {
    id: 3,
    categoryId: 3,
    title: '设计一个高并发秒杀系统',
    description: '从流量削峰、库存一致性、缓存设计到订单链路，完整说明你的系统设计思路。',
    difficulty: 'hard',
    difficultyText: '困难',
    time: 15,
    views: 720,
    correctRate: 45,
    topic: '高并发',
    role: '后端',
  },
  {
    id: 4,
    categoryId: 3,
    title: '解释什么是分布式事务，以及常见的解决方案',
    description: '重点看你能否讲清 2PC、TCC、SAGA 的基本原理、代价和适用边界。',
    difficulty: 'medium',
    difficultyText: '中等',
    time: 12,
    views: 850,
    correctRate: 68,
    topic: '分布式系统',
    role: '后端',
  },
  {
    id: 5,
    categoryId: 2,
    title: '二叉树层序遍历有哪些常见变体？',
    description: '除了会写出 BFS 代码，还要能说明时间复杂度和适合扩展的场景。',
    difficulty: 'easy',
    difficultyText: '简单',
    time: 8,
    views: 1160,
    correctRate: 81,
    topic: '树',
    role: '算法 / 后端',
  },
  {
    id: 6,
    categoryId: 2,
    title: '如何用动态规划优化最长递增子序列问题？',
    description: '重点考察你对状态设计、转移方程和复杂度优化的完整理解。',
    difficulty: 'hard',
    difficultyText: '困难',
    time: 14,
    views: 690,
    correctRate: 52,
    topic: '动态规划',
    role: '算法',
  },
  {
    id: 7,
    categoryId: 4,
    title: '线上服务 CPU 飙高时你会如何排查？',
    description: '用一次完整的问题定位路径来展示你的工程意识，而不只是罗列命令。',
    difficulty: 'expert',
    difficultyText: '专家',
    time: 18,
    views: 430,
    correctRate: 38,
    topic: '排障',
    role: '后端 / 运维',
  },
  {
    id: 8,
    categoryId: 4,
    title: '如何设计一次可靠的接口联调流程？',
    description: '从环境、Mock、日志、回归验证到协作方式，展示你的工程实践成熟度。',
    difficulty: 'medium',
    difficultyText: '中等',
    time: 9,
    views: 560,
    correctRate: 74,
    topic: '工程协作',
    role: '前端 / 后端',
  },
])

const currentCategoryName = computed(() => categories.value.find((item) => item.id === currentCategory.value)?.name || '技术基础')

const currentCategoryQuestions = computed(() => questions.value.filter((item) => item.categoryId === currentCategory.value))

const filteredQuestions = computed(() => currentCategoryQuestions.value.filter((item) => selectedDifficulties.value.includes(item.difficulty)))

const overviewMetrics = computed(() => {
  const list = currentCategoryQuestions.value
  const avg = list.length ? Math.round(list.reduce((sum, item) => sum + item.correctRate, 0) / list.length) : 0
  return [
    { label: '当前分类题目数', value: `${list.length} 题`, desc: '聚焦当前主题，避免把所有练习都堆在一个列表里。' },
    { label: '平均正确率', value: `${avg}%`, desc: '更适合观察这个主题是否已经达到可用水平。' },
    { label: '建议练习时长', value: '20 分钟起', desc: '每次只拉一个小专题，效率会比无目标刷题更高。' },
  ]
})

const recommendedPacks = computed(() => {
  if (currentCategory.value === 3) {
    return [
      { title: '系统设计高频题', count: 10, desc: '涵盖缓存、消息队列、限流熔断和存储设计，适合后端面试前集中练。' },
      { title: '分布式专题组', count: 6, desc: '围绕事务、一致性、服务治理和链路追踪做更系统的训练。' },
    ]
  }

  if (currentCategory.value === 2) {
    return [
      { title: '算法精选 50 题', count: 50, desc: '适合按专题训练，而不是随机刷题，帮助你补齐高频核心模式。' },
      { title: '动态规划入门到进阶', count: 12, desc: '从状态定义到优化路径，适合建立更稳定的解题框架。' },
    ]
  }

  return [
    { title: '技术基础查漏补缺', count: 12, desc: '适合在正式面试前做一轮基础知识回顾，避免低级失分。' },
    { title: '工程实践问答组', count: 8, desc: '把项目、协作和线上问题定位串成更像真实工作的训练。' },
  ]
})

const getDifficultyClass = (difficulty) => {
  switch (difficulty) {
    case 'easy':
      return 'bg-secondary-50 text-secondary-700'
    case 'medium':
      return 'bg-accent-50 text-accent-600'
    case 'hard':
      return 'bg-rose-50 text-rose-600'
    case 'expert':
      return 'bg-surface-900 text-white'
    default:
      return 'bg-surface-100 text-surface-600'
  }
}
</script>
