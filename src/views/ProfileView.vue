<template>
  <div class="min-h-screen bg-surface-50 flex flex-col">
    <NavBar title="个人中心">
      <template #actions>
        <button
          v-if="!editing"
          class="bg-white border border-surface-200 px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-surface-50 transition-colors"
          @click="startEdit"
        >编辑资料</button>
        <button
          v-else
          class="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary-700 transition-colors"
          @click="saveProfile"
        >保存</button>
        <button
          v-if="editing"
          class="bg-surface-200 text-surface-700 px-4 py-1.5 rounded-lg text-xs font-medium ml-2 hover:bg-surface-300 transition-colors"
          @click="cancelEdit"
        >取消</button>
      </template>
    </NavBar>
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧个人信息 -->
        <div class="lg:col-span-1 space-y-8">
          <!-- 头像 + 基本信息 -->
          <section>
            <div class="flex flex-col items-center">
              <div class="relative group mb-4">
                <img :src="avatarSrc" alt="用户头像" class="w-20 h-20 rounded-full object-cover ring-4 ring-surface-100">
                <label class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity" title="更换头像">
                  <iconify-icon class="text-white text-xl" icon="mdi:camera-plus"></iconify-icon>
                  <input type="file" accept="image/*" class="hidden" @change="handleAvatarChange">
                </label>
                <div v-if="uploadingAvatar" class="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full">
                  <iconify-icon class="text-white text-xl animate-spin" icon="mdi:loading"></iconify-icon>
                </div>
              </div>
              <h2 v-if="!editing" class="text-lg font-bold text-surface-900">{{ displayName }}</h2>
              <p v-if="!editing" class="text-sm text-surface-500">{{ user.school || '暂无学校' }} · {{ user.degree || '暂无学历' }}</p>

              <!-- 编辑表单 -->
              <div v-if="editing" class="w-full space-y-2.5 mb-4">
                <input v-model="form.name" placeholder="姓名" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                <input v-model="form.school" placeholder="学校" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                <select v-model="form.school_tier" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                  <option value="">学校层次</option>
                  <option value="985">985</option>
                  <option value="211">211</option>
                  <option value="双一流">双一流</option>
                  <option value="QS前100">QS前100</option>
                  <option value="其他">其他</option>
                </select>
                <select v-model="form.degree" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                  <option value="">学历</option>
                  <option value="本科">本科</option>
                  <option value="硕士">硕士</option>
                  <option value="博士">博士</option>
                </select>
                <input v-model="form.major" placeholder="专业" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                <input v-model="form.graduation_year" placeholder="毕业年份（如 2027）" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                <input v-model="form.target_position" placeholder="目标岗位" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                <input v-model="form.target_city" placeholder="目标城市" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                <select v-model="form.target_company_tier" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
                  <option value="">目标企业层次</option>
                  <option value="大厂">大厂</option>
                  <option value="中厂">中厂</option>
                  <option value="小厂">小厂</option>
                </select>
                <input v-model.number="form.internship_count" type="number" min="0" placeholder="实习次数" class="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:border-primary-500 bg-white">
              </div>

              <!-- 标签 -->
              <div v-if="!editing" class="flex items-center gap-2 mb-5">
                <span class="bg-primary-50 text-primary-700 text-xs px-2 py-0.5 rounded-full font-medium">{{ user.target_position || '目标岗位未设置' }}</span>
                <span class="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium">{{ user.degree || '学历' }}</span>
              </div>

              <!-- 竞争力 -->
              <div class="w-full space-y-2">
                <div class="flex justify-between items-center">
                  <span class="text-sm text-surface-500">竞争力指数</span>
                  <span class="text-lg font-bold text-primary-600">{{ stats.competitiveness }}</span>
                </div>
                <div class="w-full bg-surface-200 rounded-full h-1.5">
                  <div class="bg-primary-500 h-1.5 rounded-full" style="width: 82%"></div>
                </div>
                <div class="flex justify-between text-xs text-surface-400">
                  <span>本月变化</span>
                  <span :class="stats.competitivenessChange >= 0 ? 'text-emerald-600' : 'text-rose-500'">
                    {{ stats.competitivenessChange >= 0 ? '+' : '' }}{{ stats.competitivenessChange }}%
                  </span>
                </div>
              </div>

              <p v-if="savingMsg" class="text-xs mt-4" :class="savingMsg.includes('成功') ? 'text-emerald-600' : 'text-rose-500'">{{ savingMsg }}</p>
            </div>
          </section>

          <!-- 个人数据 -->
          <section>
            <h3 class="text-xs font-semibold text-surface-400 uppercase tracking-wide mb-3">个人数据</h3>
            <div class="space-y-2.5">
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">简历版本</span>
                <span class="font-semibold text-surface-800">{{ stats.resumeVersion }}</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">模拟面试</span>
                <span class="font-semibold text-surface-800">{{ stats.interviews }} 次</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">AI 面试</span>
                <span class="font-semibold text-surface-800">{{ stats.aiInterviews }} 次</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">技能排名</span>
                <span class="font-semibold text-primary-600">{{ stats.rank }}</span>
              </div>
            </div>
          </section>

          <!-- 学习轨迹 -->
          <section>
            <h3 class="text-xs font-semibold text-surface-400 uppercase tracking-wide mb-3">学习轨迹</h3>
            <div class="space-y-2.5">
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">学习时长</span>
                <span class="font-semibold text-surface-800">45 小时</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">完成练习</span>
                <span class="font-semibold text-surface-800">120 题</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">获得徽章</span>
                <span class="font-semibold text-surface-800">8 个</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-surface-500">连续学习</span>
                <span class="font-semibold text-emerald-600">7 天</span>
              </div>
            </div>
          </section>
        </div>

        <!-- 右侧内容 -->
        <div class="lg:col-span-2 space-y-8">
          <!-- 能力分析 -->
          <section class="bg-white rounded-2xl border border-surface-100 p-6">
            <div class="flex justify-between items-center mb-5">
              <h2 class="text-lg font-bold text-surface-900">能力分析</h2>
              <div class="flex items-center gap-1.5">
                <button
                  v-for="track in tracks"
                  :key="track"
                  :class="['px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                    selectedTrack === track ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-500 hover:bg-surface-200']"
                  @click="selectedTrack = track"
                >{{ track }}</button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="text-sm font-semibold text-surface-500 mb-3 uppercase tracking-wide">能力雷达图</h3>
                <div class="w-full h-64" ref="radarChartRef"></div>
              </div>
              <div>
                <h3 class="text-sm font-semibold text-surface-500 mb-3 uppercase tracking-wide">能力成长趋势</h3>
                <div class="w-full h-64" ref="growthChartRef"></div>
              </div>
            </div>
          </section>

          <!-- 最近活动 -->
          <section class="bg-white rounded-2xl border border-surface-100 p-6">
            <h2 class="text-lg font-bold text-surface-900 mb-1">最近活动</h2>
            <p class="text-xs text-surface-400 mb-5">最近的平台使用记录</p>
            <div class="divide-y divide-surface-100">
              <div v-for="activity in activities" :key="activity.id" class="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                <div class="flex items-center gap-3">
                  <div :class="['w-9 h-9 rounded-xl flex items-center justify-center', activity.iconBg]">
                    <iconify-icon :class="['text-lg', activity.iconColor]" :icon="activity.icon"></iconify-icon>
                  </div>
                  <div>
                    <div class="text-sm font-medium text-surface-800">{{ activity.title }}</div>
                    <div class="text-xs text-surface-400 mt-0.5">{{ activity.description }}</div>
                  </div>
                </div>
                <span class="text-xs text-surface-300">{{ activity.time }}</span>
              </div>
            </div>
          </section>

          <!-- 推荐课程 -->
          <section class="bg-white rounded-2xl border border-surface-100 p-6">
            <h2 class="text-lg font-bold text-surface-900 mb-1">推荐课程</h2>
            <p class="text-xs text-surface-400 mb-5">针对你的技能短板个性化推荐</p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="border border-surface-200 rounded-xl p-4 hover:border-primary-300 hover:bg-primary-50/30 transition-colors cursor-pointer">
                <h3 class="text-sm font-semibold text-surface-800 mb-1.5">分布式系统设计实战</h3>
                <p class="text-xs text-surface-500 mb-4">深入学习分布式系统的设计原理和实践技巧</p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-surface-400">12 小时课程</span>
                  <button class="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary-700 transition-colors">开始学习</button>
                </div>
              </div>
              <div class="border border-surface-200 rounded-xl p-4 hover:border-primary-300 hover:bg-primary-50/30 transition-colors cursor-pointer">
                <h3 class="text-sm font-semibold text-surface-800 mb-1.5">高并发系统优化</h3>
                <p class="text-xs text-surface-500 mb-4">学习高并发系统的设计和优化技巧</p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-surface-400">10 小时课程</span>
                  <button class="bg-primary-600 text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-primary-700 transition-colors">开始学习</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { useAuthStore } from '@/stores/auth'
import { getProfile, updateProfile, uploadAvatar } from '@/api/auth'

const BASE_URL = 'http://localhost:8000'
const auth = useAuthStore()

const editing = ref(false)
const savingMsg = ref('')
const uploadingAvatar = ref(false)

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

const avatarSrc = computed(() => {
  if (user.avatar_url) return BASE_URL + user.avatar_url
  const initial = encodeURIComponent(user.name?.[0] || user.phone?.[0] || '?')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect fill="%234F46E5" width="96" height="96" rx="48"/><text x="48" y="62" text-anchor="middle" fill="white" font-size="36" font-family="sans-serif">${initial}</text></svg>`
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

const stats = reactive({
  competitiveness: 82.4,
  competitivenessChange: 2.1,
  resumeVersion: '4.2',
  interviews: 28,
  aiInterviews: 12,
  rank: 'TOP 15%',
})

const loadProfile = async () => {
  try {
    const res = await getProfile()
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
    }
  } catch {
    if (auth.user) Object.assign(user, auth.user)
  }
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
    } else {
      savingMsg.value = res.message || '保存失败'
    }
  } catch (e) {
    savingMsg.value = e.response?.data?.message || '保存失败，请检查网络'
  }
}

const handleAvatarChange = async (e) => {
  const file = e.target.files?.[0]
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
  } catch (err) {
    savingMsg.value = err.response?.data?.detail || '头像上传失败'
  } finally {
    uploadingAvatar.value = false
    e.target.value = ''
  }
}

const selectedTrack = ref('后端开发')
const radarChartRef = ref(null)
const growthChartRef = ref(null)
let radarChart = null
let growthChart = null

const tracks = ['后端开发', '前端开发', '算法工程师', '产品经理']

const activities = ref([
  { id: 1, icon: 'mdi:file-certificate-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-600', title: '完成《分布式事务》专项测评', description: '得分：92/100 | 超越 95% 同学', time: '昨天 14:20' },
  { id: 2, icon: 'mdi:robot', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', title: 'AI 模拟面试：字节跳动三面模拟', description: '评分：8.2/10 | 核心缺陷：表达颗粒度不足', time: '2026-04-10' },
  { id: 3, icon: 'mdi:file-document-edit-outline', iconBg: 'bg-amber-50', iconColor: 'text-amber-600', title: '简历 V4.2 版本生成', description: '系统已同步更新至求职驾驶舱', time: '2026-04-09' },
])

const initRadarChart = () => {
  if (!radarChartRef.value) return
  radarChart = echarts.init(radarChartRef.value)
  radarChart.setOption({
    radar: {
      indicator: [
        { name: '硬核广度', max: 100 },
        { name: '底层深度', max: 100 },
        { name: '工程实战', max: 100 },
        { name: '算法能力', max: 100 },
        { name: '逻辑表达', max: 100 }
      ],
      shape: 'circle', splitNumber: 4,
      axisName: { color: '#78716C', fontSize: 10 },
      splitLine: { lineStyle: { color: '#E7E5E4' } },
      splitArea: { show: false }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [85, 78, 92, 88, 70],
        itemStyle: { color: '#4F46E5' },
        areaStyle: { opacity: 0.08 }
      }]
    }]
  })
}

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  growthChart = echarts.init(growthChartRef.value)
  growthChart.setOption({
    grid: { top: 10, bottom: 40, left: 40, right: 10 },
    xAxis: { type: 'category', data: ['03/12', '03/18', '03/24', '03/30', '04/05', '04/12'], axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: '#78716C', fontSize: 10 } },
    yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#E7E5E4' } }, axisLabel: { color: '#78716C', fontSize: 10 } },
    series: [{
      data: [62, 65, 71, 75, 79, 82], type: 'line', smooth: true, symbolSize: 8,
      itemStyle: { color: '#4F46E5' }, lineStyle: { width: 3 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(79, 70, 229, 0.1)' }, { offset: 1, color: 'rgba(79, 70, 229, 0)' }]) }
    }]
  })
}

const handleResize = () => { radarChart?.resize(); growthChart?.resize() }

onMounted(async () => {
  await loadProfile()
  initRadarChart()
  initGrowthChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  radarChart?.dispose()
  growthChart?.dispose()
})
</script>
