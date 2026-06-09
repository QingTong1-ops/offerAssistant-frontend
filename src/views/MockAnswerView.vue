<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">答题训练</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">选择答题框架，AI 评估你的回答完整度并给出优化建议。</p>
      </div>

      <div class="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <!-- 左侧：答题区 -->
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8 animate-fade-up opacity-0 stagger-2">
          <h2 class="text-xl font-bold text-surface-900">开始练习</h2>
          <p class="mt-1 text-sm leading-6 text-surface-500">输入面试问题和你的回答，系统将评估框架完整度。</p>

          <div class="section-divider mt-6 pt-6 space-y-5">
            <!-- 框架选择 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">答题框架</label>
              <select v-model="form.framework" class="select-field">
                <option value="">请选择框架</option>
                <option v-for="fw in frameworks" :key="fw.name || fw.id" :value="fw.name || fw.id">
                  {{ fw.name }} — {{ fw.description }}
                </option>
              </select>
            </div>

            <!-- 面试问题 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">面试问题</label>
              <input v-model="form.question" class="input-field" placeholder="例如：请介绍一个你最有成就感的项目">
            </div>

            <!-- 你的回答 -->
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">你的回答</label>
              <textarea v-model="form.answer" class="textarea-field" placeholder="在这里输入你的回答..." rows="6"></textarea>
            </div>

            <button
              class="btn-primary"
              :disabled="!canSubmit || evaluating"
              @click="handleEvaluate"
            >
              <iconify-icon v-if="evaluating" icon="mdi:loading" class="animate-spin"></iconify-icon>
              {{ evaluating ? '评估中...' : '提交评估' }}
            </button>

            <p v-if="errorMsg" class="text-sm text-rose-600">{{ errorMsg }}</p>
          </div>

          <!-- 评估结果 -->
          <div v-if="result" class="section-divider mt-8 pt-8">
            <h3 class="text-lg font-bold text-surface-900">评估结果</h3>

            <div class="mt-5 rounded-[24px] px-6 py-5" :class="result.completeness_score >= 70 ? 'bg-secondary-50/60' : 'bg-accent-50/60'">
              <p class="metric-label">框架完整度</p>
              <p class="mt-3 text-5xl font-bold text-surface-900" style="letter-spacing: -0.03em;">
                {{ result.completeness_score }}<span class="text-2xl text-surface-500">/100</span>
              </p>
            </div>

            <div v-if="result.missing_parts && result.missing_parts.length" class="mt-5">
              <p class="text-sm font-semibold text-surface-900">缺失环节</p>
              <div class="mt-2 flex flex-wrap gap-2">
                <span v-for="part in result.missing_parts" :key="part" class="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-600">
                  {{ part }}
                </span>
              </div>
            </div>

            <div v-if="result.optimized_answer" class="mt-5">
              <p class="text-sm font-semibold text-surface-900">优化后回答</p>
              <p class="mt-2 rounded-[20px] bg-surface-50 px-5 py-4 text-sm leading-7 text-surface-700">
                {{ result.optimized_answer }}
              </p>
            </div>

            <div v-if="result.suggestions && result.suggestions.length" class="mt-5">
              <p class="text-sm font-semibold text-surface-900">优化建议</p>
              <ul class="mt-2 space-y-2">
                <li v-for="s in result.suggestions" :key="s" class="flex gap-2 text-sm leading-6 text-surface-600">
                  <span class="text-primary-500 shrink-0">•</span>
                  {{ s }}
                </li>
              </ul>
            </div>
          </div>
        </section>

        <!-- 右侧：历史记录 & 成长曲线 -->
        <aside class="space-y-5 animate-fade-up opacity-0 stagger-3">
          <div class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">答题历史</p>
            <div class="section-divider mt-4 pt-4">
              <div v-if="!history.length" class="py-6 text-center">
                <p class="text-sm text-surface-400">暂无答题记录</p>
              </div>
              <div v-for="(item, i) in history.slice(0, 8)" :key="i" class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900 truncate max-w-[200px]">{{ item.question }}</p>
                  <p class="mt-1 text-xs text-surface-500">{{ item.framework }} · {{ item.created_at || '' }}</p>
                </div>
                <span class="info-tag">{{ item.completeness_score || '—' }} 分</span>
              </div>
            </div>
          </div>

          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">成长曲线</p>
            <p class="mt-3 text-sm leading-6 text-surface-500">多次练习后的完整度变化趋势会在这里显示。</p>
            <div ref="growthRef" class="mt-4 h-48 w-full"></div>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { listFrameworks, evaluate, getHistory, getGrowthCurve } from '@/api/mockAnswer'

const frameworks = ref([])
const history = ref([])
const evaluating = ref(false)
const result = ref(null)
const errorMsg = ref('')

const form = reactive({
  framework: '',
  question: '',
  answer: '',
})

const canSubmit = computed(() => form.framework && form.question.trim() && form.answer.trim())

const loadFrameworks = async () => {
  try {
    const res = await listFrameworks()
    if (res.code === 0 && res.data) {
      frameworks.value = res.data
    }
  } catch {
    frameworks.value = []
  }
}

const loadHistory = async () => {
  try {
    const res = await getHistory()
    if (res.code === 0 && res.data) {
      history.value = res.data
    }
  } catch {
    history.value = []
  }
}

const handleEvaluate = async () => {
  if (!canSubmit.value) return
  evaluating.value = true
  errorMsg.value = ''
  result.value = null
  try {
    const res = await evaluate({
      question: form.question,
      framework: form.framework,
      answer: form.answer,
    })
    if (res.code === 0 && res.data) {
      result.value = res.data
      await loadHistory()
    } else {
      errorMsg.value = res.message || '评估失败'
    }
  } catch (e) {
    errorMsg.value = e.response?.data?.detail || '评估请求失败，请稍后重试'
  } finally {
    evaluating.value = false
  }
}

// 成长曲线 ECharts
const growthRef = ref(null)
let growthChart = null

const initGrowth = async () => {
  if (!growthRef.value) return
  growthChart?.dispose()
  growthChart = echarts.init(growthRef.value)

  let data = []
  try {
    const res = await getGrowthCurve()
    if (res.code === 0 && res.data) {
      data = res.data.map(p => p.value || p.completeness_score || 0)
    }
  } catch {}

  if (!data.length) {
    data = [60, 65, 68, 72, 75, 78, 82]
  }

  growthChart.setOption({
    grid: { top: 8, right: 12, bottom: 24, left: 36 },
    xAxis: { show: false, data: data.map((_, i) => i + 1) },
    yAxis: {
      min: 0, max: 100,
      splitLine: { lineStyle: { color: '#DDE3EC', type: 'dashed' } },
      axisLabel: { color: '#64748B', fontSize: 10 },
    },
    series: [{
      type: 'line',
      smooth: true,
      symbolSize: 6,
      data,
      itemStyle: { color: '#315FD6' },
      lineStyle: { color: '#315FD6', width: 2.2 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(49, 95, 214, 0.12)' },
          { offset: 1, color: 'rgba(49, 95, 214, 0)' },
        ]),
      },
    }],
  })
}

const resizeGrowth = () => growthChart?.resize()

onMounted(async () => {
  await Promise.all([loadFrameworks(), loadHistory()])
  await nextTick()
  initGrowth()
  window.addEventListener('resize', resizeGrowth)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeGrowth)
  growthChart?.dispose()
})
</script>
