<template>
  <div class="min-h-screen bg-surface-50 flex flex-col">
    <NavBar title="结构化练习">
      <template #actions>
        <button class="bg-white border border-surface-200 px-4 py-1.5 rounded text-xs font-bold hover:bg-surface-50">
          我的练习
        </button>
        <button class="bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold shadow-lg shadow-primary-600/10 ml-2">
          开始练习
        </button>
      </template>
    </NavBar>
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧练习分类 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <h2 class="text-lg font-bold mb-4">练习分类</h2>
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
                <span class="ml-auto text-xs text-surface-500">{{ category.count }}题</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">难度筛选</h2>
            <div class="space-y-2">
              <div class="flex items-center">
                <input type="checkbox" id="easy" class="mr-2">
                <label for="easy" class="text-sm font-medium">简单</label>
              </div>
              <div class="flex items-center">
                <input type="checkbox" id="medium" class="mr-2">
                <label for="medium" class="text-sm font-medium">中等</label>
              </div>
              <div class="flex items-center">
                <input type="checkbox" id="hard" class="mr-2">
                <label for="hard" class="text-sm font-medium">困难</label>
              </div>
              <div class="flex items-center">
                <input type="checkbox" id="expert" class="mr-2">
                <label for="expert" class="text-sm font-medium">专家</label>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">练习统计</h2>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">已完成</span>
                <span class="text-sm font-bold text-emerald-600">45/120</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">正确率</span>
                <span class="text-sm font-bold text-primary-600">78%</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">平均用时</span>
                <span class="text-sm font-bold text-amber-600">3.5分钟/题</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium">连续练习</span>
                <span class="text-sm font-bold text-purple-600">7天</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧练习内容 -->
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

            <div class="space-y-4">
              <div v-for="question in questions" :key="question.id" class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <div class="flex justify-between items-start mb-3">
                  <h3 class="text-sm font-medium">{{ question.title }}</h3>
                  <div class="flex items-center gap-2">
                    <span :class="['text-xs px-2 py-0.5 rounded-full', 
                      question.difficulty === 'easy' ? 'bg-emerald-100 text-emerald-600' : 
                      question.difficulty === 'medium' ? 'bg-amber-100 text-amber-600' : 
                      question.difficulty === 'hard' ? 'bg-rose-100 text-rose-600' : 'bg-purple-100 text-purple-600']"
                    >
                      {{ question.difficultyText }}
                    </span>
                    <span class="text-xs text-surface-500">{{ question.time }}分钟</span>
                  </div>
                </div>
                <p class="text-sm text-surface-500 mb-3">{{ question.description }}</p>
                <div class="flex justify-between items-center">
                  <div class="flex items-center gap-4">
                    <span class="text-xs text-surface-500">{{ question.views }}次练习</span>
                    <span class="text-xs text-surface-500">{{ question.correctRate }}%正确率</span>
                  </div>
                  <button class="bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                    开始练习
                  </button>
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
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">4</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">5</button>
                <button class="w-8 h-8 flex items-center justify-center rounded border border-surface-200 text-surface-500 hover:border-primary-600 hover:text-primary-600">
                  <iconify-icon icon="mdi:chevron-right"></iconify-icon>
                </button>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h3 class="text-lg font-bold mb-4">推荐练习</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <h4 class="text-sm font-medium mb-2">系统设计高频题</h4>
                <p class="text-xs text-surface-500 mb-3">包含10道经典系统设计题，覆盖分布式系统、高并发等核心知识点</p>
                <button class="w-full bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                  开始练习
                </button>
              </div>
              <div class="border border-surface-200 rounded-lg p-4 hover:border-primary-600 transition-colors">
                <h4 class="text-sm font-medium mb-2">算法精选50题</h4>
                <p class="text-xs text-surface-500 mb-3">精选50道高频算法题，涵盖排序、搜索、动态规划等核心算法</p>
                <button class="w-full bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-primary-700 transition-colors">
                  开始练习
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
    name: '技术基础',
    icon: 'mdi:book-open-variant',
    iconBg: 'bg-primary-100',
    iconColor: 'text-primary-600',
    count: 35
  },
  {
    id: 2,
    name: '算法与数据结构',
    icon: 'mdi:brain',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    count: 40
  },
  {
    id: 3,
    name: '系统设计',
    icon: 'mdi:chart-treemap',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    count: 25
  },
  {
    id: 4,
    name: '工程实践',
    icon: 'mdi:code-braces',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    count: 20
  }
])

const currentCategoryName = computed(() => {
  const category = categories.value.find(cat => cat.id === currentCategory.value)
  return category ? category.name : '技术基础'
})

const questions = ref([
  {
    id: 1,
    title: '请解释什么是HTTP协议，以及它的主要特点',
    description: '详细说明HTTP协议的工作原理、请求方法、状态码等核心概念',
    difficulty: 'easy',
    difficultyText: '简单',
    time: 5,
    views: 1250,
    correctRate: 85
  },
  {
    id: 2,
    title: '请实现一个单例模式，并解释其优缺点',
    description: '使用Java或Python实现单例模式的几种常见方式，并分析每种方式的优缺点',
    difficulty: 'medium',
    difficultyText: '中等',
    time: 10,
    views: 980,
    correctRate: 72
  },
  {
    id: 3,
    title: '请设计一个高并发的秒杀系统',
    description: '详细设计一个能够支持高并发的秒杀系统，包括架构设计、数据库设计、缓存策略等',
    difficulty: 'hard',
    difficultyText: '困难',
    time: 15,
    views: 720,
    correctRate: 45
  },
  {
    id: 4,
    title: '请解释什么是分布式事务，以及常见的解决方案',
    description: '详细说明分布式事务的概念、挑战，以及2PC、TCC、SAGA等常见解决方案的原理和优缺点',
    difficulty: 'medium',
    difficultyText: '中等',
    time: 12,
    views: 850,
    correctRate: 68
  }
])
</script>