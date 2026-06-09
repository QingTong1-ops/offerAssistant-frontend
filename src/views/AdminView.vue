<template>
  <div class="app-shell">
    <header class="sticky top-0 z-30 border-b border-surface-200 bg-white/90 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div class="flex items-center gap-3">
          <span class="text-xl font-bold text-surface-900">管理后台</span>
          <span class="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600">Admin</span>
        </div>
        <button class="btn-tonal px-4 py-2" @click="handleLogout">退出管理</button>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-6 py-8">
      <div class="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-surface-900">管理面板</h1>
          <p class="mt-1 text-sm text-surface-500">用户管理、题库管理、数据概览</p>
        </div>
        <div class="flex gap-3">
          <button
            v-for="tab in adminTabs"
            :key="tab.key"
            class="rounded-xl px-5 py-2.5 text-sm font-medium transition-all"
            :class="currentTab === tab.key ? 'bg-primary-600 text-white shadow-md' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
            @click="currentTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <section v-if="currentTab === 'dashboard'" class="space-y-8">
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="stat in dashboardStats" :key="stat.label" class="surface-panel px-6 py-5">
            <p class="text-sm text-surface-500">{{ stat.label }}</p>
            <p class="mt-2 text-3xl font-bold text-surface-900">{{ stat.value }}</p>
            <p class="mt-1 text-xs" :class="stat.trendClass">{{ stat.trend }}</p>
          </div>
        </div>

        <div v-if="userList.length" class="surface-panel px-6 py-6">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 class="text-lg font-semibold text-surface-900">用户列表</h2>
            <div class="flex gap-3">
              <input
                v-model="userKeyword"
                type="text"
                placeholder="搜索手机号/邮箱/姓名..."
                class="input-field w-64"
                @input="onUserSearch"
              />
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-surface-200 text-surface-500">
                  <th class="pb-3 font-medium">ID</th>
                  <th class="pb-3 font-medium">手机号</th>
                  <th class="pb-3 font-medium">邮箱</th>
                  <th class="pb-3 font-medium">姓名</th>
                  <th class="pb-3 font-medium">学校</th>
                  <th class="pb-3 font-medium">目标岗位</th>
                  <th class="pb-3 font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in userList" :key="u.id" class="border-b border-surface-100 hover:bg-surface-50">
                  <td class="py-3 text-surface-900">{{ u.id }}</td>
                  <td class="py-3">{{ u.phone || '-' }}</td>
                  <td class="py-3">{{ u.email || '-' }}</td>
                  <td class="py-3 font-medium text-surface-900">{{ u.name || '-' }}</td>
                  <td class="py-3">{{ u.school || '-' }}</td>
                  <td class="py-3">{{ u.target_position || '-' }}</td>
                  <td class="py-3">
                    <span class="rounded-full px-2.5 py-0.5 text-xs font-medium" :class="u.is_active ? 'bg-green-50 text-green-600' : 'bg-rose-50 text-rose-600'">
                      {{ u.is_active ? '正常' : '已禁用' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="mt-4 flex items-center justify-between text-sm text-surface-500">
            <span>共 {{ userTotal }} 条记录</span>
            <div class="flex gap-2">
              <button :disabled="userPage <= 1" class="btn-tonal px-3 py-1.5 text-xs" @click="userPage--; loadUsers()">上一页</button>
              <span class="self-center px-2">{{ userPage }} / {{ Math.ceil(userTotal / userSize) || 1 }}</span>
              <button :disabled="userPage >= Math.ceil(userTotal / userSize)" class="btn-tonal px-3 py-1.5 text-xs" @click="userPage++; loadUsers()">下一页</button>
            </div>
          </div>
        </div>

        <div class="surface-panel px-6 py-6">
          <h2 class="mb-5 text-lg font-semibold text-surface-900">更新学期</h2>
          <div class="flex items-center gap-4">
            <input v-model="semester" type="text" placeholder="例如：2026-2027学年第一学期" class="input-field max-w-md" />
            <button class="btn-primary px-5 py-2.5" :disabled="!semester" @click="handleUpdateSemester">更新学期</button>
          </div>
        </div>
      </section>

      <section v-if="currentTab === 'questions'" class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="text-lg font-semibold text-surface-900">题库管理</h2>
          <button class="btn-primary px-5 py-2.5" @click="openQuestionDialog()">创建题目</button>
        </div>

        <div v-if="questionList.length" class="space-y-3">
          <div v-for="q in questionList" :key="q.id" class="surface-panel flex items-center justify-between gap-4 px-5 py-4">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-surface-900">{{ q.title }}</p>
              <div class="mt-1 flex flex-wrap gap-2">
                <span class="info-tag">{{ q.direction }}</span>
                <span class="info-tag">{{ q.category }}</span>
                <span class="info-tag">{{ getDifficultyText(q.difficulty) }}</span>
                <span class="info-tag">{{ q.question_type === 'choice' ? '选择题' : '实操题' }}</span>
              </div>
            </div>
            <div class="flex shrink-0 gap-2">
              <button class="btn-tonal px-3 py-1.5 text-xs" @click="openQuestionDialog(q)">编辑</button>
              <button class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50" @click="handleDeleteQuestion(q.id)">删除</button>
            </div>
          </div>
        </div>
        <div v-else class="surface-subtle px-6 py-12 text-center text-surface-500">暂无题目数据</div>

        <div class="flex items-center justify-between text-sm text-surface-500">
          <span>共 {{ questionTotal }} 条</span>
          <div class="flex gap-2">
            <button :disabled="questionPage <= 1" class="btn-tonal px-3 py-1.5 text-xs" @click="questionPage--; loadQuestions()">上一页</button>
            <span class="self-center px-2">{{ questionPage }}</span>
            <button class="btn-tonal px-3 py-1.5 text-xs" @click="questionPage++; loadQuestions()">下一页</button>
          </div>
        </div>
      </section>

      <section v-if="currentTab === 'requirements'" class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h2 class="text-lg font-semibold text-surface-900">岗位门槛管理</h2>
          <button class="btn-primary px-5 py-2.5" @click="openRequirementDialog()">创建门槛</button>
        </div>

        <div v-if="requirementList.length" class="space-y-3">
          <div v-for="r in requirementList" :key="r.id" class="surface-panel flex items-center justify-between gap-4 px-5 py-4">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-semibold text-surface-900">{{ r.position_name || r.title || '-' }}</p>
              <div class="mt-1 flex flex-wrap gap-2">
                <span class="info-tag">{{ r.direction || '-' }}</span>
                <span class="info-tag">{{ r.company_tier || r.tier || '-' }}</span>
              </div>
            </div>
            <div class="flex shrink-0 gap-2">
              <button class="btn-tonal px-3 py-1.5 text-xs" @click="openRequirementDialog(r)">编辑</button>
              <button class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50" @click="handleDeleteRequirement(r.id)">删除</button>
            </div>
          </div>
        </div>
        <div v-else class="surface-subtle px-6 py-12 text-center text-surface-500">暂无门槛数据</div>
      </section>

      <teleport to="body">
        <div v-if="showQuestionDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div class="w-full max-w-xl rounded-[28px] bg-white p-6 shadow-2xl md:p-8">
            <div class="mb-5 flex items-center justify-between">
              <h3 class="text-lg font-bold text-surface-900">{{ editingQuestion ? '编辑题目' : '创建题目' }}</h3>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600"
                @click="showQuestionDialog = false"
              >
                <Icon icon="mdi:close" class="text-xl" />
              </button>
            </div>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">方向</label>
                  <select v-model="questionForm.direction" class="input-field">
                    <option value="后端">后端</option>
                    <option value="前端">前端</option>
                    <option value="算法">算法</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">分类</label>
                  <select v-model="questionForm.category" class="input-field">
                    <option value="计算机基础">计算机基础</option>
                    <option value="算法">算法</option>
                    <option value="系统设计">系统设计</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">题型</label>
                  <select v-model="questionForm.question_type" class="input-field">
                    <option value="choice">选择题</option>
                    <option value="practice">实操题</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">难度</label>
                  <select v-model="questionForm.difficulty" class="input-field">
                    <option value="easy">简单</option>
                    <option value="medium">中等</option>
                    <option value="hard">困难</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-medium text-surface-600">题目</label>
                <input v-model="questionForm.title" class="input-field" placeholder="题目内容" />
              </div>
              <div v-if="questionForm.question_type === 'choice'">
                <label class="mb-1.5 block text-xs font-medium text-surface-600">选项数量</label>
                <select v-model.number="optionCount" class="input-field mb-4">
                  <option v-for="n in 6" :key="n" :value="n + 1">{{ n + 1 }} 个选项</option>
                </select>
                <label class="mb-2 block text-xs font-medium text-surface-600">选项内容</label>
                <div class="space-y-2.5">
                  <div v-for="i in optionCount" :key="i" class="flex items-center gap-3">
                    <span class="w-8 text-center text-sm font-semibold text-primary-700">{{ optionLabels[i - 1] }}:</span>
                    <input v-model="questionOptions[i - 1]" class="input-field flex-1" :placeholder="`选项 ${optionLabels[i - 1]} 内容`" />
                  </div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">正确答案</label>
                  <input v-model="questionForm.answer" class="input-field" placeholder="A" />
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">分值</label>
                  <input v-model.number="questionForm.score" type="number" class="input-field" placeholder="10" />
                </div>
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-medium text-surface-600">考察维度</label>
                <input v-model="questionForm.dimension" class="input-field" placeholder="网络基础" />
              </div>
            </div>
            <div class="mt-6 flex justify-end gap-3">
              <button class="btn-secondary px-5 py-2.5" @click="showQuestionDialog = false">取消</button>
              <button class="btn-primary px-5 py-2.5" @click="handleSaveQuestion">{{ editingQuestion ? '保存修改' : '创建' }}</button>
            </div>
          </div>
        </div>

        <div v-if="showRequirementDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6" @click.self="showRequirementDialog = false">
          <div class="w-full max-w-xl rounded-[28px] bg-white p-6 shadow-2xl md:p-8">
            <h3 class="mb-5 text-lg font-bold text-surface-900">{{ editingRequirement ? '编辑门槛' : '创建门槛' }}</h3>
            <div class="space-y-4">
              <div>
                <label class="mb-1.5 block text-xs font-medium text-surface-600">方向</label>
                <input v-model="requirementForm.direction" class="input-field" placeholder="后端" />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-medium text-surface-600">岗位名称</label>
                <input v-model="requirementForm.position_name" class="input-field" placeholder="后端开发工程师" />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-medium text-surface-600">企业梯度</label>
                <input v-model="requirementForm.company_tier" class="input-field" placeholder="大厂" />
              </div>
            </div>
            <div class="mt-6 flex justify-end gap-3">
              <button class="btn-secondary px-5 py-2.5" @click="showRequirementDialog = false">取消</button>
              <button class="btn-primary px-5 py-2.5" @click="handleSaveRequirement">{{ editingRequirement ? '保存修改' : '创建' }}</button>
            </div>
          </div>
        </div>
      </teleport>
    </main>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getAdminDashboard, getUserList, getUserStats, updateSemester, createQuestion, updateQuestion, deleteQuestion } from '@/api/admin'
import { getJobRequirements, createJobRequirement, updateJobRequirement, deleteJobRequirement } from '@/api/jobRequirements'
import { getQuestions } from '@/api/question'

const router = useRouter()
const auth = useAuthStore()

const currentTab = ref('dashboard')
const adminTabs = [
  { key: 'dashboard', label: '数据面板' },
  { key: 'questions', label: '题库管理' },
  { key: 'requirements', label: '门槛管理' },
]

const dashboardStats = ref([
  { label: '注册用户数', value: '0', trend: '加载中...', trendClass: 'text-surface-500' },
  { label: '活跃用户', value: '0', trend: '加载中...', trendClass: 'text-surface-500' },
  { label: '题库总数', value: '0', trend: '加载中...', trendClass: 'text-surface-500' },
  { label: '面试记录', value: '0', trend: '加载中...', trendClass: 'text-surface-500' },
])

const userList = ref([])
const userTotal = ref(0)
const userPage = ref(1)
const userSize = ref(20)
const userKeyword = ref('')
const semester = ref('')

const questionList = ref([])
const questionTotal = ref(0)
const questionPage = ref(1)

const requirementList = ref([])

const showQuestionDialog = ref(false)
const editingQuestion = ref(null)
const questionForm = reactive({
  direction: '后端',
  category: '计算机基础',
  question_type: 'choice',
  difficulty: 'medium',
  title: '',
  options: '',
  answer: '',
  score: 10,
  dimension: '',
})

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const optionCount = ref(4)
const questionOptions = ref(['', '', '', '', '', '', ''])

const showRequirementDialog = ref(false)
const editingRequirement = ref(null)
const requirementForm = reactive({
  direction: '',
  position_name: '',
  company_tier: '',
})

let userSearchTimer = null

const onUserSearch = () => {
  clearTimeout(userSearchTimer)
  userSearchTimer = setTimeout(() => {
    userPage.value = 1
    loadUsers()
  }, 400)
}

const loadDashboard = async () => {
  try {
    const [dashboard, stats, questions] = await Promise.all([
      getAdminDashboard(),
      getUserStats(),
      getQuestions({ page: 1, size: 1 }),
    ])
    const d = dashboard.data || dashboard
    const s = stats.data || stats
    dashboardStats.value = [
      { label: '注册用户数', value: s.total_users ?? d.total_users ?? '0', trend: '', trendClass: 'text-surface-500' },
      { label: '活跃用户', value: s.active_users ?? d.active_users ?? '0', trend: '', trendClass: 'text-surface-500' },
      { label: '题库总数', value: s.total_questions ?? d.total_questions ?? '0', trend: '', trendClass: 'text-surface-500' },
      { label: '面试记录', value: s.interview_count ?? d.interview_count ?? '0', trend: '', trendClass: 'text-surface-500' },
    ]
  } catch (err) {
    console.error('加载面板失败', err)
  }
}

const loadUsers = async () => {
  try {
    const params = { page: userPage.value, size: userSize.value }
    if (userKeyword.value) params.keyword = userKeyword.value
    const res = await getUserList(params)
    const data = res.data || res
    userList.value = data.items || data || []
    userTotal.value = data.total || userList.value.length
  } catch (err) {
    console.error('加载用户列表失败', err)
  }
}

const loadQuestions = async () => {
  try {
    const res = await getQuestions({ page: questionPage.value, size: 20 })
    questionList.value = res.data || res.items || res || []
    questionTotal.value = res.total || questionList.value.length
  } catch (err) {
    console.error('加载题库失败', err)
  }
}

const loadRequirements = async () => {
  try {
    const res = await getJobRequirements()
    requirementList.value = res.data || res || []
  } catch (err) {
    console.error('加载门槛失败', err)
  }
}

const handleUpdateSemester = async () => {
  if (!semester.value) return
  try {
    await updateSemester({ semester: semester.value })
    alert('学期更新成功')
    semester.value = ''
  } catch (err) {
    alert('学期更新失败')
  }
}

const openQuestionDialog = (q) => {
  if (q) {
    editingQuestion.value = q
    questionForm.direction = q.direction || '后端'
    questionForm.category = q.category || '计算机基础'
    questionForm.question_type = q.question_type || 'choice'
    questionForm.difficulty = q.difficulty || 'medium'
    questionForm.title = q.title || ''
    questionForm.answer = q.answer || ''
    questionForm.score = q.score || 10
    questionForm.dimension = q.dimension || ''
    questionForm.options = q.options || ''
    if (q.options) {
      try {
        const parsed = typeof q.options === 'string' ? JSON.parse(q.options) : q.options
        const keys = Object.keys(parsed)
        optionCount.value = Math.min(Math.max(keys.length, 2), 7)
        questionOptions.value = optionLabels.map((_, i) => {
          const raw = parsed[keys[i]] || ''
          return String(raw).replace(/^[A-G]\.\s*/, '')
        })
      } catch {
        optionCount.value = 4
        questionOptions.value = ['', '', '', '', '', '', '']
      }
    } else {
      optionCount.value = 4
      questionOptions.value = ['', '', '', '', '', '', '']
    }
  } else {
    editingQuestion.value = null
    Object.assign(questionForm, {
      direction: '后端', category: '计算机基础', question_type: 'choice',
      difficulty: 'medium', title: '', options: '', answer: '', score: 10, dimension: '',
    })
    optionCount.value = 4
    questionOptions.value = ['', '', '', '', '', '', '']
  }
  showQuestionDialog.value = true
}

const handleSaveQuestion = async () => {
  try {
    const data = { ...questionForm }
    if (questionForm.question_type === 'choice') {
      const opts = {}
      let hasContent = false
      for (let i = 0; i < optionCount.value; i++) {
        if (questionOptions.value[i]?.trim()) {
          opts[optionLabels[i]] = questionOptions.value[i].trim()
          hasContent = true
        }
      }
      data.options = hasContent ? JSON.stringify(opts) : null
    } else {
      data.options = data.options || null
    }
    data.dimension = data.dimension || null
    if (editingQuestion.value) {
      await updateQuestion(editingQuestion.value.id, data)
    } else {
      await createQuestion(data)
    }
    showQuestionDialog.value = false
    loadQuestions()
  } catch (err) {
    alert('保存失败')
  }
}

const handleDeleteQuestion = async (id) => {
  if (!confirm('确定删除该题目？')) return
  try {
    await deleteQuestion(id)
    loadQuestions()
  } catch (err) {
    alert('删除失败')
  }
}

const openRequirementDialog = (r) => {
  if (r) {
    editingRequirement.value = r
    requirementForm.direction = r.direction || ''
    requirementForm.position_name = r.position_name || r.title || ''
    requirementForm.company_tier = r.company_tier || r.tier || ''
  } else {
    editingRequirement.value = null
    Object.assign(requirementForm, { direction: '', position_name: '', company_tier: '' })
  }
  showRequirementDialog.value = true
}

const handleSaveRequirement = async () => {
  try {
    if (editingRequirement.value) {
      await updateJobRequirement(editingRequirement.value.id, { ...requirementForm })
    } else {
      await createJobRequirement({ ...requirementForm })
    }
    showRequirementDialog.value = false
    loadRequirements()
  } catch (err) {
    alert('保存失败')
  }
}

const handleDeleteRequirement = async (id) => {
  if (!confirm('确定删除该门槛？')) return
  try {
    await deleteJobRequirement(id)
    loadRequirements()
  } catch (err) {
    alert('删除失败')
  }
}

const handleLogout = () => {
  auth.adminLogout()
  router.push('/login')
}

const getDifficultyText = (d) => {
  const map = { easy: '简单', medium: '中等', hard: '困难' }
  return map[d] || d
}

onMounted(() => {
  loadDashboard()
  loadUsers()
  loadQuestions()
  loadRequirements()
})
</script>