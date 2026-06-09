<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">岗位门槛库</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">查看不同公司、方向、梯度的校招岗位要求，点击卡片查看完整详情。</p>
      </div>

      <!-- 三列骨架 -->
      <div class="layout-shell mt-8">
        <!-- ═══════════ 左侧栏 ═══════════ -->
        <aside class="layout-sidebar flex flex-col gap-4">
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">方向导航</p>
            <div class="mt-3 flex flex-col gap-2.5">
              <button
                v-for="d in directions"
                :key="d.key"
                class="rounded-[18px] border px-4 py-3 text-left transition-colors"
                :class="filters.direction === d.key ? 'border-primary-200 bg-primary-50/60' : 'border-surface-200 bg-white hover:border-surface-300'"
                @click="filters.direction = filters.direction === d.key ? '' : d.key; selectedId = null; loadData()"
              >
                <span class="block text-sm font-semibold text-surface-900">{{ d.label }}</span>
                <span class="mt-1 block text-xs leading-5 text-surface-500">{{ d.desc }}</span>
              </button>
            </div>
          </div>

          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">筛选条件</p>
            <div class="mt-3 flex flex-col gap-3">
              <div class="relative">
                <input
                  v-model="filters.keyword"
                  class="input-field pl-9 pr-3 py-2 text-sm"
                  placeholder="搜索企业..."
                  @keyup.enter="loadData()"
                />
                <iconify-icon icon="mdi:magnify" class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-surface-400"></iconify-icon>
              </div>
              <select v-model="filters.tier" class="select-field text-sm" @change="selectedId = null; loadData()">
                <option value="">全部梯度</option>
                <option value="大厂">大厂</option>
                <option value="中厂">中厂</option>
                <option value="小厂">小厂</option>
              </select>
              <div class="flex flex-wrap gap-2">
                <span class="rounded-full bg-surface-100 px-3 py-1.5 text-xs text-surface-600">2026 届</span>
                <span class="rounded-full bg-surface-100 px-3 py-1.5 text-xs text-surface-600">实习转正优先</span>
              </div>
            </div>
          </div>
        </aside>

        <!-- ═══════════ 主内容区 ═══════════ -->
        <div class="min-w-0">
          <!-- 控制区 -->
          <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="flex flex-wrap gap-2">
              <button
                v-for="t in ['全部梯度', '大厂', '中厂', '小厂']"
                :key="t"
                class="rounded-full px-3.5 py-2 text-xs font-medium transition-colors"
                :class="(t === '全部梯度' ? !filters.tier : filters.tier === t) ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                @click="filters.tier = (t === '全部梯度' ? '' : t); selectedId = null; loadData()"
              >
                {{ t }}
              </button>
            </div>
            <span class="rounded-[14px] bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600">
              候选岗位 {{ items.length }} 个
              <span v-if="selectedId" class="ml-1 text-surface-400">| 已选中 1 个</span>
            </span>
          </div>

          <!-- 内容区 -->
          <section>
            <div v-if="loading" class="py-16 text-center">
              <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
              <p class="mt-3 text-sm text-surface-500">加载中...</p>
            </div>
            <div v-else-if="!items.length" class="rounded-[28px] border border-surface-200 bg-white px-6 py-20 text-center">
              <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-50 text-surface-400">
                <iconify-icon icon="mdi:briefcase-search-outline" class="text-4xl"></iconify-icon>
              </div>
              <h2 class="mt-5 text-xl font-bold text-surface-900">暂无匹配岗位</h2>
              <p class="mt-2 text-sm leading-6 text-surface-500">调整筛选条件或搜索关键词试试。</p>
            </div>

            <!-- 卡片网格：等高稳定布局 -->
            <div v-else class="grid gap-4 md:grid-cols-2">
              <article
                v-for="jr in items"
                :key="jr.id"
                class="group cursor-pointer rounded-[20px] border bg-white px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                :class="selectedId === jr.id
                  ? 'border-primary-300 bg-primary-50/30 ring-1 ring-primary-200 shadow-sm'
                  : 'border-surface-200 hover:border-primary-200'"
                @click="selectedId = selectedId === jr.id ? null : jr.id"
              >
                <!-- 岗位名称 + 标签行 -->
                <div class="flex items-start justify-between gap-2">
                  <div class="flex-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <h3 class="text-base font-semibold text-surface-900 transition-colors"
                          :class="selectedId === jr.id ? 'text-primary-700' : 'group-hover:text-primary-700'">
                        {{ jr.position_name }}
                      </h3>
                    </div>
                    <p class="mt-0.5 text-xs text-surface-500">
                      {{ jr.company_name || '' }}
                      <span v-if="jr.company_name" class="mx-1.5">·</span>
                      <span class="text-surface-400">{{ jr.direction }}</span>
                    </p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span :class="['rounded-full px-2 py-0.5 text-[11px] font-medium', tierClass(jr.company_tier)]">
                      {{ jr.company_tier }}
                    </span>
                    <span class="rounded-full bg-surface-100 px-2 py-0.5 text-[11px] text-surface-500">{{ jr.semester }}</span>
                  </div>
                </div>

                <!-- 技能标签（3~5个） -->
                <div v-if="parsedSkills(jr).length" class="mt-3 flex flex-wrap gap-1">
                  <span
                    v-for="(sk, i) in parsedSkills(jr).slice(0, 5)"
                    :key="i"
                    class="rounded-full px-2 py-0.5 text-[11px] font-medium"
                    :class="i < 2 ? 'bg-primary-50 text-primary-600' : 'bg-surface-100 text-surface-500'"
                  >{{ sk }}</span>
                  <span v-if="parsedSkills(jr).length > 5" class="text-[11px] text-surface-400 self-center">+{{ parsedSkills(jr).length - 5 }}</span>
                </div>

                <!-- 简短摘要 -->
                <p class="mt-2.5 text-xs leading-5 text-surface-400 line-clamp-1">
                  {{ summaryFor(jr) }}
                </p>

                <!-- hover/选中时显示的操作提示 -->
                <div class="mt-2 flex items-center justify-end transition-all duration-200"
                     :class="selectedId === jr.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'">
                  <span class="text-xs font-medium"
                        :class="selectedId === jr.id ? 'text-primary-600' : 'text-primary-500'">
                    {{ selectedId === jr.id ? '已选中 · 查看右侧详情' : '查看详情 →' }}
                  </span>
                </div>
              </article>
            </div>
          </section>
        </div>

        <!-- ═══════════ 右侧栏：动态详情面板 ═══════════ -->
        <aside class="layout-sidebar flex flex-col gap-4">
          <!-- ===== 已选中岗位的详情面板 ===== -->
          <template v-if="selectedJob">
            <div class="rounded-[20px] border border-primary-200 bg-white px-5 py-5"
                 style="box-shadow: 0 4px 16px rgba(49,95,214,0.08);">
              <div class="flex items-center justify-between gap-2">
                <h4 class="text-base font-bold text-surface-900">{{ selectedJob.position_name }}</h4>
                <button class="flex h-7 w-7 items-center justify-center rounded-full bg-surface-100 text-surface-400 hover:bg-surface-200 hover:text-surface-600 transition-colors"
                        @click="selectedId = null" title="取消选中">
                  <iconify-icon icon="mdi:close" class="text-sm"></iconify-icon>
                </button>
              </div>
              <p class="mt-1 text-xs text-surface-500">
                {{ selectedJob.company_name }} · {{ selectedJob.company_tier }} · {{ selectedJob.semester }}
              </p>

              <div class="mt-4 h-px bg-surface-100"></div>

              <!-- 学历要求 -->
              <div v-if="selectedJob.education_requirement" class="mt-4">
                <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-surface-400">学历要求</p>
                <p class="mt-1.5 text-sm leading-6 text-surface-700">{{ selectedJob.education_requirement }}</p>
              </div>

              <!-- 经验要求 -->
              <div v-if="selectedJob.experience_requirement" class="mt-4">
                <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-surface-400">经验要求</p>
                <p class="mt-1.5 text-sm leading-6 text-surface-700">{{ selectedJob.experience_requirement }}</p>
              </div>

              <!-- 技能要求 -->
              <div v-if="parsedSkills(selectedJob).length" class="mt-4">
                <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-surface-400">技能要求</p>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  <span
                    v-for="(sk, i) in parsedSkills(selectedJob)"
                    :key="i"
                    class="rounded-full px-2.5 py-1 text-xs font-medium"
                    :class="i < 3 ? 'bg-primary-50 text-primary-600' : 'bg-surface-100 text-surface-600'"
                  >{{ sk }}</span>
                </div>
              </div>

              <!-- 加分项 -->
              <div v-if="parsedBonus(selectedJob).length" class="mt-4">
                <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-surface-400">加分项</p>
                <div class="mt-2 flex flex-wrap gap-1.5">
                  <span
                    v-for="(b, i) in parsedBonus(selectedJob)"
                    :key="i"
                    class="rounded-full bg-accent-50 px-2.5 py-1 text-xs font-medium text-accent-700"
                  >{{ b }}</span>
                </div>
              </div>

              <!-- CTA -->
              <div class="mt-5">
                <router-link
                  :to="`/diagnose?jr_id=${selectedJob.id}`"
                  class="btn-primary w-full text-sm"
                >
                  去诊断匹配
                </router-link>
              </div>
            </div>
          </template>

          <!-- ===== 默认态：洞察面板 ===== -->
          <template v-else>
            <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
              <h4 class="text-sm font-semibold text-surface-900">岗位匹配建议</h4>
              <p class="mt-1 text-xs leading-5 text-surface-500">点击左侧任意岗位卡片，右侧将展示该岗位的完整门槛要求。</p>
            </div>

            <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
              <h4 class="text-sm font-semibold text-surface-900">热门门槛词</h4>
              <div class="mt-3 flex flex-wrap gap-2">
                <span class="rounded-full bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-600">项目深度</span>
                <span class="rounded-full bg-accent-50 px-3 py-1.5 text-xs font-medium text-accent-600">高并发</span>
                <span class="rounded-full bg-secondary-50 px-3 py-1.5 text-xs font-medium text-secondary-600">线上排障</span>
                <span class="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600">业务理解</span>
                <span class="rounded-full bg-surface-100 px-3 py-1.5 text-xs font-medium text-surface-600">微服务</span>
              </div>
            </div>

            <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
              <h4 class="text-sm font-semibold text-surface-900">推荐动作</h4>
              <div class="mt-3 flex flex-col gap-2.5">
                <div class="rounded-[18px] border border-surface-200 bg-surface-50 px-3.5 py-3">
                  <p class="text-xs font-semibold text-surface-900">补一段 Redis 实战项目</p>
                  <p class="mt-1 text-xs leading-5 text-surface-500">用于解释缓存穿透、击穿和一致性处理。</p>
                </div>
                <div class="rounded-[18px] border border-surface-200 bg-surface-50 px-3.5 py-3">
                  <p class="text-xs font-semibold text-surface-900">针对目标岗位刷后端题单</p>
                  <p class="mt-1 text-xs leading-5 text-surface-500">优先网络、MySQL 索引、MQ、Linux 这四组。</p>
                </div>
              </div>
            </div>
          </template>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listJobRequirements } from '@/api/jobRequirement'

const loading = ref(false)
const items = ref([])
const selectedId = ref(null)

const directions = [
  { key: '后端', label: '后端开发', desc: '以 Java / Go / Python 岗位画像为主线，适合建立能力地图。' },
  { key: '算法', label: '算法与大模型', desc: '强调数学基础、工程实践和实验能力的组合要求。' },
  { key: '前端', label: '前端与客户端', desc: '更突出项目表达、工程化和交互实现能力。' },
  { key: '测试', label: '测试与质量', desc: '关注自动化测试、CI/CD 和质量管理能力。' },
]

const filters = reactive({
  direction: '',
  tier: '',
  keyword: '',
})

const selectedJob = computed(() => {
  if (!selectedId.value) return null
  return items.value.find(jr => jr.id === selectedId.value) || null
})

const tierClass = (tier) => {
  if (tier === '大厂') return 'bg-rose-50 text-rose-600'
  if (tier === '中厂') return 'bg-accent-50 text-accent-600'
  return 'bg-secondary-50 text-secondary-700'
}

const summaryFor = (jr) => {
  const parts = []
  if (jr.education_requirement) parts.push(jr.education_requirement)
  else if (jr.experience_requirement) parts.push(jr.experience_requirement)
  if (!parts.length && parsedSkills(jr).length) {
    parts.push(`核心技能：${parsedSkills(jr).slice(0, 4).join('、')}`)
  }
  return parts[0] || '点击查看完整岗位要求'
}

const parsedSkills = (jr) => {
  try { const arr = JSON.parse(jr.skill_requirements); return Array.isArray(arr) ? arr : [] } catch { return [] }
}
const parsedBonus = (jr) => {
  try { const arr = JSON.parse(jr.bonus_items); return Array.isArray(arr) ? arr : [] } catch { return [] }
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {}
    if (filters.direction) params.direction = filters.direction
    if (filters.tier) params.tier = filters.tier
    if (filters.keyword?.trim()) params.keyword = filters.keyword.trim()
    const res = await listJobRequirements(params)
    if (res.code === 0 && res.data) {
      items.value = (res.data || []).map(jr => ({ ...jr }))
      // 如果已选中的岗位不在新结果中，清除选中
      if (selectedId.value && !items.value.find(jr => jr.id === selectedId.value)) {
        selectedId.value = null
      }
    }
  } catch {
    items.value = []
  } finally {
    loading.value = false
  }
}

// Escape 键取消选中
const onKeydown = (e) => {
  if (e.key === 'Escape') selectedId.value = null
}

let searchTimer = null
watch(() => filters.keyword, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { selectedId.value = null; loadData() }, 300)
})

onMounted(() => {
  loadData()
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>
