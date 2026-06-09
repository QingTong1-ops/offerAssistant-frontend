<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">个人中心</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">管理你的资料、能力画像和求职动态。</p>
      </div>

      <section class="mt-10 grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside class="space-y-6">
          <section class="surface-panel px-6 py-6">
            <div class="flex flex-col items-center text-center">
              <div class="relative group">
                <img :src="avatarSrc" alt="用户头像" class="h-24 w-24 rounded-full object-cover ring-4 ring-surface-100">
                <label class="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/35 opacity-0 transition-opacity group-hover:opacity-100" title="更换头像">
                  <Icon icon="mdi:camera-plus" class="text-2xl text-white" />
                  <input type="file" accept="image/*" class="hidden" @change="handleAvatarChange">
                </label>
                <div v-if="uploadingAvatar" class="absolute inset-0 flex items-center justify-center rounded-full bg-black/30">
                  <Icon icon="mdi:loading" class="animate-spin text-2xl text-white" />
                </div>
              </div>

              <h2 class="mt-5 text-2xl font-bold text-surface-900">{{ displayName }}</h2>
              <p class="mt-2 text-sm text-surface-500">{{ user.school || '未填写学校' }} · {{ user.degree || '未填写学历' }}</p>
              <div class="mt-4 flex flex-wrap justify-center gap-2">
                <span class="info-tag">{{ user.target_position || '目标岗位未设置' }}</span>
                <span class="info-tag">{{ user.target_city || '目标城市未设置' }}</span>
              </div>

              <div class="mt-6 flex flex-wrap justify-center gap-3">
                <button v-if="!editing" class="btn-primary px-4 py-2.5" @click="startEdit">编辑资料</button>
                <template v-else>
                  <button class="btn-primary px-4 py-2.5" @click="saveProfile">保存修改</button>
                  <button class="btn-secondary px-4 py-2.5" @click="cancelEdit">取消</button>
                </template>
                <button class="btn-tonal px-4 py-2.5" @click="loadMaskedProfile">查看脱敏资料</button>
              </div>

              <p v-if="savingMsg" class="mt-4 text-sm" :class="savingMsg.includes('成功') ? 'text-secondary-700' : 'text-rose-600'">{{ savingMsg }}</p>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">求职竞争力</p>
            <div class="mt-4">
              <div class="flex items-end justify-between gap-3">
                <div>
                  <p class="metric-label">综合指数</p>
                  <p class="mt-2 text-4xl font-bold text-surface-900">{{ stats.competitiveness }}</p>
                </div>
                <span :class="stats.competitivenessChange >= 0 ? 'text-secondary-700' : 'text-rose-600'" class="text-sm font-semibold">
                  {{ stats.competitivenessChange >= 0 ? '+' : '' }}{{ stats.competitivenessChange }}%
                </span>
              </div>
              <div class="mt-4 h-2 rounded-full bg-surface-200">
                <div class="h-2 rounded-full bg-primary-600" :style="{ width: `${Math.min(100, stats.competitiveness)}%` }"></div>
              </div>
            </div>

            <div class="section-divider mt-5 pt-5">
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">简历版本</p>
                  <p class="mt-1 text-sm text-surface-500">最近正在使用的简历版本。</p>
                </div>
                <span class="info-tag">{{ stats.resumeVersion }}</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">AI 面试</p>
                  <p class="mt-1 text-sm text-surface-500">累计已完成的模拟面试轮次。</p>
                </div>
                <span class="info-tag">{{ stats.aiInterviews }} 次</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">技能排名</p>
                  <p class="mt-1 text-sm text-surface-500">当前平台相对位置。</p>
                </div>
                <span class="info-tag">{{ stats.rank }}</span>
              </div>
            </div>
          </section>
        </aside>

        <div class="space-y-6">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">资料信息</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">个人档案</h2>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="track in tracks"
                  :key="track.label"
                  class="rounded-full px-4 py-2 text-sm font-medium transition-colors"
                  :class="selectedTrack === track.key ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                  @click="selectedTrack = track.key"
                >
                  {{ track.label }}
                </button>
              </div>
            </div>

            <div v-if="editing" class="grid gap-4 pt-6 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">姓名</label>
                <input v-model="form.name" class="input-field" placeholder="请输入姓名">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学校</label>
                <input v-model="form.school" class="input-field" placeholder="请输入学校">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学校层次</label>
                <select v-model="form.school_tier" class="select-field">
                  <option value="">请选择</option>
                  <option value="985">985</option>
                  <option value="211">211</option>
                  <option value="双一流">双一流</option>
                  <option value="QS前100">QS 前 100</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学历</label>
                <select v-model="form.degree" class="select-field">
                  <option value="">请选择</option>
                  <option value="本科">本科</option>
                  <option value="硕士">硕士</option>
                  <option value="博士">博士</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">专业</label>
                <input v-model="form.major" class="input-field" placeholder="请输入专业">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">毕业年份</label>
                <input v-model="form.graduation_year" class="input-field" placeholder="如 2027">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标岗位</label>
                <input v-model="form.target_position" class="input-field" placeholder="请输入目标岗位">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标城市</label>
                <input v-model="form.target_city" class="input-field" placeholder="请输入目标城市">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标公司层次</label>
                <select v-model="form.target_company_tier" class="select-field">
                  <option value="">请选择</option>
                  <option value="大厂">大厂</option>
                  <option value="中厂">中厂</option>
                  <option value="创业公司">创业公司</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">实习次数</label>
                <input v-model.number="form.internship_count" type="number" min="0" class="input-field" placeholder="请输入实习次数">
              </div>
            </div>

            <div v-else class="grid gap-5 pt-6 md:grid-cols-2">
              <div v-for="field in profileFields" :key="field.label" class="rounded-[22px] bg-surface-50 px-5 py-4">
                <p class="metric-label">{{ field.label }}</p>
                <p class="mt-3 text-base font-semibold text-surface-900">{{ field.value }}</p>
              </div>
            </div>
          </section>

          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div>
              <p class="metric-label">能力分析</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentTrack.label }}</h2>
            </div>

            <div class="mt-6 grid gap-8 lg:grid-cols-2">
              <div>
                <p class="text-sm font-semibold text-surface-900">能力雷达</p>
                <div ref="radarChartRef" class="mt-4 h-72 w-full"></div>
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">成长趋势</p>
                <div ref="growthChartRef" class="mt-4 h-72 w-full"></div>
              </div>
            </div>
          </section>

          <section class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div class="surface-panel px-6 py-6">
              <p class="metric-label">最近活动</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">最近在平台上的动作</h2>
              <div class="mt-6">
                <div v-for="activity in activities" :key="activity.id" class="list-row">
                  <div class="flex gap-4">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="activity.iconBg">
                      <Icon :icon="activity.icon" :class="['text-xl', activity.iconColor]" />
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ activity.title }}</p>
                      <p class="mt-1 text-sm leading-6 text-surface-500">{{ activity.description }}</p>
                    </div>
                  </div>
                  <span class="text-xs text-surface-400">{{ activity.time }}</span>
                </div>
              </div>
            </div>

            <div class="surface-panel px-6 py-6">
              <p class="metric-label">推荐课程</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">围绕短板的下一步建议</h2>
              <div class="mt-6">
                <div v-for="course in courses" :key="course.title" class="list-row">
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ course.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ course.desc }}</p>
                  </div>
                  <button class="btn-tonal shrink-0">开始学习</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { getProfile, updateProfile, uploadAvatar, getMaskedProfile } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const BASE_URL = 'http://localhost:8000'
const auth = useAuthStore()

const editing = ref(false)
const savingMsg = ref('')
const uploadingAvatar = ref(false)
const showMaskedProfile = ref(false)
const maskedProfile = ref(null)

const user = reactive({
  name: '',
  phone: '',
  email: '',
  school: '',
  school_tier: '',
  degree: '',
  major: '',
  graduation_year: '',
  target_position: '',
  target_city: '',
  target_company_tier: '',
  internship_count: 0,
  avatar_url: '',
})

const form = reactive({
  name: '',
  school: '',
  school_tier: '',
  degree: '',
  major: '',
  graduation_year: '',
  target_position: '',
  target_city: '',
  target_company_tier: '',
  internship_count: 0,
})

const displayName = computed(() => user.name || user.phone || user.email || '用户')

const avatarSrc = computed(() => {
  if (user.avatar_url) return BASE_URL + user.avatar_url
  const initial = encodeURIComponent(displayName.value[0] || '求')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect fill="%23315FD6" width="96" height="96" rx="48"/><text x="48" y="62" text-anchor="middle" fill="white" font-size="36" font-family="sans-serif">${initial}</text></svg>`
})

const stats = reactive({
  competitiveness: 82.4,
  competitivenessChange: 2.1,
  resumeVersion: '4.2',
  interviews: 28,
  aiInterviews: 12,
  rank: 'TOP 15%',
})

const tracks = [
  {
    key: 'backend',
    label: '后端开发',
    radar: [85, 78, 92, 88, 70],
    growth: [62, 65, 71, 75, 79, 82],
  },
  {
    key: 'frontend',
    label: '前端开发',
    radar: [78, 72, 80, 68, 82],
    growth: [58, 61, 67, 70, 74, 77],
  },
  {
    key: 'algorithm',
    label: '算法工程',
    radar: [90, 84, 68, 76, 73],
    growth: [55, 58, 63, 69, 73, 76],
  },
  {
    key: 'product',
    label: '产品经理',
    radar: [70, 65, 74, 80, 88],
    growth: [60, 63, 66, 70, 75, 78],
  },
]

const selectedTrack = ref('backend')
const currentTrack = computed(() => tracks.find((item) => item.key === selectedTrack.value) || tracks[0])

const activities = [
  {
    id: 1,
    icon: 'mdi:file-certificate-outline',
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-700',
    title: '完成《分布式事务》专项测评',
    description: '得分 92/100，超过 95% 的同学，基础已经比较稳。',
    time: '昨天 14:20',
  },
  {
    id: 2,
    icon: 'mdi:robot-outline',
    iconBg: 'bg-secondary-50',
    iconColor: 'text-secondary-700',
    title: '完成一轮 AI 模拟面试',
    description: '当前主要短板集中在表达颗粒度和系统设计展开方式。',
    time: '2026-04-10',
  },
  {
    id: 3,
    icon: 'mdi:file-document-edit-outline',
    iconBg: 'bg-accent-50',
    iconColor: 'text-accent-600',
    title: '生成简历 V4.2',
    description: '最近一次修改已经同步到当前求职资料。',
    time: '2026-04-09',
  },
]

const courses = [
  { title: '分布式系统设计实战', desc: '适合继续补齐后端岗高频追问中的缓存、消息队列和一致性问题。' },
  { title: '高并发系统优化', desc: '用更接近真实系统的场景训练你的工程判断和问题定位能力。' },
]

const profileFields = computed(() => [
  { label: '学校', value: user.school || '未填写' },
  { label: '学校层次', value: user.school_tier || '未填写' },
  { label: '学历', value: user.degree || '未填写' },
  { label: '专业', value: user.major || '未填写' },
  { label: '毕业年份', value: user.graduation_year || '未填写' },
  { label: '目标岗位', value: user.target_position || '未填写' },
  { label: '目标城市', value: user.target_city || '未填写' },
  { label: '实习次数', value: `${user.internship_count || 0} 次` },
])

const loadProfile = async () => {
  try {
    const res = await getProfile()
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
      return
    }
  } catch {}

  if (auth.user) Object.assign(user, auth.user)
}

const startEdit = () => {
  form.name = user.name || ''
  form.school = user.school || ''
  form.school_tier = user.school_tier || ''
  form.degree = user.degree || ''
  form.major = user.major || ''
  form.graduation_year = user.graduation_year || ''
  form.target_position = user.target_position || ''
  form.target_city = user.target_city || ''
  form.target_company_tier = user.target_company_tier || ''
  form.internship_count = user.internship_count || 0
  editing.value = true
  savingMsg.value = ''
}

const cancelEdit = () => {
  editing.value = false
  savingMsg.value = ''
}

const saveProfile = async () => {
  savingMsg.value = ''
  try {
    const res = await updateProfile(form)
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
      editing.value = false
      savingMsg.value = '保存成功'
      setTimeout(() => { savingMsg.value = '' }, 2000)
      return
    }
    savingMsg.value = res.message || '保存失败'
  } catch (error) {
    savingMsg.value = error.response?.data?.message || '保存失败，请检查网络连接'
  }
}

const handleAvatarChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  if (file.size > 2 * 1024 * 1024) {
    savingMsg.value = '头像文件不能超过 2MB'
    return
  }

  uploadingAvatar.value = true
  savingMsg.value = ''
  try {
    const res = await uploadAvatar(file)
    if (res.code === 0 && res.data) {
      user.avatar_url = res.data.avatar_url
      auth.setUser({ ...user, avatar_url: res.data.avatar_url })
      savingMsg.value = '头像已更新'
      setTimeout(() => { savingMsg.value = '' }, 2000)
    } else {
      savingMsg.value = res.message || '上传失败'
    }
  } catch (error) {
    savingMsg.value = error.response?.data?.detail || '头像上传失败'
  } finally {
    uploadingAvatar.value = false
    event.target.value = ''
  }
}

const loadMaskedProfile = async () => {
  try {
    const res = await getMaskedProfile()
    maskedProfile.value = res
    showMaskedProfile.value = true
  } catch (err) {
    console.error('获取脱敏资料失败', err)
    alert('获取脱敏资料失败，请稍后重试')
  }
}

const radarChartRef = ref(null)
const growthChartRef = ref(null)
let radarChart = null
let growthChart = null

const chartPalette = {
  primary: '#315FD6',
  border: '#DDE3EC',
  text: '#64748B',
}

const initRadarChart = () => {
  if (!radarChartRef.value) return
  radarChart?.dispose()
  radarChart = echarts.init(radarChartRef.value)
  radarChart.setOption({
    radar: {
      indicator: [
        { name: '硬核广度', max: 100 },
        { name: '底层深度', max: 100 },
        { name: '工程实战', max: 100 },
        { name: '算法能力', max: 100 },
        { name: '逻辑表达', max: 100 },
      ],
      shape: 'circle',
      splitNumber: 4,
      axisName: { color: chartPalette.text, fontSize: 11 },
      splitLine: { lineStyle: { color: chartPalette.border } },
      axisLine: { lineStyle: { color: chartPalette.border } },
      splitArea: { show: false },
    },
    series: [{
      type: 'radar',
      data: [{
        value: currentTrack.value.radar,
        itemStyle: { color: chartPalette.primary },
        lineStyle: { color: chartPalette.primary, width: 2.2 },
        areaStyle: { color: 'rgba(49, 95, 214, 0.12)' },
      }],
    }],
  })
}

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  growthChart?.dispose()
  growthChart = echarts.init(growthChartRef.value)
  growthChart.setOption({
    grid: { top: 20, right: 16, bottom: 32, left: 42 },
    xAxis: {
      type: 'category',
      data: ['03/12', '03/18', '03/24', '03/30', '04/05', '04/12'],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: chartPalette.text, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: chartPalette.border, type: 'dashed' } },
      axisLabel: { color: chartPalette.text, fontSize: 11 },
    },
    series: [{
      type: 'line',
      smooth: true,
      symbolSize: 8,
      data: currentTrack.value.growth,
      itemStyle: { color: chartPalette.primary },
      lineStyle: { color: chartPalette.primary, width: 2.5 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(49, 95, 214, 0.14)' },
          { offset: 1, color: 'rgba(49, 95, 214, 0)' },
        ]),
      },
    }],
  })
}

const resizeCharts = () => {
  radarChart?.resize()
  growthChart?.resize()
}

watch(selectedTrack, () => {
  initRadarChart()
  initGrowthChart()
})

onMounted(async () => {
  await loadProfile()
  initRadarChart()
  initGrowthChart()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  radarChart?.dispose()
  growthChart?.dispose()
})
</script>
