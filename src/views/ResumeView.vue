<template>
  <div class="min-h-screen bg-surface-50 flex flex-col">
    <NavBar title="简历深度优化 <span class='text-xs font-normal text-surface-400 ml-2'>STAR原则驱动</span>">
      <template #actions>
        <button class="bg-white border border-surface-200 px-4 py-1.5 rounded text-xs font-bold hover:bg-surface-50">一键导入 PDF</button>
        <button class="bg-primary-600 text-white px-4 py-1.5 rounded text-xs font-bold shadow-lg shadow-primary-600/10">生成最终版</button>
      </template>
    </NavBar>
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧导航 -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <h2 class="text-lg font-bold mb-4">简历模块</h2>
            <div class="space-y-2">
              <div 
                v-for="module in modules" 
                :key="module.id"
                :class="['flex items-center p-3 rounded-lg cursor-pointer transition-colors', 
                  currentModule === module.id ? 'bg-primary-50 border border-primary-200' : 'hover:bg-surface-50']"
                @click="currentModule = module.id"
              >
                <div :class="['w-8 h-8 rounded-full flex items-center justify-center mr-3', module.iconBg]">
                  <iconify-icon :class="module.iconColor" :icon="module.icon"></iconify-icon>
                </div>
                <span class="font-medium">{{ module.name }}</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6 mt-6">
            <h2 class="text-lg font-bold mb-4">AI 优化建议</h2>
            <div class="space-y-3">
              <div class="flex items-start">
                <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mr-3 flex-shrink-0">
                  1
                </div>
                <p class="text-sm text-surface-500">
                  <span class="font-medium">添加具体数据：</span>在项目描述中添加具体的量化数据，如"提升性能30%"、"处理10万用户"等。
                </p>
              </div>
              <div class="flex items-start">
                <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mr-3 flex-shrink-0">
                  2
                </div>
                <p class="text-sm text-surface-500">
                  <span class="font-medium">使用STAR原则：</span>每个项目都按照情境(Situation)、任务(Task)、行动(Action)、结果(Result)的结构来描述。
                </p>
              </div>
              <div class="flex items-start">
                <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mr-3 flex-shrink-0">
                  3
                </div>
                <p class="text-sm text-surface-500">
                  <span class="font-medium">突出核心技能：</span>将最相关的技能放在前面，并用粗体或颜色标记。
                </p>
              </div>
              <div class="flex items-start">
                <div class="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mr-3 flex-shrink-0">
                  4
                </div>
                <p class="text-sm text-surface-500">
                  <span class="font-medium">优化格式：</span>保持简历格式一致，使用简洁的布局和适当的留白。
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧内容 -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-xl border border-surface-200 shadow-sm p-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-bold">{{ currentModuleName }}</h2>
              <div class="flex items-center gap-2">
                <button class="bg-surface-100 text-surface-500 px-3 py-1 rounded text-xs font-medium hover:bg-surface-200 transition-colors">
                  <iconify-icon icon="mdi:undo"></iconify-icon> 撤销
                </button>
                <button class="bg-surface-100 text-surface-500 px-3 py-1 rounded text-xs font-medium hover:bg-surface-200 transition-colors">
                  <iconify-icon icon="mdi:redo"></iconify-icon> 重做
                </button>
              </div>
            </div>

            <div v-if="currentModule === 1" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-1">姓名</label>
                <input type="text" class="w-full border border-surface-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value="张小明">
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-1">求职意向</label>
                <input type="text" class="w-full border border-surface-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value="后端开发工程师">
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-1">联系方式</label>
                <div class="grid grid-cols-2 gap-4">
                  <input type="text" class="w-full border border-surface-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value="138****5678">
                  <input type="text" class="w-full border border-surface-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value="zhang@example.com">
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-1">教育背景</label>
                <div class="border border-surface-200 rounded-lg p-4">
                  <div class="flex justify-between items-center mb-3">
                    <input type="text" class="flex-1 border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mr-2" value="北京大学">
                    <input type="text" class="w-32 border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value="2022-2026">
                  </div>
                  <input type="text" class="w-full border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mb-2" value="计算机科学与技术">
                  <input type="text" class="w-full border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" value="GPA: 3.8/4.0">
                </div>
              </div>
            </div>

            <div v-else-if="currentModule === 2" class="space-y-4">
              <div v-for="(project, index) in projects" :key="index" class="border border-surface-200 rounded-lg p-4">
                <div class="flex justify-between items-center mb-3">
                  <input type="text" class="flex-1 border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 mr-2" v-model="project.name">
                  <input type="text" class="w-32 border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" v-model="project.period">
                </div>
                <div class="space-y-2">
                  <div>
                    <label class="block text-xs font-medium text-surface-700 mb-1 flex items-center">
                      <span class="star-tag star-tag-active mr-2">S</span>
                      情境 (Situation)
                    </label>
                    <textarea class="w-full border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" rows="2" v-model="project.situation"></textarea>
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-surface-700 mb-1 flex items-center">
                      <span class="star-tag star-tag-active mr-2">T</span>
                      任务 (Task)
                    </label>
                    <textarea class="w-full border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" rows="2" v-model="project.task"></textarea>
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-surface-700 mb-1 flex items-center">
                      <span class="star-tag star-tag-active mr-2">A</span>
                      行动 (Action)
                    </label>
                    <textarea class="w-full border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" rows="3" v-model="project.action"></textarea>
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-surface-700 mb-1 flex items-center">
                      <span class="star-tag star-tag-active mr-2">R</span>
                      结果 (Result)
                    </label>
                    <textarea class="w-full border border-surface-200 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" rows="2" v-model="project.result"></textarea>
                  </div>
                </div>
              </div>
              <button class="w-full border border-dashed border-surface-300 rounded-lg py-3 text-sm text-surface-500 hover:border-primary-600 hover:text-primary-600 transition-colors">
                <iconify-icon icon="mdi:plus"></iconify-icon> 添加项目
              </button>
            </div>

            <div v-else-if="currentModule === 3" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-1">专业技能</label>
                <div class="flex flex-wrap gap-2">
                  <span class="bg-primary-100 text-primary-600 text-xs px-3 py-1 rounded-full">Java</span>
                  <span class="bg-primary-100 text-primary-600 text-xs px-3 py-1 rounded-full">Spring Boot</span>
                  <span class="bg-primary-100 text-primary-600 text-xs px-3 py-1 rounded-full">MySQL</span>
                  <span class="bg-primary-100 text-primary-600 text-xs px-3 py-1 rounded-full">Redis</span>
                  <span class="bg-primary-100 text-primary-600 text-xs px-3 py-1 rounded-full">Kafka</span>
                  <span class="bg-primary-100 text-primary-600 text-xs px-3 py-1 rounded-full">Docker</span>
                  <span class="bg-surface-100 text-surface-500 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                    <iconify-icon icon="mdi:plus"></iconify-icon> 添加
                  </span>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-700 mb-1">证书</label>
                <div class="space-y-2">
                  <div class="flex justify-between items-center border border-surface-200 rounded-lg py-2 px-3">
                    <span class="text-sm">计算机二级</span>
                    <span class="text-xs text-surface-500">2023年6月</span>
                  </div>
                  <div class="flex justify-between items-center border border-surface-200 rounded-lg py-2 px-3">
                    <span class="text-sm">英语六级</span>
                    <span class="text-xs text-surface-500">2022年12月</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div class="bg-white rounded-xl border border-surface-200 p-6">
              <h4 class="text-sm font-bold mb-4">大厂匹配度分析</h4>
              <div class="space-y-4">
                <div v-for="company in companies" :key="company.name" class="space-y-2">
                  <div class="flex justify-between items-center text-xs">
                    <span class="text-surface-500">{{ company.name }}</span>
                    <span :class="['font-bold', company.colorClass]">{{ company.match }}%</span>
                  </div>
                  <div class="w-full h-1 bg-surface-100 rounded overflow-hidden">
                    <div :class="['h-full', company.barClass]" :style="{ width: company.match + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-surface-900 text-white rounded-xl p-6">
              <h4 class="text-sm font-bold mb-4">AI 一键优化预览</h4>
              <p class="text-[11px] text-surface-400 italic mb-6">"通过引入 Redis + Lua 脚本实现预减库存，将秒杀链路响应时间由 450ms 压降至 85ms，支撑了高峰期 6k QPS，确保了订单数据零差错。"</p>
              <button class="w-full py-2 bg-primary-600 text-white text-xs font-bold rounded">采用该优化建议</button>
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

const currentModule = ref(1)

const modules = ref([
  {
    id: 1,
    name: '基本信息',
    icon: 'mdi:account',
    iconBg: 'bg-primary-100',
    iconColor: 'text-primary-600'
  },
  {
    id: 2,
    name: '项目经验',
    icon: 'mdi:folder-open',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600'
  },
  {
    id: 3,
    name: '技能证书',
    icon: 'mdi:certificate',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600'
  }
])

const currentModuleName = computed(() => {
  const module = modules.value.find(m => m.id === currentModule.value)
  return module ? module.name : '基本信息'
})

const projects = ref([
  {
    name: '高并发分布式商城秒杀系统',
    period: '2025.09 - 2026.01',
    situation: '在校园秒杀活动场景下，原有系统无法支撑瞬时 5000+ QPS 的冲击，导致数据库宕机及超卖现象。',
    task: '重构秒杀模块，确保在高并发下的数据一致性，并将核心链路响应时间降低至 100ms 以内。',
    action: '',
    result: ''
  }
])

const companies = ref([
  { name: '字节跳动 (后端开发)', match: 82, colorClass: 'text-emerald-500', barClass: 'bg-emerald-500' },
  { name: '腾讯 (分布式存储)', match: 65, colorClass: 'text-amber-500', barClass: 'bg-amber-500' },
  { name: '阿里云 (云原生工程师)', match: 42, colorClass: 'text-rose-500', barClass: 'bg-rose-500' }
])
</script>

<style scoped>
.editor-container {
  min-height: 600px;
}
.star-tag {
  background-color: #E7E5E4;
  color: #78716C;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: bold;
  flex-shrink: 0;
}
.star-tag-active {
  background-color: #4F46E5;
  color: white;
}
</style>