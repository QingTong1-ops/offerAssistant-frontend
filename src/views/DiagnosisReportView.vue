<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <router-link to="/diagnose" class="inline-flex items-center gap-1 text-sm text-surface-500 hover:text-primary-700 transition-colors">
          <iconify-icon icon="mdi:arrow-left"></iconify-icon>
          返回诊断
        </router-link>
      </div>

      <div v-if="loading" class="mt-10 py-16 text-center">
        <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
        <p class="mt-3 text-sm text-surface-500">加载报告中...</p>
      </div>

      <template v-else-if="report">
        <section class="mt-6 rounded-[32px] border border-surface-200 bg-white px-6 py-8 md:px-10 md:py-10 animate-fade-up opacity-0 stagger-2">
          <div class="max-w-3xl">
            <p class="metric-label">诊断报告</p>
            <h1 class="mt-3 text-3xl font-bold text-surface-900">历史诊断结果</h1>
            <p class="mt-4 text-base leading-8 text-surface-600">
              目标岗位：{{ report.target_position || '—' }} · {{ report.created_at?.slice(0, 10) || '' }}
            </p>
          </div>

          <div class="metric-strip mt-8">
            <div class="metric-item">
              <p class="metric-label">综合匹配度</p>
              <p class="metric-value">{{ report.overall_score ?? '—' }}%</p>
              <p class="mt-2 text-sm text-surface-500">AI 评估你当前能力与目标岗位的综合重合度。</p>
            </div>
            <div class="metric-item">
              <p class="metric-label">关键缺口</p>
              <p class="metric-value">{{ report.gap_count_critical ?? '—' }} 项</p>
              <p class="mt-2 text-sm text-surface-500">{{ report.gap_count_moderate ? `另有 ${report.gap_count_moderate} 项一般缺口。` : '' }}</p>
            </div>
            <div class="metric-item">
              <p class="metric-label">建议冲刺周期</p>
              <p class="metric-value">{{ report.suggested_weeks ?? '—' }} 周</p>
              <p class="mt-2 text-sm text-surface-500">用短周期迭代更容易看到进步。</p>
            </div>
          </div>

          <!-- 维度对照雷达图 -->
          <div v-if="report.details?.length" class="section-divider mt-10 pt-10">
            <h2 class="text-xl font-semibold text-surface-900">维度对照</h2>
            <div ref="radarRef" class="mt-5 h-72 w-full max-w-lg mx-auto"></div>
          </div>

          <!-- 优先行动列表 -->
          <div class="section-divider mt-10 pt-10">
            <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>
                <h2 class="text-xl font-semibold text-surface-900">优先行动列表</h2>
                <div v-if="report.improvement_plan?.length" class="mt-5">
                  <div v-for="(plan, i) in report.improvement_plan" :key="plan.dimension + i" class="list-row">
                    <div class="flex gap-4">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold shrink-0"
                            :class="plan.priority === 'high' ? 'bg-rose-50 text-rose-600' : plan.priority === 'medium' ? 'bg-accent-50 text-accent-600' : 'bg-surface-100 text-surface-600'">
                        {{ i + 1 }}
                      </span>
                      <div>
                        <p class="text-sm font-semibold text-surface-900">{{ dimLabel(plan.dimension) }}</p>
                        <p class="mt-1 text-sm leading-6 text-surface-500">{{ plan.suggestion }}</p>
                      </div>
                    </div>
                    <span :class="['info-tag shrink-0', plan.priority === 'high' ? '!bg-rose-50 !text-rose-600' : plan.priority === 'medium' ? '!bg-accent-50 !text-accent-600' : '']">
                      {{ plan.priority === 'high' ? '高优先' : plan.priority === 'medium' ? '中优先' : '低优先' }}
                    </span>
                  </div>
                </div>
                <div v-else class="mt-5 py-8 text-center surface-subtle rounded-[24px]">
                  <p class="text-sm text-surface-500">该报告未包含行动建议数据。</p>
                </div>
              </div>

              <aside class="surface-subtle px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">可改变项</p>
                <div v-if="report.changable_items?.length" class="mt-3 flex flex-wrap gap-2">
                  <span v-for="item in report.changable_items" :key="item" class="rounded-full bg-secondary-50 px-3 py-1 text-xs font-medium text-secondary-700">{{ item }}</span>
                </div>
                <p v-else class="mt-3 text-sm text-surface-500">暂无。</p>

                <p class="mt-5 text-sm font-semibold text-surface-900">不可改变项</p>
                <div v-if="report.unchangable_items?.length" class="mt-3 flex flex-wrap gap-2">
                  <span v-for="item in report.unchangable_items" :key="item" class="rounded-full bg-surface-100 px-3 py-1 text-xs font-medium text-surface-600">{{ item }}</span>
                </div>
                <p v-else class="mt-3 text-sm text-surface-500">暂无。</p>
              </aside>
            </div>
          </div>

          <!-- 维度详情表 -->
          <div v-if="report.details?.length" class="section-divider mt-10 pt-10">
            <h2 class="text-xl font-semibold text-surface-900">各维度详情</h2>
            <div class="mt-5 grid gap-4 md:grid-cols-2">
              <div v-for="d in report.details" :key="d.dimension + d.sub_dimension" class="rounded-[20px] bg-surface-50 px-4 py-3">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ dimLabel(d.dimension) }} · {{ d.sub_dimension }}</p>
                  </div>
                  <div class="text-right">
                    <span class="text-xs text-surface-500">我的 {{ d.user_score }} / 目标 {{ d.target_score }}</span>
                    <span :class="['ml-2 rounded-full px-2 py-0.5 text-xs font-medium', d.gap <= 1 ? 'bg-secondary-50 text-secondary-700' : d.gap <= 3 ? 'bg-accent-50 text-accent-600' : 'bg-rose-50 text-rose-600']">
                      差距 {{ d.gap }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-10 flex flex-wrap gap-3">
            <router-link to="/diagnose" class="btn-primary">重新诊断</router-link>
            <button class="btn-secondary" @click="$router.back()">返回上一页</button>
          </div>
        </section>
      </template>

      <div v-else class="mt-10 py-16 text-center">
        <p class="text-surface-500">报告不存在或无权查看。</p>
        <router-link to="/diagnose" class="btn-primary mt-4 inline-flex">返回诊断</router-link>
      </div>
    </main>
  </div>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { getReport, listReports } from '@/api/diagnosis'

const route = useRoute()
const loading = ref(true)
const report = ref(null)
const radarRef = ref(null)
let radarChart = null

const dimLabelMap = {
  computer_basic: '计算机基础', coding: '编码与框架', project: '项目与实习',
  architecture: '系统与工程', soft_skill: '表达与软技能',
}
const dimLabel = (key) => dimLabelMap[key] || key

const palette = { primary: '#315FD6', secondary: '#17806B', accent: '#D88D14', border: '#DDE3EC', text: '#64748B' }

const initRadar = () => {
  const details = report.value?.details
  if (!details?.length || !radarRef.value) return
  radarChart?.dispose()
  radarChart = echarts.init(radarRef.value)

  const dimKeys = ['computer_basic', 'coding', 'project', 'architecture', 'soft_skill']
  const avgByDim = (dim) => {
    const items = details.filter(d => d.dimension === dim)
    return items.length ? items.reduce((s, i) => s + i.user_score, 0) / items.length : 0
  }
  const tgtByDim = (dim) => {
    const items = details.filter(d => d.dimension === dim)
    return items.length ? items.reduce((s, i) => s + i.target_score, 0) / items.length : 0
  }

  radarChart.setOption({
    radar: {
      indicator: dimKeys.map(k => ({ name: dimLabel(k), max: 10 })),
      shape: 'circle', splitNumber: 4,
      axisName: { color: palette.text, fontSize: 12 },
      splitLine: { lineStyle: { color: palette.border } },
      axisLine: { lineStyle: { color: palette.border } },
      splitArea: { show: false },
    },
    series: [{
      type: 'radar',
      data: [
        { value: dimKeys.map(avgByDim), name: '我的得分', itemStyle: { color: palette.primary }, lineStyle: { color: palette.primary, width: 2.4 }, areaStyle: { color: 'rgba(49, 95, 214, 0.12)' } },
        { value: dimKeys.map(tgtByDim), name: '目标分', itemStyle: { color: palette.secondary }, lineStyle: { color: palette.secondary, width: 2.2 }, areaStyle: { color: 'rgba(23, 128, 107, 0.06)' } },
      ],
    }],
  })
}

const resizeCharts = () => radarChart?.resize()

const loadReport = async () => {
  loading.value = true
  try {
    const id = route.params.id
    if (id) {
      // 查看指定报告
      const res = await getReport(id)
      if (res.code === 0 && res.data) {
        report.value = res.data
      } else {
        report.value = null
      }
    } else {
      // 无 ID → 加载最新一份
      const res = await listReports()
      if (res.code === 0 && res.data?.length) {
        report.value = res.data[0]
      } else {
        report.value = null
      }
    }
  } catch { report.value = null }
  finally { loading.value = false }
}

// 监听 report 变化，DOM 更新后渲染雷达
watch(report, async (val) => {
  if (val?.details?.length) {
    await nextTick()
    initRadar()
  }
}, { flush: 'post' })

watch(() => route.fullPath, () => {
  loadReport()
})

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') {
    requestAnimationFrame(() => resizeCharts())
  }
}

onMounted(() => {
  loadReport()
  window.addEventListener('resize', resizeCharts)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  radarChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>
