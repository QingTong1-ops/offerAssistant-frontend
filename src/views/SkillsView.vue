<template>
  <div class="min-h-screen bg-surface-50 flex flex-col">
    <NavBar title="技能管理">
      <template #actions>
        <button class="bg-white border border-surface-200 px-4 py-1.5 rounded text-xs font-bold hover:bg-surface-50">
          导入技能
        </button>
        <button class="bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold shadow-lg shadow-primary-600/10 ml-2">
          导出报告
        </button>
      </template>
    </NavBar>
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧技能分类 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <h2 class="text-lg font-bold mb-4">技能分类</h2>
            <div class="space-y-2">
              <div 
                v-for="category in categories" 
                :key="category.id"
                :class="['flex items-center p-3 rounded-lg cursor-pointer transition-colors', 
                  currentCategory === category.id ? 'bg-primary-50 border border-primary-200' : 'hover:bg-surface-50']"
                @click="currentCategory = category.id"
              >
                <div :class="['w-8 h-8 rounded-full flex items-center justify-center mr-3', category.iconBg]">
                  <iconify-icon :class="category.iconColor" :icon="category.icon"></iconify-icon>
                </div>
                <span class="font-medium">{{ category.name }}</span>
                <span class="ml-auto text-xs text-surface-500">{{ category.count }}项技能</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">技能评估</h2>
            <div class="space-y-4">
              <div>
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium">技能覆盖率</span>
                  <span class="text-lg font-bold text-primary-600">78%</span>
                </div>
                <div class="w-full bg-surface-200 rounded-full h-2">
                  <div class="bg-primary-600 h-2 rounded-full" style="width: 78%"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium">平均熟练度</span>
                  <span class="text-lg font-bold text-emerald-600">7.2/10</span>
                </div>
                <div class="w-full bg-surface-200 rounded-full h-2">
                  <div class="bg-emerald-500 h-2 rounded-full" style="width: 72%"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium">竞争力指数</span>
                  <span class="text-lg font-bold text-amber-600">82.5</span>
                </div>
                <div class="w-full bg-surface-200 rounded-full h-2">
                  <div class="bg-amber-500 h-2 rounded-full" style="width: 82.5%"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">技能趋势</h2>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">本月新增</span>
                <span class="text-sm font-bold text-emerald-600">5项</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">熟练度提升</span>
                <span class="text-sm font-bold text-emerald-600">+0.8</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">技能认证</span>
                <span class="text-sm font-bold">3项</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧技能列表 -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-bold">{{ currentCategoryName }}</h2>
              <div class="flex items-center gap-3">
                <div class="relative">
                  <input type="text" v-model="searchQuery" placeholder="搜索技能" class="pl-8 pr-4 py-2 border border-surface-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <iconify-icon icon="mdi:magnify" class="absolute left-3 top-1/2 transform -translate-y-1/2 text-surface-400"></iconify-icon>
                </div>
                <select v-model="selectedLevel" class="border border-surface-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="全部级别">全部级别</option>
                  <option value="入门">入门</option>
                  <option value="初级">初级</option>
                  <option value="中级">中级</option>
                  <option value="高级">高级</option>
                  <option value="专家">专家</option>
                </select>
              </div>
            </div>

            <div class="space-y-4">
              <div v-for="skill in filteredSkills" :key="skill.id" class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <div class="flex justify-between items-start mb-3">
                  <div>
                    <h3 class="font-bold text-lg mb-1">{{ skill.name }}</h3>
                    <p class="text-sm text-surface-500 mb-2">{{ skill.description }}</p>
                    <div class="flex items-center gap-2">
                      <span :class="['text-xs px-2 py-0.5 rounded-full', 
                        getLevelClass(skill.level)]">{{ skill.level }}</span>
                      <span class="text-xs text-surface-500">熟练度: {{ skill.proficiency }}/10</span>
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="text-sm font-bold text-primary-600 mb-1">重要程度</div>
                    <div class="flex text-amber-500">
                      <iconify-icon v-for="i in 5" :key="i" :icon="i <= skill.importance ? 'mdi:star' : 'mdi:star-outline'"></iconify-icon>
                    </div>
                  </div>
                </div>
                <div class="mt-3">
                  <div class="flex justify-between items-center mb-1">
                    <span class="text-xs text-surface-500">熟练度</span>
                    <span class="text-xs font-medium">{{ skill.proficiency }}/10</span>
                  </div>
                  <div class="w-full bg-surface-200 rounded-full h-2">
                    <div :class="['h-2 rounded-full', getProficiencyClass(skill.proficiency)]" :style="{ width: (skill.proficiency * 10) + '%' }"></div>
                  </div>
                </div>
                <div class="mt-4 flex justify-between items-center">
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-surface-500">最后更新: {{ skill.updateTime }}</span>
                    <span class="text-xs text-surface-500">{{ skill.relatedCourses }}个相关课程</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <button class="bg-surface-100 text-surface-500 px-3 py-1 rounded text-xs font-medium hover:bg-surface-200 transition-colors">
                      编辑
                    </button>
                    <button class="bg-primary-600 text-white px-3 py-1 rounded text-xs font-medium hover:bg-primary-700 transition-colors">
                      提升
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-6 flex justify-center">
              <button class="w-full border border-dashed border-surface-300 rounded-lg py-3 text-sm text-surface-500 hover:border-primary-600 hover:text-primary-600 transition-colors">
                <iconify-icon icon="mdi:plus"></iconify-icon> 添加技能
              </button>
            </div>

            <div class="mt-8 flex items-center justify-center">
              <div class="flex items-center gap-2">
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-400 disabled:opacity-50" disabled>
                  <iconify-icon icon="mdi:chevron-left"></iconify-icon>
                </button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-primary-600 bg-primary-600 text-white">1</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">2</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">
                  <iconify-icon icon="mdi:chevron-right"></iconify-icon>
                </button>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h3 class="text-lg font-bold mb-4">推荐学习资源</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <h4 class="text-sm font-medium mb-2">Java核心技术</h4>
                <p class="text-xs text-surface-500 mb-3">深入学习Java核心技术，包括集合、多线程、JVM等</p>
                <button class="w-full bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                  查看详情
                </button>
              </div>
              <div class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <h4 class="text-sm font-medium mb-2">Spring Boot实战</h4>
                <p class="text-xs text-surface-500 mb-3">掌握Spring Boot框架的使用，构建企业级应用</p>
                <button class="w-full bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                  查看详情
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import NavBar from '@/components/NavBar.vue'

const currentCategory = ref(1)
const searchQuery = ref('')
const selectedLevel = ref('全部级别')

const categories = ref([
  {
    id: 1,
    name: '编程语言',
    icon: 'mdi:code',
    iconBg: 'bg-primary-100',
    iconColor: 'text-primary-600',
    count: 15
  },
  {
    id: 2,
    name: '框架技术',
    icon: 'mdi:frameworks',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    count: 12
  },
  {
    id: 3,
    name: '数据库',
    icon: 'mdi:database',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    count: 8
  },
  {
    id: 4,
    name: 'DevOps',
    icon: 'mdi:docker',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    count: 6
  }
])

const currentCategoryName = computed(() => {
  const category = categories.value.find(cat => cat.id === currentCategory.value)
  return category ? category.name : '编程语言'
})

const skills = ref([
  {
    id: 1,
    name: 'Java',
    description: 'Java是一种广泛使用的计算机编程语言，拥有"一次编写，到处运行"的特性',
    level: '高级',
    proficiency: 8.5,
    importance: 5,
    updateTime: '2026-04-10',
    relatedCourses: 12
  },
  {
    id: 2,
    name: 'Spring Boot',
    description: 'Spring Boot是由Pivotal团队提供的全新框架，其设计目的是用来简化新Spring应用的初始搭建以及开发过程',
    level: '中级',
    proficiency: 7.8,
    importance: 5,
    updateTime: '2026-04-08',
    relatedCourses: 10
  },
  {
    id: 3,
    name: 'MySQL',
    description: 'MySQL是一个关系型数据库管理系统，由瑞典MySQL AB公司开发，目前属于Oracle公司',
    level: '中级',
    proficiency: 7.5,
    importance: 4,
    updateTime: '2026-04-05',
    relatedCourses: 8
  },
  {
    id: 4,
    name: 'Redis',
    description: 'Redis是一个开源的使用ANSI C语言编写、支持网络、可基于内存亦可持久化的日志型、Key-Value数据库',
    level: '初级',
    proficiency: 6.2,
    importance: 4,
    updateTime: '2026-04-01',
    relatedCourses: 6
  }
])

const filteredSkills = computed(() => {
  return skills.value.filter(skill => {
    const matchesSearch = skill.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                         skill.description.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesLevel = selectedLevel.value === '全部级别' || skill.level === selectedLevel.value
    return matchesSearch && matchesLevel
  })
})

const getLevelClass = (level) => {
  switch (level) {
    case '入门': return 'bg-surface-100 text-surface-500'
    case '初级': return 'bg-primary-100 text-primary-600'
    case '中级': return 'bg-emerald-100 text-emerald-600'
    case '高级': return 'bg-purple-100 text-purple-600'
    case '专家': return 'bg-amber-100 text-amber-600'
    default: return 'bg-surface-100 text-surface-500'
  }
}

const getProficiencyClass = (proficiency) => {
  if (proficiency >= 8) return 'bg-emerald-500'
  if (proficiency >= 6) return 'bg-amber-500'
  return 'bg-rose-500'
}
</script>