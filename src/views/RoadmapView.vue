<template>
  <div class="min-h-screen bg-surface-50 flex flex-col">
    <NavBar title="学习路径">
      <template #actions>
        <button class="bg-white border border-surface-200 px-4 py-1.5 rounded text-xs font-bold hover:bg-surface-50">
          我的路径
        </button>
        <button class="bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold shadow-lg shadow-primary-600/10 ml-2">
          开始学习
        </button>
      </template>
    </NavBar>
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧路径分类 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <h2 class="text-lg font-bold mb-4">路径分类</h2>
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
                <span class="ml-auto text-xs text-surface-500">{{ category.count }}个路径</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">学习目标</h2>
            <div class="space-y-3">
              <div class="flex items-center">
                <input type="radio" id="goal1" name="goal" class="mr-2">
                <label for="goal1" class="text-sm font-medium">入门到精通</label>
              </div>
              <div class="flex items-center">
                <input type="radio" id="goal2" name="goal" class="mr-2">
                <label for="goal2" class="text-sm font-medium">面试准备</label>
              </div>
              <div class="flex items-center">
                <input type="radio" id="goal3" name="goal" class="mr-2" checked>
                <label for="goal3" class="text-sm font-medium">技能提升</label>
              </div>
              <div class="flex items-center">
                <input type="radio" id="goal4" name="goal" class="mr-2">
                <label for="goal4" class="text-sm font-medium">职业转型</label>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">学习时间</h2>
            <div class="space-y-3">
              <div class="flex items-center">
                <input type="checkbox" id="time1" class="mr-2">
                <label for="time1" class="text-sm font-medium">1-3个月</label>
              </div>
              <div class="flex items-center">
                <input type="checkbox" id="time2" class="mr-2" checked>
                <label for="time2" class="text-sm font-medium">3-6个月</label>
              </div>
              <div class="flex items-center">
                <input type="checkbox" id="time3" class="mr-2">
                <label for="time3" class="text-sm font-medium">6-12个月</label>
              </div>
              <div class="flex items-center">
                <input type="checkbox" id="time4" class="mr-2">
                <label for="time4" class="text-sm font-medium">12个月以上</label>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧路径内容 -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-bold">{{ currentCategoryName }}</h2>
              <div class="flex items-center gap-2">
                <button class="bg-surface-100 text-surface-500 px-3 py-1 rounded text-xs font-medium hover:bg-surface-200 transition-colors">
                  <iconify-icon icon="mdi:sort"></iconify-icon> 排序
                </button>
                <button class="bg-surface-100 text-surface-500 px-3 py-1 rounded text-xs font-medium hover:bg-surface-200 transition-colors">
                  <iconify-icon icon="mdi:filter"></iconify-icon> 筛选
                </button>
              </div>
            </div>

            <div class="space-y-6">
              <div v-for="roadmap in roadmaps" :key="roadmap.id" class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <div class="flex justify-between items-start mb-3">
                  <div>
                    <h3 class="text-lg font-bold mb-1">{{ roadmap.title }}</h3>
                    <p class="text-sm text-surface-500 mb-2">{{ roadmap.description }}</p>
                    <div class="flex items-center gap-2">
                      <span class="bg-primary-100 text-primary-600 text-xs px-2 py-0.5 rounded-full">{{ roadmap.level }}</span>
                      <span class="bg-surface-100 text-surface-500 text-xs px-2 py-0.5 rounded-full">{{ roadmap.duration }}</span>
                      <span class="bg-surface-100 text-surface-500 text-xs px-2 py-0.5 rounded-full">{{ roadmap.modules }}个模块</span>
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="text-sm font-bold text-primary-600 mb-1">{{ roadmap.enrollments }}人已加入</div>
                    <div class="text-xs text-surface-500">{{ roadmap.rating }}分</div>
                  </div>
                </div>
                <div class="mt-4 pt-4 border-t border-surface-100">
                  <h4 class="text-sm font-bold mb-3">课程模块</h4>
                  <div class="space-y-2">
                    <div v-for="(module, index) in roadmap.modulesList" :key="index" class="flex items-center">
                      <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mr-3 flex-shrink-0">
                        {{ index + 1 }}
                      </div>
                      <span class="text-sm">{{ module }}</span>
                    </div>
                  </div>
                  <div class="mt-4 flex justify-between items-center">
                    <div class="text-xs text-surface-500">
                      <span class="font-medium">{{ roadmap.instructor }}</span> | {{ roadmap.updateTime }}
                    </div>
                    <button class="bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                      查看详情
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-8 flex items-center justify-center">
              <div class="flex items-center gap-2">
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-400 disabled:opacity-50" disabled>
                  <iconify-icon icon="mdi:chevron-left"></iconify-icon>
                </button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-primary-600 bg-primary-600 text-white">1</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">2</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">3</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">
                  <iconify-icon icon="mdi:chevron-right"></iconify-icon>
                </button>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h3 class="text-lg font-bold mb-4">推荐路径</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <h4 class="text-sm font-medium mb-2">后端开发工程师成长路径</h4>
                <p class="text-xs text-surface-500 mb-3">从入门到高级的后端开发工程师成长路径，覆盖Java、Spring Boot、分布式系统等核心技术</p>
                <button class="w-full bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                  查看详情
                </button>
              </div>
              <div class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <h4 class="text-sm font-medium mb-2">前端开发工程师成长路径</h4>
                <p class="text-xs text-surface-500 mb-3">从HTML/CSS/JavaScript到React/Vue，全面覆盖前端开发核心技术和工程实践</p>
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

const categories = ref([
  {
    id: 1,
    name: '后端开发',
    icon: 'mdi:server',
    iconBg: 'bg-primary-100',
    iconColor: 'text-primary-600',
    count: 12
  },
  {
    id: 2,
    name: '前端开发',
    icon: 'mdi:code-braces',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    count: 10
  },
  {
    id: 3,
    name: '算法工程师',
    icon: 'mdi:brain',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    count: 8
  },
  {
    id: 4,
    name: '产品经理',
    icon: 'mdi:chart-line',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    count: 6
  }
])

const currentCategoryName = computed(() => {
  const category = categories.value.find(cat => cat.id === currentCategory.value)
  return category ? category.name : '后端开发'
})

const roadmaps = ref([
  {
    id: 1,
    title: 'Java后端开发工程师成长路径',
    description: '从Java基础到分布式系统，全面覆盖后端开发核心技术',
    level: '中级',
    duration: '6个月',
    modules: 8,
    enrollments: 2500,
    rating: 4.8,
    instructor: '张老师',
    updateTime: '2026-04-01',
    modulesList: [
      'Java基础核心',
      'Spring Boot框架',
      '数据库设计与优化',
      '微服务架构',
      '分布式系统',
      '高并发处理',
      '系统设计',
      '面试准备'
    ]
  },
  {
    id: 2,
    title: 'Spring Cloud微服务实战',
    description: '深入学习Spring Cloud生态，掌握微服务架构设计与实现',
    level: '高级',
    duration: '3个月',
    modules: 6,
    enrollments: 1800,
    rating: 4.9,
    instructor: '李老师',
    updateTime: '2026-03-15',
    modulesList: [
      '微服务基础概念',
      'Spring Cloud核心组件',
      '服务注册与发现',
      '配置中心',
      '服务网关',
      '分布式事务'
    ]
  }
])
</script>