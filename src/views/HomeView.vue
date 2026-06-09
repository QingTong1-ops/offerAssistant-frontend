<template>
  <div class="app-shell">
    <NavBar />

    <main>
      <!-- ═══ Hero Section ═══ -->
      <section class="relative overflow-hidden pb-16 pt-12 md:pb-28 md:pt-20">
        <!-- Background decoration -->
        <div class="pointer-events-none absolute inset-0 -z-10">
          <div class="absolute -right-[20%] -top-[30%] h-[600px] w-[600px] rounded-full opacity-[0.06]" style="background: radial-gradient(circle, #315FD6 0%, transparent 70%);"></div>
          <div class="absolute -left-[10%] bottom-[10%] h-[400px] w-[400px] rounded-full opacity-[0.04]" style="background: radial-gradient(circle, #17806B 0%, transparent 70%);"></div>
        </div>

        <div class="page-shell">
          <div class="grid gap-14 lg:grid-cols-[minmax(0,1.15fr)_400px] lg:items-start">
            <!-- Left: Hero text -->
            <div class="max-w-3xl">
              <div class="hero-chip animate-fade-up opacity-0">
                <span class="h-2 w-2 rounded-full bg-secondary-500 animate-pulse"></span>
                面向计算机专业同学的校招求职助手
              </div>

              <h1 class="mt-7 text-4xl font-bold leading-tight tracking-tight text-surface-900 animate-fade-up opacity-0 stagger-2 md:text-[3.5rem] md:leading-[1.08]">
                用更清晰的诊断、
                <br class="hidden sm:block" />
                练习和复盘，
                <br class="hidden sm:block" />
                <span class="relative inline-block">
                  帮你更稳地拿下目标 Offer
                  <svg class="absolute -bottom-1.5 -left-1 right-0 h-3 w-[calc(100%+8px)] text-primary-400/30" viewBox="0 0 300 12" preserveAspectRatio="none">
                    <path d="M0 6 Q 75 12, 150 6 Q 225 0, 300 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
                  </svg>
                </span>
              </h1>

              <p class="mt-7 max-w-xl text-base leading-8 text-surface-600 animate-fade-up opacity-0 stagger-3 md:text-lg md:leading-9 text-pretty">
                Offer 指南针是一套围绕校招真实流程设计的求职工作台。从能力诊断、岗位对照，到模拟面试、学习路径和简历迭代，帮助你把准备节奏排清楚。
              </p>

              <div class="mt-9 flex flex-wrap items-center gap-3 animate-fade-up opacity-0 stagger-4">
                <router-link to="/diagnose" class="btn-primary px-7 py-3.5 text-base">
                  开始能力诊断
                  <Icon icon="mdi:arrow-right" class="text-lg" />
                </router-link>
                <router-link to="/ai-interview" class="btn-secondary px-7 py-3.5 text-base">
                  <Icon icon="mdi:robot-outline" class="text-lg" />
                  进入 AI 面试
                </router-link>
              </div>

              <!-- Stats strip -->
              <div class="mt-14 flex gap-8 rounded-[24px] border border-surface-200 bg-white/60 px-6 py-5 backdrop-blur animate-fade-up opacity-0 stagger-5 sm:gap-12 sm:px-8">
                <div class="group cursor-default">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">能力模型</p>
                  <p class="mt-2 text-2xl font-bold text-surface-900 transition-colors group-hover:text-primary-700" style="letter-spacing: -0.02em;">5 维</p>
                  <p class="mt-1 text-xs text-surface-500">计算机基础 → 软技能</p>
                </div>
                <div class="group cursor-default" style="border-left: 1px solid rgba(221, 227, 236, 0.6); padding-left: 24px;">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">面试模式</p>
                  <p class="mt-2 text-2xl font-bold text-surface-900 transition-colors group-hover:text-primary-700" style="letter-spacing: -0.02em;">AI 实时</p>
                  <p class="mt-1 text-xs text-surface-500">追问 + 评分 + 报告</p>
                </div>
                <div class="group cursor-default hidden sm:block" style="border-left: 1px solid rgba(221, 227, 236, 0.6); padding-left: 24px;">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">学习规划</p>
                  <p class="mt-2 text-2xl font-bold text-surface-900 transition-colors group-hover:text-primary-700" style="letter-spacing: -0.02em;">按岗位</p>
                  <p class="mt-1 text-xs text-surface-500">聚焦真正影响结果的能力缺口</p>
                </div>
              </div>
            </div>

            <!-- Right: Quick start card -->
            <aside class="surface-panel overflow-hidden animate-scale-in opacity-0 stagger-3">
              <div class="px-6 py-5" style="background: linear-gradient(135deg, rgba(49,95,214,0.06), rgba(23,128,107,0.03)); border-bottom: 1px solid rgba(221, 227, 236, 0.5);">
                <div class="flex items-center gap-2.5">
                  <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-100">
                    <Icon icon="mdi:compass-rose" class="text-lg text-primary-600" />
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-primary-700">新手引导</p>
                    <p class="text-xs text-surface-500">3 步开始你的求职准备</p>
                  </div>
                </div>
              </div>
              <div class="px-6 py-5">
                <div v-for="(item, i) in focusSteps" :key="item.title" class="flex gap-4" :class="i > 0 ? 'mt-5 pt-5' : ''" :style="i > 0 ? 'border-top: 1px solid rgba(221, 227, 236, 0.5);' : ''">
                  <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-primary-600" style="background: linear-gradient(135deg, rgba(49,95,214,0.1), rgba(49,95,214,0.04));">
                    {{ i + 1 }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                    <p class="mt-1 text-xs leading-5 text-surface-500">{{ item.desc }}</p>
                    <router-link :to="item.path" class="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors">
                      {{ item.action }} <Icon icon="mdi:arrow-right" class="text-sm" />
                    </router-link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <!-- ═══ Core Features ═══ -->
      <section class="section-block bg-surface-50/60">
        <div class="page-shell">
          <div class="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
            <div class="section-header">
              <span class="eyebrow">核心能力</span>
              <h2 class="mt-6 text-3xl font-bold text-surface-900 text-balance" style="letter-spacing: -0.025em;">围绕真实求职流程，而不是把功能堆满首页。</h2>
              <p class="mt-5 max-w-md text-base leading-8 text-surface-600 text-pretty">
                只保留最关键的入口。需要你判断、点击、对比的区域才做成独立面板，其余通过层级和留白建立清晰动线。
              </p>
              <router-link to="/community" class="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors">
                去社区看看大家都在聊什么 <Icon icon="mdi:arrow-right" class="text-base" />
              </router-link>
            </div>

            <!-- Feature cards -->
            <div class="grid gap-4 sm:grid-cols-2">
              <router-link
                v-for="feature in primaryFeatures"
                :key="feature.path"
                :to="feature.path"
                class="group relative overflow-hidden rounded-[24px] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                style="border: 1px solid rgba(221, 227, 236, 0.6);"
              >
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110" :class="feature.iconBg">
                  <Icon :icon="feature.icon" :class="['text-2xl', feature.iconColor]" />
                </div>
                <h3 class="mt-5 text-lg font-semibold text-surface-900 transition-colors group-hover:text-primary-700">{{ feature.title }}</h3>
                <p class="mt-2 text-sm leading-6 text-surface-500">{{ feature.desc }}</p>
                <div class="mt-4 flex items-center gap-1 text-xs font-medium opacity-0 transition-all duration-300 group-hover:opacity-100" :class="feature.linkColor">
                  立即体验 <Icon icon="mdi:arrow-right" class="text-xs" />
                </div>
              </router-link>

              <!-- Secondary features as a stacked card -->
              <div class="sm:col-span-2 rounded-[24px] bg-white px-6 py-5" style="border: 1px solid rgba(221, 227, 236, 0.6);">
                <div v-for="(item, i) in secondaryFeatures" :key="item.title">
                  <div class="flex items-center justify-between gap-4 py-3.5" :class="i > 0 ? 'border-t border-surface-200' : ''">
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                      <p class="mt-0.5 text-xs text-surface-500">{{ item.desc }}</p>
                    </div>
                    <router-link :to="item.path" class="btn-tonal shrink-0 text-xs">查看</router-link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ Design Approach ═══ -->
      <section class="section-block">
        <div class="page-shell">
          <div class="overflow-hidden rounded-[32px] bg-white" style="border: 1px solid rgba(221,227,236,0.6); box-shadow: 0 1px 3px rgba(15,23,42,0.02), 0 8px 32px rgba(15,23,42,0.04);">
            <div class="grid gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div class="px-6 py-9 md:px-10 md:py-10">
                <span class="eyebrow">产品理念</span>
                <h2 class="mt-6 text-3xl font-bold text-surface-900" style="letter-spacing: -0.025em;">像一个靠谱的求职教练，而不是一个会发光的 AI 面板。</h2>
                <div class="mt-9 grid gap-8 sm:grid-cols-2">
                  <div v-for="point in designPrinciples" :key="point.title">
                    <div class="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-surface-100">
                      <Icon :icon="point.icon" class="text-lg text-surface-600" />
                    </div>
                    <h3 class="text-base font-semibold text-surface-900">{{ point.title }}</h3>
                    <p class="mt-2 text-sm leading-6 text-surface-500">{{ point.desc }}</p>
                  </div>
                </div>
              </div>

              <aside class="surface-subtle m-4 mt-0 rounded-[24px] px-6 py-6 lg:m-4 lg:ml-0">
                <div class="flex items-center gap-2.5 mb-5">
                  <Icon icon="mdi:account-multiple-outline" class="text-xl text-surface-500" />
                  <p class="text-sm font-semibold text-surface-900">适合谁使用</p>
                </div>
                <div v-for="(persona, i) in personas" :key="persona.title">
                  <div class="py-4" :class="i > 0 ? 'border-t border-surface-200' : ''">
                    <div class="flex items-center justify-between gap-2">
                      <p class="text-sm font-semibold text-surface-900">{{ persona.title }}</p>
                      <span class="info-tag shrink-0">{{ persona.tag }}</span>
                    </div>
                    <p class="mt-2 text-sm leading-6 text-surface-500">{{ persona.desc }}</p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ Community Highlight ═══ -->
      <section class="section-block bg-surface-50/60">
        <div class="page-shell">
          <div class="overflow-hidden rounded-[32px] border border-surface-200 bg-white px-6 py-9 md:px-10 md:py-10" style="box-shadow: 0 1px 3px rgba(15,23,42,0.03), 0 8px 24px rgba(15,23,42,0.04);">
            <div class="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div class="max-w-lg">
                <span class="eyebrow">求职社区</span>
                <h2 class="mt-5 text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.025em;">和同行一起准备，比独自刷题更高效。</h2>
                <p class="mt-4 text-base leading-7 text-surface-600">
                  分享面经、互评简历、讨论技术题、交流 offer 选择。社区里都是和你一样的求职者。
                </p>
                <div class="mt-6 flex flex-wrap gap-3">
                  <router-link to="/community" class="btn-primary">
                    <Icon icon="mdi:account-group-outline" class="text-lg" />进入社区
                  </router-link>
                  <router-link to="/feedback" class="btn-secondary">
                    <Icon icon="mdi:message-text-outline" class="text-lg" />反馈建议
                  </router-link>
                </div>
              </div>
              <div class="hidden md:grid md:grid-cols-2 md:gap-4">
                <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
                  <Icon icon="mdi:school-outline" class="text-2xl text-primary-500" />
                  <p class="mt-2 text-lg font-bold text-surface-900">面经分享</p>
                  <p class="mt-1 text-xs text-surface-500">真实面试复盘</p>
                </div>
                <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
                  <Icon icon="mdi:account-group-outline" class="text-2xl text-secondary-500" />
                  <p class="mt-2 text-lg font-bold text-surface-900">求职互助</p>
                  <p class="mt-1 text-xs text-surface-500">简历互评·岗位推荐</p>
                </div>
                <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
                  <Icon icon="mdi:code-braces" class="text-2xl text-amber-500" />
                  <p class="mt-2 text-lg font-bold text-surface-900">技术讨论</p>
                  <p class="mt-1 text-xs text-surface-500">面试题·知识交流</p>
                </div>
                <div class="rounded-2xl bg-surface-50 px-5 py-4 text-center">
                  <Icon icon="mdi:coffee-outline" class="text-2xl text-red-400" />
                  <p class="mt-2 text-lg font-bold text-surface-900">灌水闲聊</p>
                  <p class="mt-1 text-xs text-surface-500">心情·日常交流</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ Testimonials ═══ -->
      <section class="section-block pb-20 md:pb-28">
        <div class="page-shell">
          <div class="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
            <div class="section-header">
              <span class="eyebrow">用户反馈</span>
              <h2 class="mt-6 text-3xl font-bold text-surface-900 text-balance" style="letter-spacing: -0.025em;">几句真实反馈，比大段自夸更有说服力。</h2>
              <p class="mt-5 text-base leading-8 text-surface-600 text-pretty max-w-sm">
                产品还在持续迭代中。每一条反馈都在帮我们把它打磨得更好。
              </p>
              <router-link to="/feedback" class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors">
                告诉我们你的想法 <Icon icon="mdi:arrow-right" class="text-base" />
              </router-link>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <article
                v-for="(quote, i) in testimonials"
                :key="quote.name"
                class="group rounded-[24px] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                style="border: 1px solid rgba(221, 227, 236, 0.6);"
                :class="i === 2 ? 'sm:col-span-2' : ''"
              >
                <!-- Quote icon -->
                <Icon icon="mdi:format-quote-open" class="text-3xl text-surface-200" />
                <p class="mt-2 text-sm leading-7 text-surface-700">"{{ quote.quote }}"</p>
                <div class="mt-5 flex items-center gap-3">
                  <!-- Avatar placeholder -->
                  <div class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" :style="{ background: avatarColors[i] }">
                    {{ quote.name[0] }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ quote.name }}</p>
                    <p class="text-xs text-surface-400">{{ quote.role }}</p>
                  </div>
                  <span class="ml-auto info-tag">{{ quote.tag }}</span>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ Bottom CTA ═══ -->
      <section class="pb-20 md:pb-28">
        <div class="page-shell">
          <div class="relative overflow-hidden rounded-[32px] px-6 py-12 text-center md:px-10 md:py-16" style="background: linear-gradient(145deg, #315FD6, #253F91); box-shadow: 0 4px 24px rgba(49,95,214,0.25);">
            <div class="pointer-events-none absolute inset-0 opacity-10">
              <div class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white"></div>
              <div class="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white"></div>
            </div>
            <h2 class="relative text-2xl font-bold text-white md:text-3xl" style="letter-spacing: -0.02em;">准备好开始你的求职准备了吗？</h2>
            <p class="relative mt-4 max-w-md mx-auto text-base leading-7 text-white/80">
              从 5 分钟能力诊断开始，看清差距，然后有计划地补强。
            </p>
            <div class="relative mt-8 flex flex-wrap justify-center gap-3">
              <router-link to="/diagnose" class="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-primary-700 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                免费开始诊断 <Icon icon="mdi:arrow-right" class="text-lg" />
              </router-link>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'

const avatarColors = ['#315FD6', '#17806B', '#D88D14', '#C2415D']

const focusSteps = [
  { title: '能力诊断', desc: '明确你和目标岗位之间还差什么，5 分钟完成自评。', action: '开始诊断', path: '/diagnose' },
  { title: '模拟面试', desc: '把表达、项目复盘和技术深度放进真实对话里打磨。', action: '开始练习', path: '/ai-interview' },
  { title: '路径规划', desc: '根据差距分优先级安排学习节奏，减少无效刷题。', action: '生成路径', path: '/roadmap' },
]

const primaryFeatures = [
  {
    path: '/diagnose',
    icon: 'mdi:chart-box-outline',
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-600',
    linkColor: 'text-primary-600',
    title: '能力诊断',
    desc: '把你的背景、目标岗位和当前能力放在同一张图上看清楚。',
  },
  {
    path: '/ai-interview',
    icon: 'mdi:message-processing-outline',
    iconBg: 'bg-secondary-50',
    iconColor: 'text-secondary-600',
    linkColor: 'text-secondary-600',
    title: 'AI 模拟面试',
    desc: '围绕简历和岗位要求追问，让练习更接近真实技术面。',
  },
]

const secondaryFeatures = [
  { path: '/resume', title: '简历优化', desc: '把项目经历重写成更有说服力的 STAR 表达。' },
  { path: '/skills', title: '技能库', desc: '按主题整理知识点，方便针对性补短板。' },
  { path: '/roadmap', title: '学习路径', desc: '把接下来几周该做什么排出先后顺序。' },
  { path: '/community', title: '求职社区', desc: '与同行交流面经、互评简历、分享 offer。' },
]

const designPrinciples = [
  { icon: 'mdi:target', title: '先判断，再行动', desc: '产品先回答"你现在在哪、目标在哪、差多少"，再给练习和学习建议。' },
  { icon: 'mdi:card-outline', title: '卡片只用于关键对比', desc: '上传、图表、结果摘要等强交互内容才做面板，说明文用层级与分隔处理。' },
  { icon: 'mdi:format-align-left', title: '左对齐阅读路径', desc: '正文回归左对齐，让阅读节奏自然流畅，不做花哨排版打断注意力。' },
  { icon: 'mdi:palette-outline', title: '少量 accent 色彩', desc: '色彩用来建立信任和状态反馈，不用"科技感"替代产品判断。' },
]

const personas = [
  { title: '准备秋招的本科生', desc: '需要快速摸清目标岗位门槛和自己的能力缺口。', tag: '高频' },
  { title: '刚开始整理简历的同学', desc: '希望把项目经历讲清楚，并尽快进入可复盘的练习状态。', tag: '适用' },
  { title: '想从刷题转向系统准备的人', desc: '需要一条更完整的能力提升路径，而不是只靠题量堆积。', tag: '推荐' },
]

const testimonials = [
  { name: '李明', role: '后端开发 · 秋招用户', tag: '诊断后 3 周', quote: '以前总觉得只是项目不够亮眼，用完之后才发现真正的问题是表达逻辑和系统设计深度。' },
  { name: '王芳', role: '算法岗 · 应届生', tag: '面试复盘', quote: 'AI 模拟面试不是只问题，它会继续追问我为什么这样做，这点对真实面试很有帮助。' },
  { name: '张伟', role: '前端开发 · 2027 届', tag: '学习路径', quote: '最有用的是它把接下来该学什么排了顺序，我终于不是今天看八股、明天刷题、后天改简历了。' },
]
</script>
