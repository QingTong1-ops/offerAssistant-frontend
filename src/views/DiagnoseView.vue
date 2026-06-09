<template>
  <div class="app-shell">
    <NavBar title="能力诊断" />

    <section style="border-bottom: 1px solid rgba(221, 227, 236, 0.5); background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(250,251,254,0.8));">
      <div class="page-shell py-9">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div class="animate-fade-up opacity-0">
            <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">能力诊断</h1>
            <p class="mt-2 text-sm leading-6 text-surface-500">完成 5 个步骤，生成你与目标岗位的差距分析报告。</p>
          </div>
          <div class="surface-subtle px-5 py-5 animate-scale-in opacity-0 stagger-2">
            <p class="metric-label">当前进度</p>
            <p class="mt-3 text-4xl font-bold text-surface-900" style="letter-spacing: -0.03em;">0{{ currentStep }}</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">{{ stepItems[currentStep - 1].desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section style="border-bottom: 1px solid rgba(221, 227, 236, 0.4); background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(8px);">
      <div class="page-shell py-5">
        <div class="flex gap-3 overflow-x-auto">
          <button
            v-for="item in stepItems"
            :key="item.step"
            class="min-w-[196px] rounded-[22px] px-4 py-4 text-left transition-all duration-300"
            :class="currentStep === item.step
              ? 'text-primary-700'
              : currentStep > item.step
                ? ''
                : ''"
            :style="currentStep === item.step
              ? 'background: linear-gradient(135deg, rgba(49, 95, 214, 0.08), rgba(49, 95, 214, 0.03)); border: 1px solid rgba(49, 95, 214, 0.15); box-shadow: 0 2px 8px rgba(49, 95, 214, 0.06);'
              : currentStep > item.step
                ? 'background: linear-gradient(135deg, rgba(23, 128, 107, 0.06), rgba(23, 128, 107, 0.02)); border: 1px solid rgba(23, 128, 107, 0.12);'
                : 'background: white; border: 1px solid rgba(221, 227, 236, 0.6);'"
            @click="goToStep(item.step)"
          >
            <p class="text-xs font-semibold uppercase tracking-[0.14em]" :class="currentStep >= item.step ? 'text-primary-700' : 'text-surface-500'">
              Step {{ item.step }}
            </p>
            <p class="mt-2 text-sm font-semibold text-surface-900">{{ item.title }}</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
          </button>
        </div>
      </div>
    </section>

    <main class="page-shell py-8 md:py-10">
      <div v-show="currentStep === 1" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div>
            <p class="metric-label">STEP 1</p>
            <h2 class="mt-3 text-2xl font-bold text-surface-900">校准你的背景和求职目标</h2>
            <p class="mt-3 text-sm leading-7 text-surface-600">
              这一部分用来建立基线。不是为了“填表”，而是为了后续对照岗位门槛时能得到更贴近真实情境的判断。
            </p>
          </div>

          <div class="section-divider mt-8 pt-8">
            <h3 class="text-base font-semibold text-surface-900">教育背景</h3>
            <div class="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学校层次</label>
                <select v-model="profile.schoolTier" class="select-field">
                  <option>985 高校</option>
                  <option>211 高校</option>
                  <option>双非院校</option>
                  <option>海外高校</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学历层次</label>
                <select v-model="profile.degree" class="select-field">
                  <option>本科</option>
                  <option>硕士</option>
                  <option>博士</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">专业方向</label>
                <select v-model="profile.major" class="select-field">
                  <option>软件工程</option>
                  <option>计算机科学与技术</option>
                  <option>人工智能</option>
                  <option>数据科学</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">毕业时间</label>
                <select v-model="profile.graduation" class="select-field">
                  <option>2026 年 6 月</option>
                  <option>2026 年 12 月</option>
                  <option>2027 年 6 月</option>
                  <option>2027 年 12 月</option>
                </select>
              </div>
            </div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <h3 class="text-base font-semibold text-surface-900">求职意向</h3>
            <div class="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标岗位</label>
                <select v-model="profile.position" class="select-field">
                  <option>后端开发工程师</option>
                  <option>前端开发工程师</option>
                  <option>算法工程师</option>
                  <option>测试开发工程师</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标城市</label>
                <select v-model="profile.city" class="select-field">
                  <option>北京</option>
                  <option>上海</option>
                  <option>深圳</option>
                  <option>杭州</option>
                </select>
              </div>
            </div>

            <div class="mt-6">
              <label class="mb-3 block text-sm font-medium text-surface-700">目标公司梯度</label>
              <div class="grid gap-4 md:grid-cols-3">
                <button
                  v-for="tier in companyTiers"
                  :key="tier.name"
                  class="rounded-[22px] border px-4 py-4 text-left transition-colors"
                  :class="profile.companyTier === tier.name ? 'border-primary-200 bg-primary-50' : 'border-surface-200 bg-white hover:border-primary-100 hover:bg-primary-50/40'"
                  @click="profile.companyTier = tier.name"
                >
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="tier.iconBg">
                      <Icon :icon="tier.icon" class="text-xl" :class="tier.iconColor" />
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ tier.name }}</p>
                      <p class="mt-1 text-xs text-surface-500">{{ tier.desc }}</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <h3 class="text-base font-semibold text-surface-900">当前基础自评</h3>
            <div class="mt-5 space-y-5">
              <div v-for="item in scoreItems" :key="item.key">
                <div class="mb-2 flex items-center justify-between">
                  <label class="text-sm font-medium text-surface-700">{{ item.label }}</label>
                  <span class="text-sm font-semibold text-primary-700">{{ scores[item.key] }}%</span>
                </div>
                <input v-model.number="scores[item.key]" class="w-full accent-primary-600" type="range" min="0" max="100">
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-end gap-3">
            <button class="btn-secondary" disabled>上一步</button>
            <button class="btn-primary" @click="currentStep = 2">下一步：岗位对照</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel overflow-hidden">
            <div class="border-b border-surface-200 bg-primary-50/60 px-5 py-4">
              <p class="text-sm font-semibold text-surface-900">实时画像</p>
              <p class="mt-1 text-sm text-surface-500">根据你的自评更新基础能力雷达。</p>
            </div>
            <div class="px-5 py-5">
              <div ref="radarChart1Ref" class="h-72 w-full"></div>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="metric-label">综合基线</p>
            <p class="metric-value">{{ currentScore }}%</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">
              当前最强项是 {{ strongestArea }}，最需要优先补齐的是 {{ weakestArea }}。
            </p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="tip in profileTips" :key="tip" class="list-row">
                <p class="text-sm leading-6 text-surface-600">{{ tip }}</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 2" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p class="metric-label">STEP 2</p>
              <h2 class="mt-3 text-2xl font-bold text-surface-900">和目标岗位门槛做一次有依据的对照</h2>
              <p class="mt-3 text-sm leading-7 text-surface-600">
                这里展示的是岗位能力结构，不是简单列技能清单。你可以先选目标方向，再看每一类要求与你当前准备状态的关系。
              </p>
            </div>
            <div class="min-w-[220px]">
              <label class="mb-2 block text-sm font-medium text-surface-700">目标岗位模板</label>
              <select v-model="selectedBenchmark" class="select-field">
                <option v-for="role in jobRoles" :key="role.key" :value="role.key">{{ role.name }}</option>
              </select>
            </div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div class="surface-subtle px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">{{ activeBenchmark.summary }}</p>
              <p class="mt-2 text-sm leading-7 text-surface-600">{{ activeBenchmark.detail }}</p>
            </div>

            <div class="mt-6">
              <div v-for="item in activeBenchmark.requirements" :key="item.title" class="list-row">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                    <span class="info-tag">{{ item.level }}</span>
                  </div>
                  <p class="mt-2 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                </div>
                <span
                  class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                  :class="item.status === '已具备'
                    ? 'bg-secondary-50 text-secondary-700'
                    : item.status === '接近'
                      ? 'bg-accent-50 text-accent-600'
                      : 'bg-rose-50 text-rose-600'"
                >
                  {{ item.status }}
                </span>
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-between gap-3">
            <button class="btn-secondary" @click="currentStep = 1">上一步</button>
            <button class="btn-primary" @click="currentStep = 3">下一步：多维评估</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">岗位匹配雷达</p>
            <p class="mt-1 text-sm text-surface-500">把你的当前能力和岗位期望放在同一坐标系下看。</p>
            <div ref="matchChartRef" class="mt-4 h-72 w-full"></div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="metric-label">当前匹配度</p>
            <p class="metric-value">{{ matchScore }}%</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">{{ matchSummary }}</p>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 3" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div>
            <p class="metric-label">STEP 3</p>
            <h2 class="mt-3 text-2xl font-bold text-surface-900">按维度补充你的准备情况</h2>
            <p class="mt-3 text-sm leading-7 text-surface-600">
              与其笼统地说“我算法一般、项目还行”，不如把每个维度拆开。这里保留一块连续面板，通过分割线组织内容，而不是把每个维度都包成大卡片。
            </p>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div v-for="section in assessmentSections" :key="section.key" class="list-row">
              <div class="w-full">
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-base font-semibold text-surface-900">{{ section.title }}</p>
                    <p class="mt-1 text-sm text-surface-500">{{ section.desc }}</p>
                  </div>
                  <span class="text-sm font-semibold text-primary-700">{{ section.average.toFixed(1) }}/10</span>
                </div>
                <div class="mt-5 grid gap-4">
                  <div v-for="(label, index) in section.items" :key="label">
                    <div class="mb-2 flex items-center justify-between">
                      <label class="text-sm text-surface-700">{{ label }}</label>
                      <span class="text-xs font-semibold text-surface-500">{{ dimScores[section.key][index] }}/10</span>
                    </div>
                    <input v-model.number="dimScores[section.key][index]" class="w-full accent-primary-600" type="range" min="1" max="10">
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-between gap-3">
            <button class="btn-secondary" @click="currentStep = 2">上一步</button>
            <button class="btn-primary" @click="currentStep = 4">下一步：差距分析</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">评估摘要</p>
            <div class="metric-strip mt-4">
              <div class="metric-item">
                <p class="metric-label">最高维度</p>
                <p class="mt-3 text-xl font-bold text-surface-900">{{ strongestDimension.title }}</p>
              </div>
              <div class="metric-item">
                <p class="metric-label">待补齐</p>
                <p class="mt-3 text-xl font-bold text-surface-900">{{ weakestDimension.title }}</p>
              </div>
              <div class="metric-item">
                <p class="metric-label">整体均值</p>
                <p class="mt-3 text-xl font-bold text-surface-900">{{ dimensionAverage.toFixed(1) }}</p>
              </div>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">阅读建议</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="note in assessmentNotes" :key="note" class="list-row">
                <p class="text-sm leading-6 text-surface-600">{{ note }}</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 4" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div>
            <p class="metric-label">STEP 4</p>
            <h2 class="mt-3 text-2xl font-bold text-surface-900">把差距排出优先级，而不是罗列一堆待学内容</h2>
            <p class="mt-3 text-sm leading-7 text-surface-600">
              真正有用的诊断结果应该告诉你“先补什么最值”，所以这里保留图表和优先级列表两部分，其他解释回到自然排版。
            </p>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div ref="gapChartRef" class="h-80 w-full"></div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div v-for="item in gapItems" :key="item.title" class="list-row">
              <div class="w-full">
                <div class="flex items-center justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <span class="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold" :class="item.badgeClass">{{ item.rank }}</span>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                      <p class="mt-1 text-sm text-surface-500">{{ item.tip }}</p>
                    </div>
                  </div>
                  <span class="text-sm font-semibold" :class="item.textClass">差距 {{ item.gap.toFixed(1) }}</span>
                </div>
                <div class="mt-4 h-2 rounded-full bg-surface-200">
                  <div class="h-2 rounded-full" :class="item.barClass" :style="{ width: `${Math.max(12, item.progress)}%` }"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-between gap-3">
            <button class="btn-secondary" @click="currentStep = 3">上一步</button>
            <button class="btn-primary" @click="currentStep = 5">下一步：生成结果</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">优先级建议</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="plan in studyPlan" :key="plan.title" class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">{{ plan.title }}</p>
                  <p class="mt-1 text-sm text-surface-500">{{ plan.desc }}</p>
                </div>
                <span class="info-tag">{{ plan.weeks }}</span>
              </div>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="metric-label">目标周期</p>
            <p class="metric-value">{{ sprintWeeks }} 周</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">
              按当前差距估算，需要一段聚焦式冲刺，而不是平均撒网式学习。
            </p>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 5">
        <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-8 md:px-10 md:py-10">
          <div class="max-w-3xl">
            <p class="metric-label">STEP 5</p>
            <h2 class="mt-3 text-3xl font-bold text-surface-900">诊断结果已经整理成一份可执行结论。</h2>
            <p class="mt-4 text-base leading-8 text-surface-600">
              这里保留少量真正有用的结果块：总体判断、关键缺口和接下来几周的动作建议。结果页不再被无意义的装饰卡片占满。
            </p>
          </div>

          <div class="metric-strip mt-8">
            <div class="metric-item">
              <p class="metric-label">综合匹配度</p>
              <p class="metric-value">{{ finalMatch }}%</p>
              <p class="mt-2 text-sm text-surface-500">当前背景与目标岗位要求的整体重合程度。</p>
            </div>
            <div class="metric-item">
              <p class="metric-label">关键缺口</p>
              <p class="metric-value">{{ topGapCount }} 项</p>
              <p class="mt-2 text-sm text-surface-500">优先补齐这些内容，收益最高。</p>
            </div>
            <div class="metric-item">
              <p class="metric-label">建议冲刺周期</p>
              <p class="metric-value">{{ sprintWeeks }} 周</p>
              <p class="mt-2 text-sm text-surface-500">用短周期迭代更容易看到进步。</p>
            </div>
          </div>

          <div class="section-divider mt-10 pt-10">
            <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>
                <h3 class="text-xl font-semibold text-surface-900">优先行动列表</h3>
                <div class="mt-5">
                  <div v-for="plan in studyPlan" :key="plan.title" class="list-row">
                    <div class="flex gap-4">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">{{ plan.index }}</span>
                      <div>
                        <p class="text-sm font-semibold text-surface-900">{{ plan.title }}</p>
                        <p class="mt-1 text-sm leading-6 text-surface-500">{{ plan.desc }}</p>
                      </div>
                    </div>
                    <span class="info-tag">{{ plan.weeks }}</span>
                  </div>
                </div>
              </div>

              <aside class="surface-subtle px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">结论摘要</p>
                <p class="mt-4 text-sm leading-7 text-surface-600">
                  你的基础能力已经能够支撑一部分校招岗位，但在 {{ weakestDimension.title }} 和 {{ gapItems[0].title }} 上仍有明显短板。
                  如果把未来 {{ sprintWeeks }} 周聚焦在前三项行动上，拿到更稳定的面试表现是有机会的。
                </p>
              </aside>
            </div>
          </div>

          <div class="mt-10 flex flex-wrap gap-3">
            <button class="btn-secondary" @click="currentStep = 4">返回调整</button>
            <button class="btn-secondary">保存报告</button>
            <button class="btn-primary">分享报告</button>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { getJobRequirements } from '@/api/jobRequirements'
import { submitDiagnosis, getDiagnosisReports, getDiagnosisReportDetail, cognitiveAcknowledge } from '@/api/diagnosis'

const palette = {
  primary: '#315FD6',
  secondary: '#17806B',
  accent: '#D88D14',
  border: '#DDE3EC',
  text: '#64748B',
}

const currentStep = ref(1)
const radarChart1Ref = ref(null)
const matchChartRef = ref(null)
const gapChartRef = ref(null)

const jobRequirements = ref([])
const diagnosisReports = ref([])
const currentReport = ref(null)
const submittingDiagnosis = ref(false)
const diagnosisResult = ref(null)

let radarChart = null
let matchChart = null
let gapChart = null

const profile = reactive({
  schoolTier: '985 高校',
  degree: '本科',
  major: '软件工程',
  graduation: '2026 年 6 月',
  position: '后端开发工程师',
  city: '北京',
  companyTier: '头部互联网',
})

const companyTiers = [
  { name: '头部互联网', desc: '更看重算法、项目和系统思维', icon: 'mdi:crown-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600' },
  { name: '高成长科技', desc: '要求工程能力和业务理解兼顾', icon: 'mdi:rocket-launch-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-600' },
  { name: '企业数字化', desc: '更适合稳扎稳打补基础后切入', icon: 'mdi:office-building-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-600' },
]

const scores = reactive({
  algo: 68,
  lang: 74,
  proj: 58,
  sys: 46,
})

const scoreItems = [
  { key: 'algo', label: '算法与数据结构' },
  { key: 'lang', label: '编程语言与框架' },
  { key: 'proj', label: '项目与实习经历' },
  { key: 'sys', label: '系统设计与工程能力' },
]

const dimScores = reactive({
  basic: [7, 6, 7, 6],
  coding: [8, 7, 7, 6],
  project: [5, 6, 5, 6],
  arch: [4, 3, 5, 4],
  soft: [8, 7, 8, 7],
})

const stepItems = [
  { step: 1, title: '背景校准', desc: '梳理教育背景、岗位目标和能力基线。' },
  { step: 2, title: '岗位对照', desc: '把当前能力放到目标岗位门槛上看。' },
  { step: 3, title: '多维评估', desc: '细化到基础、编码、项目、架构和表达。' },
  { step: 4, title: '差距分析', desc: '提炼最值得优先补齐的能力缺口。' },
  { step: 5, title: '结果生成', desc: '输出一份可执行的行动建议。' },
]

const jobRoles = [
  {
    key: 'backend',
    name: '后端开发工程师',
    summary: '后端岗的核心不只是会写 CRUD，而是对数据流、服务边界和高并发问题有基本工程判断。',
    detail: '如果目标是头部互联网或高成长科技公司，系统设计、数据库与缓存、微服务协作能力的要求会明显更高。',
    targetRadar: [88, 82, 78, 86, 80],
    requirements: [
      { title: '计算机基础', level: '高优先级', status: '接近', desc: '操作系统、网络和数据库基础需要能讲清关键原理。' },
      { title: '工程实践', level: '高优先级', status: '需补齐', desc: '需要有能说明架构取舍、性能优化和问题排查的项目案例。' },
      { title: '系统设计', level: '高优先级', status: '需补齐', desc: '至少要具备缓存、消息队列、服务拆分等常见问题的判断能力。' },
      { title: '编码表达', level: '中优先级', status: '已具备', desc: '语言和框架基础相对稳定，重点是把思路表达得更结构化。' },
    ],
  },
  {
    key: 'frontend',
    name: '前端开发工程师',
    summary: '前端岗更看重交互实现、状态管理和工程化，不只是会写页面。',
    detail: '如果目标岗位偏中后台或复杂业务系统，性能优化、组件抽象和协作能力会是判断重点。',
    targetRadar: [76, 85, 80, 68, 82],
    requirements: [
      { title: '基础能力', level: '高优先级', status: '已具备', desc: 'HTML、CSS、JavaScript 基础需要能解释原理和场景。' },
      { title: '工程化', level: '高优先级', status: '接近', desc: '构建工具、组件化和状态管理能力需要用项目说明。' },
      { title: '性能优化', level: '中优先级', status: '需补齐', desc: '对首屏、缓存策略和渲染优化的认知还需要深化。' },
      { title: '交互表达', level: '中优先级', status: '已具备', desc: '用户体验、协作和问题定位能力适合作为优势强调。' },
    ],
  },
  {
    key: 'algorithm',
    name: '算法工程师',
    summary: '算法岗对数学基础、模型理解和实验复盘能力要求更高，项目表达要能讲出数据和指标。',
    detail: '如果目标偏推荐、搜索或大模型应用方向，还需要把工程落地与业务指标联系起来。',
    targetRadar: [90, 78, 72, 74, 84],
    requirements: [
      { title: '算法基础', level: '高优先级', status: '接近', desc: '刷题只是底线，更重要的是能解释复杂度和模型取舍。' },
      { title: '实验设计', level: '高优先级', status: '需补齐', desc: '需要能说明数据处理、指标选择和实验对比过程。' },
      { title: '工程落地', level: '中优先级', status: '接近', desc: '模型服务化、推理优化和部署经验会拉开差距。' },
      { title: '论文与业务理解', level: '中优先级', status: '已具备', desc: '如果能讲清论文与业务之间的联系，会明显加分。' },
    ],
  },
]

const selectedBenchmark = ref('backend')

const activeBenchmark = computed(() => jobRoles.find((item) => item.key === selectedBenchmark.value) || jobRoles[0])

const currentRadar = computed(() => [
  profile.schoolTier.includes('985') ? 86 : profile.schoolTier.includes('211') ? 78 : 70,
  scores.lang,
  scores.proj + 8,
  scores.sys,
  Math.round((scores.algo + scores.lang + scores.proj + scores.sys) / 4),
])

const currentScore = computed(() => Math.round((scores.algo + scores.lang + scores.proj + scores.sys) / 4))

const strongestArea = computed(() => {
  const map = {
    algo: '算法与数据结构',
    lang: '编程语言与框架',
    proj: '项目与实习经历',
    sys: '系统设计与工程能力',
  }
  return map[Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0]]
})

const weakestArea = computed(() => {
  const map = {
    algo: '算法与数据结构',
    lang: '编程语言与框架',
    proj: '项目与实习经历',
    sys: '系统设计与工程能力',
  }
  return map[Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0]]
})

const profileTips = computed(() => [
  `你的目标岗位是 ${profile.position}，诊断结果会优先围绕这个方向生成。`,
  `${profile.companyTier} 对系统性准备要求更高，建议不要只刷题。`,
  `当前基线 ${currentScore.value}% 说明你已经有起点，但还需要更集中地补短板。`,
])

const matchScore = computed(() => {
  const current = currentRadar.value
  const target = activeBenchmark.value.targetRadar
  const values = current.map((value, index) => Math.max(0, 100 - Math.abs(target[index] - value)))
  return Math.round(values.reduce((sum, item) => sum + item, 0) / values.length)
})

const matchSummary = computed(() => {
  if (matchScore.value >= 80) return '整体匹配度已经进入可冲刺区间，重点是把亮点表达和案例深度再打磨一层。'
  if (matchScore.value >= 65) return '你和目标岗位之间已经有可见重合，但关键差距仍集中在工程深度和项目说服力上。'
  return '当前更适合先聚焦补短板，再进入高强度投递，否则会在技术追问环节承压。'
})

const assessmentSections = computed(() => [
  {
    key: 'basic',
    title: '计算机基础',
    desc: '数据结构、操作系统、网络、数据库',
    items: ['数据结构', '操作系统', '计算机网络', '数据库基础'],
    average: average(dimScores.basic),
  },
  {
    key: 'coding',
    title: '编码与框架',
    desc: '语言熟练度、代码质量、框架理解、调试能力',
    items: ['语言熟练度', '代码质量', '框架理解', '问题定位'],
    average: average(dimScores.coding),
  },
  {
    key: 'project',
    title: '项目与实习',
    desc: '项目复杂度、业务理解、结果指标、复盘能力',
    items: ['项目复杂度', '业务理解', '结果指标', '复盘表达'],
    average: average(dimScores.project),
  },
  {
    key: 'arch',
    title: '系统与工程',
    desc: '架构意识、性能优化、稳定性、工程协作',
    items: ['架构意识', '性能优化', '稳定性设计', '工程协作'],
    average: average(dimScores.arch),
  },
  {
    key: 'soft',
    title: '表达与软技能',
    desc: '逻辑、沟通、追问应对、学习反馈',
    items: ['逻辑表达', '沟通协作', '追问应对', '学习反馈'],
    average: average(dimScores.soft),
  },
])

const strongestDimension = computed(() => [...assessmentSections.value].sort((a, b) => b.average - a.average)[0])
const weakestDimension = computed(() => [...assessmentSections.value].sort((a, b) => a.average - b.average)[0])
const dimensionAverage = computed(() => average(assessmentSections.value.map((item) => item.average)))

const assessmentNotes = computed(() => [
  `你目前最稳定的维度是 ${strongestDimension.value.title}，适合在面试中主动作为亮点展开。`,
  `${weakestDimension.value.title} 是拖低整体判断的关键项，建议与岗位门槛联动补齐。`,
  '如果接下来进入高频面试阶段，表达与项目复盘会直接影响面试官对技术深度的感受。',
])

const gapItems = computed(() => {
  const targets = {
    '计算机基础': 8.2,
    '编码与框架': 8.0,
    '项目与实习': 7.6,
    '系统与工程': 7.8,
    '表达与软技能': 8.0,
  }

  return assessmentSections.value
    .map((section, index) => {
      const gap = Number((targets[section.title] - section.average).toFixed(1))
      const severe = gap >= 2.4
      const moderate = gap >= 1.3
      return {
        rank: index + 1,
        title: section.title,
        gap,
        progress: Math.min(100, Math.round((section.average / targets[section.title]) * 100)),
        tip: severe
          ? '建议单独安排专题冲刺和输出练习。'
          : moderate
            ? '需要用项目案例或题目训练做巩固。'
            : '已经接近岗位标准，重点保持稳定。'
        ,
        barClass: severe ? 'bg-rose-500' : moderate ? 'bg-accent-500' : 'bg-secondary-500',
        textClass: severe ? 'text-rose-600' : moderate ? 'text-accent-600' : 'text-secondary-600',
        badgeClass: severe ? 'bg-rose-50 text-rose-600' : moderate ? 'bg-accent-50 text-accent-600' : 'bg-secondary-50 text-secondary-600',
      }
    })
    .sort((a, b) => b.gap - a.gap)
    .map((item, index) => ({ ...item, rank: index + 1 }))
})

const studyPlan = computed(() => [
  {
    index: 1,
    title: `优先补齐 ${gapItems.value[0]?.title || '系统与工程'}`,
    desc: '围绕目标岗位最常见的追问场景准备可讲清的案例和原理。',
    weeks: '2 周',
  },
  {
    index: 2,
    title: '把项目经历重新整理成可复盘叙述',
    desc: '把背景、问题、动作、结果和指标串成更有说服力的故事线。',
    weeks: '1 周',
  },
  {
    index: 3,
    title: '进入高频模拟面试与复盘',
    desc: '一边练表达，一边验证补短板后的效果，避免准备和输出脱节。',
    weeks: '1 周',
  },
])

const sprintWeeks = computed(() => 4)
const finalMatch = computed(() => Math.round((matchScore.value * 0.6) + (dimensionAverage.value * 10 * 0.4)))
const topGapCount = computed(() => gapItems.value.filter((item) => item.gap >= 1.5).length)

const goToStep = (step) => {
  if (step >= 1 && step <= 5) currentStep.value = step
}

const loadJobRequirements = async () => {
  try {
    const res = await getJobRequirements({
      direction: profile.position,
      tier: profile.companyTier
    })
    jobRequirements.value = res
  } catch (err) {
    console.error('加载岗位门槛失败', err)
  }
}

const submitDiagnosisFn = async () => {
  submittingDiagnosis.value = true
  try {
    const dimensions = Object.entries(dimScores).map(([dimension, subScores]) => {
      return Object.entries(subScores).map(([sub_dimension, score]) => ({
        dimension,
        sub_dimension,
        score
      }))
    }).flat()

    const res = await submitDiagnosis({
      target_position: profile.position,
      target_company_tier: profile.companyTier,
      dimensions
    })
    diagnosisResult.value = res
    currentStep.value = 5
  } catch (err) {
    console.error('提交诊断失败', err)
    alert('诊断失败，请稍后重试')
  } finally {
    submittingDiagnosis.value = false
  }
}

const loadDiagnosisReports = async () => {
  try {
    const res = await getDiagnosisReports()
    diagnosisReports.value = res
  } catch (err) {
    console.error('加载历史报告失败', err)
  }
}

const loadReportDetail = async (reportId) => {
  try {
    const res = await getDiagnosisReportDetail(reportId)
    currentReport.value = res
  } catch (err) {
    console.error('加载报告详情失败', err)
  }
}

const acknowledgeReport = async (reportId) => {
  try {
    await cognitiveAcknowledge(reportId)
    alert('认知校准确认已完成')
  } catch (err) {
    console.error('确认失败', err)
    alert('确认失败，请稍后重试')
  }
}

const createRadarOption = (series) => ({
  tooltip: { show: false },
  radar: {
    indicator: [
      { name: '基础背景', max: 100 },
      { name: '语言框架', max: 100 },
      { name: '项目经历', max: 100 },
      { name: '系统工程', max: 100 },
      { name: '综合准备', max: 100 },
    ],
    splitNumber: 4,
    axisName: { color: palette.text, fontSize: 12 },
    splitLine: { lineStyle: { color: palette.border } },
    splitArea: { show: false },
    axisLine: { lineStyle: { color: palette.border } },
  },
  series: [
    {
      type: 'radar',
      data: series,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2.4 },
    },
  ],
})

const createGapOption = () => ({
  tooltip: { show: false },
  radar: {
    indicator: assessmentSections.value.map((item) => ({ name: item.title, max: 10 })),
    splitNumber: 5,
    axisName: { color: palette.text, fontSize: 12 },
    splitLine: { lineStyle: { color: palette.border } },
    splitArea: { show: false },
    axisLine: { lineStyle: { color: palette.border } },
  },
  series: [
    {
      type: 'radar',
      data: [
        {
          value: assessmentSections.value.map((item) => Number(item.average.toFixed(1))),
          name: '当前能力',
          itemStyle: { color: palette.primary },
          lineStyle: { color: palette.primary, width: 2.4 },
          areaStyle: { color: 'rgba(49, 95, 214, 0.14)' },
        },
        {
          value: [8.2, 8.0, 7.6, 7.8, 8.0],
          name: '目标要求',
          itemStyle: { color: palette.secondary },
          lineStyle: { color: palette.secondary, width: 2.2 },
          areaStyle: { color: 'rgba(23, 128, 107, 0.06)' },
        },
      ],
    },
  ],
})

const initRadarChart = () => {
  if (!radarChart1Ref.value) return
  radarChart?.dispose()
  radarChart = echarts.init(radarChart1Ref.value)
  radarChart.setOption(createRadarOption([
    {
      value: currentRadar.value,
      itemStyle: { color: palette.primary },
      lineStyle: { color: palette.primary },
      areaStyle: { color: 'rgba(49, 95, 214, 0.14)' },
    },
  ]))
}

const initMatchChart = () => {
  if (!matchChartRef.value) return
  matchChart?.dispose()
  matchChart = echarts.init(matchChartRef.value)
  matchChart.setOption(createRadarOption([
    {
      value: currentRadar.value,
      name: '当前能力',
      itemStyle: { color: palette.primary },
      lineStyle: { color: palette.primary },
      areaStyle: { color: 'rgba(49, 95, 214, 0.1)' },
    },
    {
      value: activeBenchmark.value.targetRadar,
      name: '岗位要求',
      itemStyle: { color: palette.accent },
      lineStyle: { color: palette.accent },
      areaStyle: { color: 'rgba(216, 141, 20, 0.08)' },
    },
  ]))
}

const initGapChart = () => {
  if (!gapChartRef.value) return
  gapChart?.dispose()
  gapChart = echarts.init(gapChartRef.value)
  gapChart.setOption(createGapOption())
}

const refreshVisibleCharts = async () => {
  await nextTick()
  if (currentStep.value === 1) initRadarChart()
  if (currentStep.value === 2) initMatchChart()
  if (currentStep.value === 4) initGapChart()
}

const resizeCharts = () => {
  radarChart?.resize()
  matchChart?.resize()
  gapChart?.resize()
}

watch(currentStep, refreshVisibleCharts)

watch(
  () => [
    scores.algo,
    scores.lang,
    scores.proj,
    scores.sys,
    selectedBenchmark.value,
    ...dimScores.basic,
    ...dimScores.coding,
    ...dimScores.project,
    ...dimScores.arch,
    ...dimScores.soft,
  ],
  () => {
    if (currentStep.value === 1) initRadarChart()
    if (currentStep.value === 2) initMatchChart()
    if (currentStep.value === 4) initGapChart()
  },
)

onMounted(() => {
  refreshVisibleCharts()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  radarChart?.dispose()
  matchChart?.dispose()
  gapChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
})

function average(values) {
  return values.reduce((sum, item) => sum + item, 0) / values.length
}
</script>
