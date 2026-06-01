<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="max-w-3xl">
        <span class="eyebrow">技能库</span>
        <h1 class="mt-5 text-3xl font-bold text-surface-900 md:text-4xl">把技能整理成可判断、可追踪的能力地图，而不是一排排小卡片。</h1>
        <p class="mt-4 text-base leading-8 text-surface-600">
          这个页面现在更像技能工作台。左侧用来切换分类和看整体状态，右侧则是连续的技能列表和推荐资源，阅读节奏会更清楚。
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
            <p class="text-sm font-semibold text-surface-900">技能分类</p>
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
                  <p class="mt-1 text-xs text-surface-500">{{ category.count }} 项技能</p>
                </div>
              </button>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">当前分类摘要</p>
            <div class="section-divider mt-4 pt-4">
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">最稳定技能</p>
                  <p class="mt-1 text-sm text-surface-500">{{ strongestSkill.name }}</p>
                </div>
                <span class="info-tag">{{ strongestSkill.proficiency }}/10</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">建议补齐</p>
                  <p class="mt-1 text-sm text-surface-500">{{ weakestSkill.name }}</p>
                </div>
                <span class="info-tag">{{ weakestSkill.proficiency }}/10</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">相关课程</p>
                  <p class="mt-1 text-sm text-surface-500">围绕当前分类推荐学习资源。</p>
                </div>
                <span class="info-tag">{{ currentCategoryResources.length }} 个</span>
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
                <p class="mt-2 text-sm leading-6 text-surface-500">技能列表改为连续阅读和比较，不再每条都做成厚重的独立卡片。</p>
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <div class="relative">
                  <input v-model="searchQuery" type="text" placeholder="搜索技能名称或描述" class="input-field pl-11">
                  <iconify-icon icon="mdi:magnify" class="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400"></iconify-icon>
                </div>
                <select v-model="selectedLevel" class="select-field">
                  <option value="全部级别">全部级别</option>
                  <option value="入门">入门</option>
                  <option value="初级">初级</option>
                  <option value="中级">中级</option>
                  <option value="高级">高级</option>
                  <option value="专家">专家</option>
                </select>
              </div>
            </div>

            <div class="pt-2">
              <article v-for="skill in filteredSkills" :key="skill.id" class="list-row">
                <div class="w-full">
                  <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div class="max-w-2xl">
                      <div class="flex flex-wrap items-center gap-2">
                        <h3 class="text-lg font-semibold text-surface-900">{{ skill.name }}</h3>
                        <span :class="['rounded-full px-3 py-1 text-xs font-medium', getLevelClass(skill.level)]">{{ skill.level }}</span>
                        <span class="info-tag">重要度 {{ skill.importance }}/5</span>
                      </div>
                      <p class="mt-3 text-sm leading-7 text-surface-600">{{ skill.description }}</p>
                    </div>
                    <div class="min-w-[180px] lg:text-right">
                      <p class="metric-label">熟练度</p>
                      <p class="mt-2 text-2xl font-bold text-surface-900">{{ skill.proficiency }}/10</p>
                      <p class="mt-2 text-sm text-surface-500">最近更新 {{ skill.updateTime }}</p>
                    </div>
                  </div>

                  <div class="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-center">
                    <div>
                      <div class="flex items-center justify-between text-sm">
                        <span class="text-surface-500">能力进度</span>
                        <span class="font-semibold text-surface-700">{{ Math.round(skill.proficiency * 10) }}%</span>
                      </div>
                      <div class="mt-2 h-2 rounded-full bg-surface-200">
                        <div class="h-2 rounded-full" :class="getProficiencyClass(skill.proficiency)" :style="{ width: `${skill.proficiency * 10}%` }"></div>
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-3 lg:justify-end">
                      <span class="text-sm text-surface-500">{{ skill.relatedCourses }} 个相关课程</span>
                      <button class="btn-secondary px-4 py-2.5">编辑</button>
                      <button class="btn-primary px-4 py-2.5">提升计划</button>
                    </div>
                  </div>
                </div>
              </article>

              <div v-if="!filteredSkills.length" class="py-10 text-center">
                <p class="text-sm text-surface-500">当前筛选条件下没有匹配的技能。</p>
              </div>
            </div>
          </section>

          <section class="surface-panel px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p class="metric-label">学习资源</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">围绕当前分类的推荐内容</h2>
              </div>
              <button class="btn-secondary px-4 py-2.5">导出技能报告</button>
            </div>

            <div class="mt-6">
              <div v-for="resource in currentCategoryResources" :key="resource.title" class="list-row">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-sm font-semibold text-surface-900">{{ resource.title }}</p>
                    <span class="info-tag">{{ resource.type }}</span>
                  </div>
                  <p class="mt-2 text-sm leading-6 text-surface-500">{{ resource.desc }}</p>
                </div>
                <button class="btn-tonal shrink-0">查看详情</button>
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
const searchQuery = ref('')
const selectedLevel = ref('全部级别')

const categories = ref([
  { id: 1, name: '编程语言', icon: 'mdi:code-tags', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 3 },
  { id: 2, name: '框架与工程', icon: 'mdi:cube-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 3 },
  { id: 3, name: '数据库与缓存', icon: 'mdi:database-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 2 },
  { id: 4, name: 'DevOps', icon: 'mdi:docker', iconBg: 'bg-surface-100', iconColor: 'text-surface-700', count: 2 },
])

const skills = ref([
  {
    id: 1,
    categoryId: 1,
    name: 'Java',
    description: '能够完成常规业务开发，也能讲清集合、多线程和 JVM 的核心问题，是你当前最稳的基础技能之一。',
    level: '高级',
    proficiency: 8.5,
    importance: 5,
    updateTime: '2026-05-20',
    relatedCourses: 12,
  },
  {
    id: 2,
    categoryId: 2,
    name: 'Spring Boot',
    description: '具备常规项目搭建与接口开发能力，但在自动配置原理、监控和工程化细节上还有继续深化空间。',
    level: '中级',
    proficiency: 7.8,
    importance: 5,
    updateTime: '2026-05-18',
    relatedCourses: 9,
  },
  {
    id: 3,
    categoryId: 3,
    name: 'MySQL',
    description: '能完成基础建模和查询编写，接下来更适合补索引设计、执行计划分析和慢查询优化。',
    level: '中级',
    proficiency: 7.4,
    importance: 4,
    updateTime: '2026-05-14',
    relatedCourses: 7,
  },
  {
    id: 4,
    categoryId: 3,
    name: 'Redis',
    description: '已经接触常见数据结构和缓存使用场景，但在一致性策略和缓存失效设计上还不够熟。',
    level: '初级',
    proficiency: 6.1,
    importance: 4,
    updateTime: '2026-05-10',
    relatedCourses: 5,
  },
  {
    id: 5,
    categoryId: 4,
    name: 'Docker',
    description: '会完成基础镜像构建和容器运行，后续可以继续补多阶段构建、Compose 和部署链路。',
    level: '初级',
    proficiency: 5.8,
    importance: 3,
    updateTime: '2026-05-08',
    relatedCourses: 4,
  },
  {
    id: 6,
    categoryId: 2,
    name: '系统设计',
    description: '当前理解还偏概念层，建议结合面试场景补缓存、消息队列、服务拆分和高并发设计。',
    level: '初级',
    proficiency: 5.2,
    importance: 5,
    updateTime: '2026-05-06',
    relatedCourses: 10,
  },
  {
    id: 7,
    categoryId: 1,
    name: 'JavaScript',
    description: '具备基本语法和页面交互能力，但如果目标含前端岗位，还需要再补异步模型和工程化知识。',
    level: '中级',
    proficiency: 6.9,
    importance: 3,
    updateTime: '2026-05-16',
    relatedCourses: 6,
  },
  {
    id: 8,
    categoryId: 2,
    name: 'Spring Cloud',
    description: '对注册发现、网关和配置中心有初步认知，但仍需通过项目把服务治理串起来。',
    level: '初级',
    proficiency: 5.9,
    importance: 4,
    updateTime: '2026-05-12',
    relatedCourses: 8,
  },
  {
    id: 9,
    categoryId: 4,
    name: 'Linux',
    description: '日常开发环境使用没问题，接下来更值得补日志排查、网络命令和部署定位能力。',
    level: '中级',
    proficiency: 6.6,
    importance: 4,
    updateTime: '2026-05-11',
    relatedCourses: 5,
  },
  {
    id: 10,
    categoryId: 1,
    name: 'Python',
    description: '作为辅助语言够用，但如果想兼顾算法或数据方向，还需要增加工程和实践输出。',
    level: '初级',
    proficiency: 5.7,
    importance: 3,
    updateTime: '2026-05-05',
    relatedCourses: 4,
  },
])

const resources = {
  1: [
    { title: 'Java 核心进阶', type: '课程', desc: '围绕集合、多线程、JVM 和并发包做系统梳理，适合补面试高频点。' },
    { title: '编码规范与重构练习', type: '练习', desc: '通过小型重构任务把语言熟练度转换成更稳定的工程表达。' },
  ],
  2: [
    { title: 'Spring Boot 实战串讲', type: '课程', desc: '从项目搭建、监控到部署，帮助你把框架使用和工程链路串起来。' },
    { title: '系统设计问答清单', type: '资料', desc: '适合用来补缓存、消息队列和服务拆分的高频追问。' },
  ],
  3: [
    { title: 'MySQL 与 Redis 协同设计', type: '课程', desc: '从索引、缓存一致性到高并发读写，适合后端岗位集中冲刺。' },
    { title: '数据库性能分析练习', type: '练习', desc: '用执行计划和慢查询定位训练更接近真实排查场景。' },
  ],
  4: [
    { title: 'Docker 与部署基础', type: '课程', desc: '适合把本地开发、镜像构建和简单上线流程连起来。' },
    { title: 'Linux 排障速查', type: '资料', desc: '帮助你在实习和面试里更快定位日志、端口和进程问题。' },
  ],
}

const currentCategoryName = computed(() => categories.value.find((item) => item.id === currentCategory.value)?.name || '编程语言')

const currentCategorySkills = computed(() => skills.value.filter((skill) => skill.categoryId === currentCategory.value))

const filteredSkills = computed(() => currentCategorySkills.value.filter((skill) => {
  const search = searchQuery.value.trim().toLowerCase()
  const matchesSearch = !search
    || skill.name.toLowerCase().includes(search)
    || skill.description.toLowerCase().includes(search)
  const matchesLevel = selectedLevel.value === '全部级别' || skill.level === selectedLevel.value
  return matchesSearch && matchesLevel
}))

const currentCategoryResources = computed(() => resources[currentCategory.value] || [])

const overviewMetrics = computed(() => {
  const list = currentCategorySkills.value
  const avg = list.length ? (list.reduce((sum, item) => sum + item.proficiency, 0) / list.length) : 0
  const highValue = list.filter((item) => item.importance >= 4).length
  return [
    { label: '当前分类技能数', value: `${list.length} 项`, desc: '聚焦当前分类下你真正需要管理的能力集合。' },
    { label: '平均熟练度', value: `${avg.toFixed(1)}/10`, desc: '不是为了好看，而是帮助你观察能力整体是否在抬升。' },
    { label: '高优先技能', value: `${highValue} 项`, desc: '越高说明这个分类对目标岗位越关键。' },
  ]
})

const strongestSkill = computed(() => [...currentCategorySkills.value].sort((a, b) => b.proficiency - a.proficiency)[0] || {
  name: '暂无',
  proficiency: 0,
})

const weakestSkill = computed(() => [...currentCategorySkills.value].sort((a, b) => a.proficiency - b.proficiency)[0] || {
  name: '暂无',
  proficiency: 0,
})

const getLevelClass = (level) => {
  switch (level) {
    case '入门':
      return 'bg-surface-100 text-surface-600'
    case '初级':
      return 'bg-primary-50 text-primary-700'
    case '中级':
      return 'bg-secondary-50 text-secondary-700'
    case '高级':
      return 'bg-accent-50 text-accent-600'
    case '专家':
      return 'bg-surface-900 text-white'
    default:
      return 'bg-surface-100 text-surface-600'
  }
}

const getProficiencyClass = (proficiency) => {
  if (proficiency >= 8) return 'bg-secondary-500'
  if (proficiency >= 6) return 'bg-accent-500'
  return 'bg-primary-500'
}
</script>
