<template>
  <div class="app-shell">
    <NavBar />

    <main>
      <section class="section-block pt-14 md:pt-24">
        <div class="page-shell">
          <div class="grid gap-14 lg:grid-cols-[minmax(0,1.2fr)_380px] lg:items-start">
            <div class="max-w-3xl">
              <div class="hero-chip animate-fade-up opacity-0">
                <span class="h-2 w-2 rounded-full bg-secondary-500 animate-pulse"></span>
                面向计算机专业同学的校招求职助手
              </div>
              <h1 class="mt-7 text-4xl font-bold leading-tight text-surface-900 animate-fade-up opacity-0 stagger-2 md:text-[3.5rem] md:leading-[1.1]" style="letter-spacing: -0.03em;">
                用更清晰的诊断、练习和复盘，
                <br class="hidden md:block">
                <span class="relative inline-block">
                  帮你更稳地拿下目标 Offer。
                  <span class="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full opacity-40" style="background: linear-gradient(90deg, var(--color-primary), transparent);"></span>
                </span>
              </h1>
              <p class="mt-7 max-w-2xl text-base leading-8 text-surface-600 animate-fade-up opacity-0 stagger-3 md:text-lg md:leading-9 text-pretty">
                Offer 指南针不是"AI 炫技工具"，而是一套围绕校招真实流程设计的求职工作台。
                从能力诊断、岗位对照，到模拟面试、学习路径和简历迭代，帮助你把准备节奏排清楚。
              </p>

              <div class="mt-9 flex flex-wrap gap-3 animate-fade-up opacity-0 stagger-4">
                <router-link to="/diagnose" class="btn-primary">
                  开始能力诊断
                  <iconify-icon icon="mdi:arrow-right" class="text-lg"></iconify-icon>
                </router-link>
                <router-link to="/ai-interview" class="btn-secondary">
                  进入 AI 面试
                </router-link>
              </div>

              <div class="mt-14 pt-9 animate-fade-up opacity-0 stagger-5" style="border-top: 1px solid rgba(221, 227, 236, 0.5);">
                <div class="grid gap-6 sm:grid-cols-3">
                  <div v-for="(stat, i) in heroStats" :key="stat.label" class="group">
                    <p class="metric-label">{{ stat.label }}</p>
                    <p class="mt-3 text-3xl font-bold text-surface-900 transition-colors group-hover:text-primary-700" style="letter-spacing: -0.03em;">{{ stat.value }}</p>
                    <p class="mt-2 text-sm leading-6 text-surface-500 text-pretty">{{ stat.desc }}</p>
                  </div>
                </div>
              </div>
            </div>

            <aside class="surface-panel overflow-hidden animate-scale-in opacity-0 stagger-3">
              <div class="px-6 py-5" style="background: linear-gradient(145deg, rgba(49, 95, 214, 0.05), rgba(49, 95, 214, 0.02)); border-bottom: 1px solid rgba(221, 227, 236, 0.5);">
                <p class="text-sm font-semibold text-primary-700">今日求职动线</p>
                <p class="mt-2 text-sm leading-6 text-surface-600 text-pretty">
                  先看清差距，再做针对性准备，避免把时间平均浪费在所有方向上。
                </p>
              </div>
              <div class="px-6 py-6">
                <div v-for="(item, i) in focusSteps" :key="item.title" class="list-row">
                  <div class="flex gap-4">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl text-primary-600 transition-all duration-300 group-hover:scale-105" style="background: linear-gradient(135deg, rgba(49, 95, 214, 0.08), rgba(49, 95, 214, 0.03));">
                      <iconify-icon :icon="item.icon" class="text-xl"></iconify-icon>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                      <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                    </div>
                  </div>
                  <span class="info-tag">{{ item.tag }}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section class="section-block">
        <div class="page-shell">
          <div class="grid gap-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div class="section-header">
              <span class="eyebrow">核心能力</span>
              <h2 class="mt-6 text-3xl font-bold text-surface-900 text-balance" style="letter-spacing: -0.025em;">围绕真实求职流程，而不是把功能堆满首页。</h2>
              <p class="mt-5 text-base leading-8 text-surface-600 text-pretty">
                首页只保留最关键的入口和说明。需要你做判断、点击、对比的区域才做成独立面板，其余内容通过层级、留白和背景差建立阅读动线。
              </p>
            </div>

            <div class="tonal-section px-6 py-6 md:px-8 md:py-8">
              <div class="grid gap-5 md:grid-cols-2">
                <router-link
                  v-for="feature in primaryFeatures"
                  :key="feature.path"
                  :to="feature.path"
                  class="group rounded-[22px] bg-white px-5 py-5 transition-all duration-300 hover:-translate-y-1"
                  style="border: 1px solid rgba(221, 227, 236, 0.6);"
                  @mouseenter="$event.currentTarget.style.boxShadow = '0 8px 24px rgba(15, 23, 42, 0.06)'"
                  @mouseleave="$event.currentTarget.style.boxShadow = 'none'"
                >
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110" :class="feature.iconBg">
                    <iconify-icon :icon="feature.icon" :class="['text-2xl', feature.iconColor]"></iconify-icon>
                  </div>
                  <h3 class="mt-5 text-lg font-semibold text-surface-900 transition-colors group-hover:text-primary-700">{{ feature.title }}</h3>
                  <p class="mt-2 text-sm leading-6 text-surface-500">{{ feature.desc }}</p>
                </router-link>
              </div>
              <div class="mt-6 pt-6" style="border-top: 1px solid rgba(221, 227, 236, 0.5);">
                <div v-for="item in secondaryFeatures" :key="item.title" class="list-row">
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                  </div>
                  <router-link :to="item.path" class="btn-tonal shrink-0">查看</router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section-block">
        <div class="page-shell">
          <div class="rounded-[32px] bg-white px-6 py-9 md:px-10 md:py-10" style="border: 1px solid rgba(221, 227, 236, 0.6); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.02), 0 8px 32px rgba(15, 23, 42, 0.04);">
            <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div>
                <span class="eyebrow">产品方式</span>
                <h2 class="mt-6 text-3xl font-bold text-surface-900 text-balance" style="letter-spacing: -0.025em;">像一个靠谱的求职教练，而不是一个会发光的 AI 面板。</h2>
                <div class="mt-9 grid gap-9 md:grid-cols-2">
                  <div v-for="point in designPrinciples" :key="point.title">
                    <div class="accent-line"></div>
                    <h3 class="mt-4 text-lg font-semibold text-surface-900">{{ point.title }}</h3>
                    <p class="mt-3 text-sm leading-7 text-surface-600 text-pretty">{{ point.desc }}</p>
                  </div>
                </div>
              </div>

              <aside class="surface-subtle px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">适合谁使用</p>
                <div class="mt-4 pt-4" style="border-top: 1px solid rgba(221, 227, 236, 0.5);">
                  <div v-for="persona in personas" :key="persona.title" class="list-row">
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ persona.title }}</p>
                      <p class="mt-1 text-sm leading-6 text-surface-500">{{ persona.desc }}</p>
                    </div>
                    <span class="info-tag">{{ persona.tag }}</span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section class="section-block pb-24 md:pb-28">
        <div class="page-shell">
          <div class="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
            <div class="section-header">
              <span class="eyebrow">用户反馈</span>
              <h2 class="mt-6 text-3xl font-bold text-surface-900 text-balance" style="letter-spacing: -0.025em;">评价不用堆成三张大卡，几句真实反馈就够。</h2>
              <p class="mt-5 text-base leading-8 text-surface-600 text-pretty">
                我们把展示重心放回"为什么这套流程有效"，而不是用一排厚重卡片把阅读节奏打断。
              </p>
            </div>
            <div class="space-y-4">
              <article
                v-for="(quote, i) in testimonials"
                :key="quote.name"
                class="group rounded-[24px] bg-white px-6 py-5 transition-all duration-300 hover:-translate-y-0.5"
                style="border: 1px solid rgba(221, 227, 236, 0.6);"
                @mouseenter="$event.currentTarget.style.boxShadow = '0 4px 16px rgba(15, 23, 42, 0.05)'"
                @mouseleave="$event.currentTarget.style.boxShadow = 'none'"
              >
                <p class="text-sm leading-7 text-surface-700" style="font-style: italic;">"{{ quote.quote }}"</p>
                <div class="mt-4 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p class="font-semibold text-surface-900">{{ quote.name }}</p>
                    <p class="mt-1 text-surface-500">{{ quote.role }}</p>
                  </div>
                  <span class="info-tag">{{ quote.tag }}</span>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'

const heroStats = [
  { label: '能力诊断', value: '5 步闭环', desc: '从背景校准、岗位门槛到差距分析，形成可执行判断。' },
  { label: '面试训练', value: '实时反馈', desc: '边答边看提示、关键词命中和能力维度变化。' },
  { label: '学习规划', value: '按目标岗位', desc: '把准备时间聚焦在真正影响校招结果的能力缺口上。' },
]

const focusSteps = [
  { icon: 'mdi:clipboard-text-outline', title: '先做诊断', desc: '明确你和目标岗位之间还差什么，而不是凭感觉准备。', tag: '第一步' },
  { icon: 'mdi:robot-outline', title: '再做面试练习', desc: '把表达、项目复盘和技术深度放进模拟对话里反复打磨。', tag: '第二步' },
  { icon: 'mdi:map-marker-path', title: '最后做路径规划', desc: '根据差距分优先级安排学习节奏，减少无效刷题和无序准备。', tag: '第三步' },
]

const primaryFeatures = [
  {
    path: '/diagnose',
    icon: 'mdi:chart-box-outline',
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-600',
    title: '能力诊断',
    desc: '把你的背景、目标岗位和当前能力放在同一张图上看清楚。',
  },
  {
    path: '/ai-interview',
    icon: 'mdi:message-processing-outline',
    iconBg: 'bg-secondary-50',
    iconColor: 'text-secondary-600',
    title: 'AI 模拟面试',
    desc: '围绕简历和岗位要求追问，让练习更接近真实技术面。',
  },
]

const secondaryFeatures = [
  { path: '/resume', title: '简历优化', desc: '把项目经历重写成更有说服力的表达。' },
  { path: '/skills', title: '技能库', desc: '按主题整理知识点，方便针对性补短板。' },
  { path: '/roadmap', title: '学习路径', desc: '把接下来几周该做什么排出先后顺序。' },
]

const designPrinciples = [
  { title: '先判断，再行动', desc: '产品先回答"你现在在哪、目标在哪、差多少"，再给练习和学习建议，避免功能先行。' },
  { title: '卡片只用于需要独立对比的内容', desc: '上传、图表、结果摘要这类强交互内容才做成面板，普通说明通过层级与分隔处理。' },
  { title: '正文左对齐，阅读路径清晰', desc: '除了 Hero 允许居中，说明文、功能解释和工作台内容都回归左对齐阅读。' },
  { title: '少量 accent，不做满屏发光', desc: '色彩用来建立信任和状态反馈，不用"科技感"去替代产品判断。' },
]

const personas = [
  { title: '准备秋招的本科生', desc: '需要快速摸清目标岗位门槛和自己的能力缺口。', tag: '高频' },
  { title: '刚开始整理简历的同学', desc: '希望把项目经历讲清楚，并尽快进入可复盘的练习状态。', tag: '适用' },
  { title: '想从刷题转向系统准备的人', desc: '需要一条更完整的能力提升路径，而不是只靠题量堆积。', tag: '推荐' },
]

const testimonials = [
  { name: '李明', role: '后端开发 · 秋招用户', tag: '诊断后 3 周', quote: '以前我总觉得自己只是项目不够亮眼，用完之后才发现真正的问题是表达逻辑和系统设计深度。' },
  { name: '王芳', role: '算法岗 · 应届生', tag: '面试复盘', quote: 'AI 模拟面试不是只问题，它会继续追问我为什么这样做，这点对真实面试很有帮助。' },
  { name: '张伟', role: '前端开发 · 2027 届', tag: '学习路径', quote: '最有用的是它把接下来该学什么排了顺序，我终于不是今天看八股、明天刷题、后天改简历。' },
]
</script>
