<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <NavBar title="个人中心">
      <template #actions>
        <button
          v-if="!editing"
          class="bg-white border border-gray-200 px-4 py-1.5 rounded text-xs font-bold hover:bg-gray-50"
          @click="startEdit"
        >编辑资料</button>
        <button
          v-else
          class="bg-[#165DFF] text-white px-4 py-1.5 rounded text-xs font-bold shadow-lg shadow-blue-100"
          @click="saveProfile"
        >保存</button>
        <button
          v-if="editing"
          class="bg-gray-100 text-gray-600 px-4 py-1.5 rounded text-xs font-bold ml-2"
          @click="cancelEdit"
        >取消</button>
      </template>
    </NavBar>
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧个人信息 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div class="flex flex-col items-center">
              <!-- 头像区域 -->
              <div class="relative group mb-4">
                <img :src="avatarSrc" alt="用户头像" class="w-24 h-24 rounded-full object-cover border-4 border-gray-100">
                <label class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity" title="更换头像">
                  <iconify-icon class="text-white text-2xl" icon="mdi:camera-plus"></iconify-icon>
                  <input type="file" accept="image/*" class="hidden" @change="handleAvatarChange">
                </label>
                <div v-if="uploadingAvatar" class="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full">
                  <iconify-icon class="text-white text-2xl animate-spin" icon="mdi:loading"></iconify-icon>
                </div>
              </div>
              <h2 v-if="!editing" class="text-xl font-bold">{{ displayName }}</h2>
              <p v-if="!editing" class="text-sm text-gray-500 mb-4">{{ user.school || '暂无学校' }} · {{ user.degree || '暂无学历' }}</p>

              <!-- 编辑表单 -->
              <div v-if="editing" class="w-full space-y-3 mb-4">
                <input v-model="form.name" placeholder="姓名" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                <input v-model="form.school" placeholder="学校" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                <select v-model="form.school_tier" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                  <option value="">学校层次</option>
                  <option value="985">985</option>
                  <option value="211">211</option>
                  <option value="双一流">双一流</option>
                  <option value="QS前100">QS前100</option>
                  <option value="其他">其他</option>
                </select>
                <select v-model="form.degree" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                  <option value="">学历</option>
                  <option value="本科">本科</option>
                  <option value="硕士">硕士</option>
                  <option value="博士">博士</option>
                </select>
                <input v-model="form.major" placeholder="专业" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                <input v-model="form.graduation_year" placeholder="毕业年份（如 2027）" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                <input v-model="form.target_position" placeholder="目标岗位" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                <input v-model="form.target_city" placeholder="目标城市" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                <select v-model="form.target_company_tier" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
                  <option value="">目标企业层次</option>
                  <option value="大厂">大厂</option>
                  <option value="中厂">中厂</option>
                  <option value="小厂">小厂</option>
                </select>
                <input v-model.number="form.internship_count" type="number" min="0" placeholder="实习次数" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#165DFF]">
              </div>

              <!-- 非编辑态标签 -->
              <div v-if="!editing" class="flex items-center gap-2 mb-6">
                <span class="bg-blue-100 text-[#165DFF] text-xs px-2 py-0.5 rounded-full">{{ user.target_position || '目标岗位未设置' }}</span>
                <span class="bg-green-100 text-green-600 text-xs px-2 py-0.5 rounded-full">{{ user.degree || '学历' }}</span>
              </div>

              <div class="w-full space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-sm font-medium">竞争力指数</span>
                  <span class="text-lg font-bold text-[#165DFF]">{{ stats.competitiveness }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-[#165DFF] h-2 rounded-full" style="width: 82%"></div>
                </div>
                <div class="flex justify-between text-xs text-gray-500">
                  <span>竞争力变化</span>
                  <span :class="stats.competitivenessChange >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ stats.competitivenessChange >= 0 ? '+' : '' }}{{ stats.competitivenessChange }}%
                  </span>
                </div>
              </div>

              <p v-if="savingMsg" class="text-xs mt-4" :class="savingMsg.includes('成功') ? 'text-green-600' : 'text-red-500'">{{ savingMsg }}</p>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">个人数据</h2>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">简历版本</span>
                <span class="text-sm font-bold">{{ stats.resumeVersion }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">模拟面试</span>
                <span class="text-sm font-bold">{{ stats.interviews }}次</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">AI面试</span>
                <span class="text-sm font-bold">{{ stats.aiInterviews }}次</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">技能排名</span>
                <span class="text-sm font-bold text-[#165DFF]">{{ stats.rank }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">学习轨迹</h2>
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium">学习时长</span>
                <span class="text-sm font-bold">45小时</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium">完成练习</span>
                <span class="text-sm font-bold">120题</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium">获得徽章</span>
                <span class="text-sm font-bold">8个</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium">连续学习</span>
                <span class="text-sm font-bold text-green-600">7天</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧内容 -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-bold">能力分析</h2>
              <div class="flex items-center gap-2">
                <button
                  v-for="track in tracks"
                  :key="track"
                  :class="['px-3 py-1 rounded-full text-xs font-medium transition-colors',
                    selectedTrack === track ? 'bg-[#165DFF] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
                  @click="selectedTrack = track"
                >{{ track }}</button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="text-sm font-bold mb-4">能力雷达图</h3>
                <div class="w-full h-64" ref="radarChartRef"></div>
              </div>
              <div>
                <h3 class="text-sm font-bold mb-4">能力成长趋势</h3>
                <div class="w-full h-64" ref="growthChartRef"></div>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
            <h2 class="text-xl font-bold mb-6">最近活动</h2>
            <div class="space-y-4">
              <div v-for="activity in activities" :key="activity.id" class="flex items-center justify-between p-3 border-b border-gray-100 last:border-b-0">
                <div class="flex items-center gap-4">
                  <div :class="['w-10 h-10 rounded flex items-center justify-center', activity.iconBg]">
                    <iconify-icon :class="['text-xl', activity.iconColor]" :icon="activity.icon"></iconify-icon>
                  </div>
                  <div>
                    <div class="text-sm font-bold">{{ activity.title }}</div>
                    <div class="text-[10px] text-gray-400 mt-1">{{ activity.description }}</div>
                  </div>
                </div>
                <span class="text-xs text-gray-300">{{ activity.time }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mt-6">
            <h2 class="text-xl font-bold mb-6">推荐课程</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="border border-gray-200 rounded-lg p-4 hover:border-[#165DFF] transition-colors">
                <h3 class="text-sm font-medium mb-2">分布式系统设计实战</h3>
                <p class="text-xs text-gray-600 mb-3">深入学习分布式系统的设计原理和实践技巧，包括一致性协议、分布式事务等核心概念</p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-500">12小时课程</span>
                  <button class="bg-[#165DFF] text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-blue-700 transition-colors">开始学习</button>
                </div>
              </div>
              <div class="border border-gray-200 rounded-lg p-4 hover:border-[#165DFF] transition-colors">
                <h3 class="text-sm font-medium mb-2">高并发系统优化</h3>
                <p class="text-xs text-gray-600 mb-3">学习高并发系统的设计和优化技巧，包括缓存策略、负载均衡、数据库优化等</p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-500">10小时课程</span>
                  <button class="bg-[#165DFF] text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-blue-700 transition-colors">开始学习</button>
                </div>
              </div>
            </div>
          </div>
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

// ── 资料编辑状态 ──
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
  // 默认渐变头像（根据姓名首字生成）
  const initial = encodeURIComponent(user.name?.[0] || user.phone?.[0] || '?')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect fill="%23165DFF" width="96" height="96"/><text x="48" y="62" text-anchor="middle" fill="white" font-size="36" font-family="sans-serif">${initial}</text></svg>`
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

// ── 统计数据（部分暂用占位） ──
const stats = reactive({
  competitiveness: 82.4,
  competitivenessChange: 2.1,
  resumeVersion: '4.2',
  interviews: 28,
  aiInterviews: 12,
  rank: 'TOP 15%'
})

// ── 加载真实资料 ──
const loadProfile = async () => {
  try {
    const res = await getProfile()
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      // 同步到 auth store
      auth.setUser(res.data)
    }
  } catch {
    // 加载失败时使用 store 中的缓存数据
    if (auth.user) Object.assign(user, auth.user)
  }
}

// ── 编辑操作 ──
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

// ── 图表 ──
const selectedTrack = ref('后端开发')
const radarChartRef = ref(null)
const growthChartRef = ref(null)
let radarChart = null
let growthChart = null

const tracks = ['后端开发', '前端开发', '算法工程师', '产品经理']

const activities = ref([
  { id: 1, icon: 'mdi:file-certificate-outline', iconBg: 'bg-blue-50', iconColor: 'text-[#165DFF]', title: '完成《分布式事务》专项测评', description: '得分：92/100 | 超越 95% 同学', time: '昨天 14:20' },
  { id: 2, icon: 'mdi:robot', iconBg: 'bg-green-50', iconColor: 'text-green-600', title: 'AI 模拟面试：字节跳动三面模拟', description: '评分：8.2/10 | 核心缺陷：表达颗粒度不足', time: '2026-04-10' },
  { id: 3, icon: 'mdi:file-document-edit-outline', iconBg: 'bg-amber-50', iconColor: 'text-amber-600', title: '简历 V4.2 版本生成', description: '系统已同步更新至求职驾驶舱', time: '2026-04-09' }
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
      axisName: { color: '#86909C', fontSize: 10 },
      splitLine: { lineStyle: { color: '#F2F3F5' } },
      splitArea: { show: false }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [85, 78, 92, 88, 70],
        itemStyle: { color: '#165DFF' },
        areaStyle: { opacity: 0.1 }
      }]
    }]
  })
}

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  growthChart = echarts.init(growthChartRef.value)
  growthChart.setOption({
    grid: { top: 10, bottom: 40, left: 40, right: 10 },
    xAxis: { type: 'category', data: ['03/12', '03/18', '03/24', '03/30', '04/05', '04/12'], axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: '#86909C', fontSize: 10 } },
    yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#E5E6EB' } }, axisLabel: { color: '#86909C', fontSize: 10 } },
    series: [{
      data: [62, 65, 71, 75, 79, 82], type: 'line', smooth: true, symbolSize: 8,
      itemStyle: { color: '#165DFF' }, lineStyle: { width: 3 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(22, 93, 255, 0.1)' }, { offset: 1, color: 'rgba(22, 93, 255, 0)' }]) }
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
