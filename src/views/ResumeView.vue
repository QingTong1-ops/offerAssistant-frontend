<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="max-w-3xl">
        <span class="eyebrow">简历优化</span>
        <h1 class="mt-5 text-3xl font-bold text-surface-900 md:text-4xl">让简历编辑更像一条有顺序的优化流程，而不是左右堆满编辑卡片。</h1>
        <p class="mt-4 text-base leading-8 text-surface-600">
          页面现在按模块导航、正文编辑和建议侧栏来组织。真正需要持续编辑的内容放在主区域，AI 建议和岗位匹配信息放在辅助列里，不再打断阅读。
        </p>
      </div>

      <section class="mt-10 grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside class="space-y-5">
          <div class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">简历模块</p>
            <div class="section-divider mt-4 pt-4">
              <button
                v-for="module in modules"
                :key="module.id"
                class="mb-3 flex w-full items-center gap-3 rounded-[20px] px-4 py-4 text-left transition-colors last:mb-0"
                :class="currentModule === module.id ? 'bg-primary-50 text-primary-700' : 'bg-surface-50 text-surface-700 hover:bg-surface-100'"
                @click="currentModule = module.id"
              >
                <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="module.iconBg">
                  <iconify-icon :icon="module.icon" :class="['text-xl', module.iconColor]"></iconify-icon>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold text-surface-900">{{ module.name }}</p>
                  <p class="mt-1 text-xs text-surface-500">{{ module.desc }}</p>
                </div>
              </button>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">AI 优化建议</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="(tip, index) in tips" :key="tip.title" class="list-row">
                <div class="flex gap-4">
                  <span class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">{{ index + 1 }}</span>
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ tip.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ tip.desc }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div class="space-y-6">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">当前模块</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentModuleName }}</h2>
              </div>
              <div class="flex flex-wrap gap-3">
                <button class="btn-secondary px-4 py-2.5">导入 PDF</button>
                <button class="btn-secondary px-4 py-2.5">撤销</button>
                <button class="btn-primary px-4 py-2.5">生成最终版</button>
              </div>
            </div>

            <div v-if="currentModule === 1" class="grid gap-5 pt-6 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">姓名</label>
                <input v-model="profile.name" class="input-field">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">求职意向</label>
                <input v-model="profile.position" class="input-field">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">手机号</label>
                <input v-model="profile.phone" class="input-field">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">邮箱</label>
                <input v-model="profile.email" class="input-field">
              </div>

              <div class="md:col-span-2">
                <div class="rounded-[24px] bg-surface-50 px-5 py-5">
                  <p class="text-sm font-semibold text-surface-900">教育背景</p>
                  <div class="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                    <input v-model="profile.school" class="input-field" placeholder="学校">
                    <input v-model="profile.period" class="input-field" placeholder="时间">
                  </div>
                  <div class="mt-4 grid gap-4 md:grid-cols-2">
                    <input v-model="profile.major" class="input-field" placeholder="专业">
                    <input v-model="profile.gpa" class="input-field" placeholder="GPA / 排名">
                  </div>
                </div>
              </div>
            </div>

            <div v-else-if="currentModule === 2" class="space-y-5 pt-6">
              <article v-for="(project, index) in projects" :key="index" class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-5 py-5">
                <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                  <input v-model="project.name" class="input-field" placeholder="项目名称">
                  <input v-model="project.period" class="input-field" placeholder="项目时间">
                </div>

                <div class="mt-5 grid gap-5">
                  <div v-for="field in starFields" :key="field.key">
                    <label class="mb-2 flex items-center gap-3 text-sm font-medium text-surface-700">
                      <span class="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">{{ field.short }}</span>
                      {{ field.label }}
                    </label>
                    <textarea v-model="project[field.key]" class="textarea-field" :placeholder="field.placeholder"></textarea>
                  </div>
                </div>
              </article>

              <button class="btn-secondary w-full justify-center">添加项目</button>
            </div>

            <div v-else class="space-y-6 pt-6">
              <div>
                <label class="mb-3 block text-sm font-medium text-surface-700">专业技能</label>
                <div class="flex flex-wrap gap-2">
                  <span v-for="skill in skills" :key="skill" class="rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700">{{ skill }}</span>
                  <button class="btn-secondary px-4 py-2">添加技能</button>
                </div>
              </div>

              <div>
                <label class="mb-3 block text-sm font-medium text-surface-700">证书与荣誉</label>
                <div class="space-y-3">
                  <div v-for="certificate in certificates" :key="certificate.name" class="rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4">
                    <div class="flex items-center justify-between gap-4">
                      <p class="text-sm font-semibold text-surface-900">{{ certificate.name }}</p>
                      <span class="info-tag">{{ certificate.time }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div class="surface-panel px-6 py-6">
              <p class="metric-label">岗位匹配</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">当前简历与目标岗位的对照</h2>
              <div class="mt-6">
                <div v-for="company in companies" :key="company.name" class="list-row">
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ company.name }}</p>
                    <p class="mt-1 text-sm text-surface-500">{{ company.tip }}</p>
                  </div>
                  <div class="min-w-[140px]">
                    <div class="flex items-center justify-between text-sm">
                      <span class="text-surface-500">匹配度</span>
                      <span :class="company.colorClass" class="font-semibold">{{ company.match }}%</span>
                    </div>
                    <div class="mt-2 h-2 rounded-full bg-surface-200">
                      <div class="h-2 rounded-full" :class="company.barClass" :style="{ width: `${company.match}%` }"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="surface-panel px-6 py-6">
              <p class="metric-label">AI 预览</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">一段更像大厂简历语言的改写参考</h2>
              <div class="mt-6 rounded-[24px] bg-surface-900 px-5 py-5 text-white">
                <p class="text-sm leading-7 text-surface-100">
                  通过引入 Redis + Lua 脚本实现库存预减，并结合消息队列异步落库，将秒杀链路响应时间从 450ms 降低到 85ms，
                  在高峰期稳定支撑 6k QPS，同时确保订单链路零超卖。
                </p>
              </div>
              <button class="btn-primary mt-5 w-full justify-center">采纳这段优化表达</button>
            </div>
          </section>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'

const currentModule = ref(1)

const modules = [
  { id: 1, name: '基本信息', desc: '个人信息与教育背景', icon: 'mdi:account-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700' },
  { id: 2, name: '项目经历', desc: '用 STAR 结构讲清项目', icon: 'mdi:folder-open-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700' },
  { id: 3, name: '技能证书', desc: '技能、证书与补充信息', icon: 'mdi:certificate-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600' },
]

const currentModuleName = computed(() => modules.find((item) => item.id === currentModule.value)?.name || '基本信息')

const tips = [
  { title: '加入量化结果', desc: '尽量用“提升 30%”“支撑 10 万用户”这类数字替代模糊描述。' },
  { title: '使用 STAR 结构', desc: '项目经历建议按照背景、任务、动作、结果组织，更适合面试官快速理解。' },
  { title: '把核心技能提前', desc: '和目标岗位最相关的能力应该更早出现，而不是埋在后面。' },
]

const profile = reactive({
  name: '张小明',
  position: '后端开发工程师',
  phone: '138****5678',
  email: 'zhang@example.com',
  school: '北京大学',
  period: '2022-2026',
  major: '计算机科学与技术',
  gpa: 'GPA 3.8 / 4.0',
})

const projects = ref([
  {
    name: '高并发分布式商城秒杀系统',
    period: '2025.09 - 2026.01',
    situation: '校园活动秒杀场景下，旧系统在瞬时流量冲击下出现数据库压力过高和超卖问题。',
    task: '重构秒杀链路，要求在高并发下保持库存一致性，并显著降低核心接口响应时间。',
    action: '引入 Redis 预减库存、消息队列异步削峰和幂等校验机制，同时补齐监控告警与异常补偿链路。',
    result: '在高峰期稳定支撑 6k QPS，接口响应时间降至 85ms，订单链路无超卖事故。',
  },
])

const starFields = [
  { key: 'situation', short: 'S', label: '情境 Situation', placeholder: '说明项目背景、业务场景或遇到的问题。' },
  { key: 'task', short: 'T', label: '任务 Task', placeholder: '说明你的目标、职责或要解决的关键挑战。' },
  { key: 'action', short: 'A', label: '动作 Action', placeholder: '重点写你做了什么，不要只写技术栈。' },
  { key: 'result', short: 'R', label: '结果 Result', placeholder: '尽量量化结果，说明性能、效率、业务影响等。' },
]

const skills = ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Kafka', 'Docker']

const certificates = [
  { name: '计算机二级', time: '2023 年 6 月' },
  { name: '英语六级', time: '2022 年 12 月' },
]

const companies = [
  { name: '字节跳动 · 后端开发', match: 82, tip: '项目深度和工程表达比较匹配，适合继续强化系统设计部分。', colorClass: 'text-secondary-700', barClass: 'bg-secondary-500' },
  { name: '腾讯 · 分布式存储', match: 65, tip: '基础能力还可以，但需要继续补齐底层原理和一致性问题。', colorClass: 'text-accent-600', barClass: 'bg-accent-500' },
  { name: '阿里云 · 云原生工程', match: 42, tip: '当前在容器、部署和稳定性设计上的表达还不够强。', colorClass: 'text-rose-600', barClass: 'bg-rose-500' },
]
</script>
