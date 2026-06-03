<template>
  <div class="app-shell">
    <NavBar />
    <main class="page-shell py-10 md:py-14">
      <div class="animate-fade-up opacity-0">
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">求职看板</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">你的诊断、面试和学习进度汇总。</p>
      </div>

      <section class="metric-strip mt-9 animate-fade-up opacity-0 stagger-2">
        <div v-for="metric in metrics" :key="metric.label" class="metric-item">
          <p class="metric-label">{{ metric.label }}</p>
          <p class="metric-value">{{ metric.value }}</p>
          <p class="mt-2 text-sm text-surface-500">{{ metric.desc }}</p>
        </div>
      </section>

      <section class="mt-10 rounded-[32px] bg-white px-6 py-8 md:px-8 animate-fade-up opacity-0 stagger-3" style="border: 1px solid rgba(221, 227, 236, 0.6); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.02), 0 8px 24px rgba(15, 23, 42, 0.04);">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <h2 class="text-2xl font-bold text-surface-900" style="letter-spacing: -0.02em;">接下来最值得做的三件事</h2>
            <div class="mt-6">
              <div v-for="item in actions" :key="item.title" class="list-row">
                <div class="flex gap-4">
                  <span class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-primary-700" style="background: linear-gradient(135deg, rgba(49, 95, 214, 0.1), rgba(49, 95, 214, 0.04));">{{ item.index }}</span>
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                  </div>
                </div>
                <span class="info-tag">{{ item.tag }}</span>
              </div>
            </div>
          </div>

          <aside class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">看板说明</p>
            <p class="mt-4 text-sm leading-7 text-surface-600 text-pretty">
              未来这里适合放最近一次诊断结论、AI 面试变化趋势和路径完成度。结构上不再默认所有内容都变成卡片，而是保留主次清晰的阅读区域。
            </p>
          </aside>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'

const metrics = [
  { label: '诊断匹配度', value: '72%', desc: '你的当前能力与目标岗位的综合重合度。' },
  { label: '最近面试评分', value: '7.8', desc: '最近一次 AI 面试的总体表现。' },
  { label: '路径完成度', value: '41%', desc: '学习路径中已完成的内容比例。' },
]

const actions = [
  { index: 1, title: '优先补齐系统与工程短板', desc: '围绕缓存、消息队列和服务设计做一次专题冲刺。', tag: '高优先级' },
  { index: 2, title: '把项目经历重写成面试叙述', desc: '确保能说清背景、动作、结果和指标，而不是只列技术栈。', tag: '本周' },
  { index: 3, title: '继续两轮模拟面试', desc: '用练习验证补短板后的表达效果和追问应对。', tag: '建议' },
]
</script>
