<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <NavBar />
    <main class="flex-1">
      <!-- Hero Section -->
      <section class="relative overflow-hidden bg-gradient-to-br from-[#0a1628] via-[#142440] to-[#1a3a60] py-24">
        <!-- 背景装饰 -->
        <div class="absolute inset-0 opacity-20">
          <div class="absolute top-10 left-10 w-72 h-72 bg-[#165DFF] rounded-full blur-3xl"></div>
          <div class="absolute bottom-10 right-10 w-96 h-96 bg-emerald-400 rounded-full blur-3xl"></div>
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500 rounded-full blur-3xl"></div>
        </div>
        <!-- 网格装饰 -->
        <div class="absolute inset-0 opacity-[0.04]" style="background-image: radial-gradient(circle, #fff 1px, transparent 1px); background-size: 40px 40px;"></div>

        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row items-center justify-between gap-12">
            <div class="md:w-1/2">
              <div class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-4 py-1.5 mb-6">
                <span class="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                <span class="text-sm text-white/70">全新 AI 驱动求职体验</span>
              </div>
              <h1 class="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                一站式 <span class="bg-gradient-to-r from-[#4D9FFF] to-emerald-300 bg-clip-text text-transparent">智能求职</span> 平台
              </h1>
              <p class="text-lg text-white/60 mb-8 leading-relaxed">
                从技能诊断到模拟面试，从简历优化到学习规划，AI 全方位提升你的求职竞争力
              </p>
              <div class="flex flex-wrap gap-4">
                <router-link to="/diagnose" class="bg-[#165DFF] text-white px-8 py-3.5 rounded-xl font-bold hover:bg-blue-600 transition-all hover:shadow-lg hover:shadow-blue-500/25">
                  开始技能诊断
                </router-link>
                <router-link to="/ai-interview" class="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-white/15 transition-all">
                  AI 模拟面试
                </router-link>
              </div>
              <div class="mt-10 flex items-center gap-6">
                <div class="flex -space-x-3">
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-[#165DFF] to-blue-400 border-2 border-[#0a1628] flex items-center justify-center text-white text-xs font-bold">李</div>
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 border-2 border-[#0a1628] flex items-center justify-center text-white text-xs font-bold">王</div>
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 border-2 border-[#0a1628] flex items-center justify-center text-white text-xs font-bold">张</div>
                  <div class="w-10 h-10 rounded-full bg-white/10 border-2 border-[#0a1628] flex items-center justify-center text-white/60 text-xs font-bold">+2k</div>
                </div>
                <div class="text-white/50 text-sm">
                  <span class="font-bold text-white/80">2,000+</span> 同学已加入
                </div>
              </div>
            </div>
            <!-- 右侧插图卡片 -->
            <div class="md:w-1/2 flex justify-center">
              <div class="relative w-80 h-80 md:w-96 md:h-96">
                <!-- 外层光晕 -->
                <div class="absolute -inset-4 bg-gradient-to-br from-[#165DFF]/30 via-emerald-400/20 to-violet-500/30 rounded-[2.5rem] blur-xl"></div>
                <!-- 白色卡片主体 -->
                <div class="relative bg-white rounded-3xl shadow-2xl p-8 h-full flex flex-col items-center justify-center border border-gray-100">
                  <!-- 顶部图标区 -->
                  <div class="relative mb-6">
                    <div class="w-20 h-20 bg-gradient-to-br from-[#165DFF] to-[#4D9FFF] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                      <iconify-icon class="text-4xl text-white" icon="mdi:compass-rose"></iconify-icon>
                    </div>
                  </div>
                  <!-- 三项功能 -->
                  <div class="w-full space-y-3">
                    <div class="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-transparent rounded-xl px-4 py-3">
                      <div class="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                        <iconify-icon class="text-[#165DFF] text-lg" icon="mdi:magnify-scan"></iconify-icon>
                      </div>
                      <span class="text-sm font-medium text-gray-700">AI 技能诊断</span>
                    </div>
                    <div class="flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-transparent rounded-xl px-4 py-3">
                      <div class="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                        <iconify-icon class="text-emerald-600 text-lg" icon="mdi:robot-outline"></iconify-icon>
                      </div>
                      <span class="text-sm font-medium text-gray-700">智能模拟面试</span>
                    </div>
                    <div class="flex items-center gap-3 bg-gradient-to-r from-violet-50 to-transparent rounded-xl px-4 py-3">
                      <div class="w-9 h-9 bg-violet-100 rounded-xl flex items-center justify-center shrink-0">
                        <iconify-icon class="text-violet-600 text-lg" icon="mdi:file-document-edit-outline"></iconify-icon>
                      </div>
                      <span class="text-sm font-medium text-gray-700">简历智能优化</span>
                    </div>
                  </div>
                  <!-- 底部微标 -->
                  <div class="mt-6 flex items-center gap-2 text-xs text-gray-400">
                    <iconify-icon icon="mdi:lightning-bolt" class="text-amber-500"></iconify-icon>
                    <span>Powered by DeepSeek AI</span>
                  </div>
                </div>
                <!-- 浮动装饰 -->
                <div class="absolute -top-3 -right-3 w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/25 rotate-6">
                  <iconify-icon class="text-xl text-white" icon="mdi:trophy"></iconify-icon>
                </div>
                <div class="absolute -bottom-3 -left-3 w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25 -rotate-6">
                  <iconify-icon class="text-xl text-white" icon="mdi:chart-line"></iconify-icon>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-14">
            <span class="text-xs font-bold text-[#165DFF] bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider">核心功能</span>
            <h2 class="text-3xl font-bold text-gray-900 mt-4 mb-4">全方位覆盖求职全流程</h2>
            <p class="text-gray-500 max-w-xl mx-auto">从技能诊断到模拟面试，从简历优化到学习规划，AI 驱动每一步</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <router-link v-for="f in features" :key="f.path" :to="f.path"
              class="group bg-gray-50/50 hover:bg-white rounded-2xl p-8 border border-gray-100 hover:border-[#165DFF]/20 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300">
              <div :class="['w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform', f.bg]">
                <iconify-icon :class="['text-2xl', f.color]" :icon="f.icon"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">{{ f.title }}</h3>
              <p class="text-sm text-gray-500 leading-relaxed">{{ f.desc }}</p>
            </router-link>
          </div>
        </div>
      </section>

      <!-- Testimonials Section -->
      <section class="py-20 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-14">
            <span class="text-xs font-bold text-[#165DFF] bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider">用户反馈</span>
            <h2 class="text-3xl font-bold text-gray-900 mt-4 mb-4">听听他们的故事</h2>
            <p class="text-gray-500 max-w-xl mx-auto">来自真实用户的求职成功经历</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div v-for="t in testimonials" :key="t.name" class="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div class="flex text-amber-400 mb-4 gap-0.5">
                <iconify-icon v-for="i in 5" :key="i" icon="mdi:star" :class="i <= t.stars ? '' : 'opacity-20'"></iconify-icon>
              </div>
              <p class="text-gray-600 text-sm leading-relaxed mb-6">"{{ t.quote }}"</p>
              <div class="flex items-center gap-3">
                <div :class="['w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-bold', t.avatarBg]">{{ t.initial }}</div>
                <div>
                  <h4 class="font-bold text-gray-900 text-sm">{{ t.name }}</h4>
                  <p class="text-xs text-gray-400">{{ t.role }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="relative overflow-hidden bg-gradient-to-br from-[#165DFF] to-blue-700 py-20">
        <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle, #fff 1px, transparent 1px); background-size: 30px 30px;"></div>
        <div class="relative max-w-3xl mx-auto px-4 text-center">
          <h2 class="text-3xl md:text-4xl font-bold text-white mb-4">准备好开始你的求职之旅了吗？</h2>
          <p class="text-blue-100 text-lg mb-8">加入 Offer 指南针，AI 助你拿下理想 Offer</p>
          <router-link to="/diagnose" class="inline-flex items-center gap-2 bg-white text-[#165DFF] px-8 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition-all hover:shadow-xl">
            立即开始
            <iconify-icon icon="mdi:arrow-right"></iconify-icon>
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'

const features = [
  { path: '/diagnose', icon: 'mdi:magnify-scan', bg: 'bg-blue-50', color: 'text-[#165DFF]', title: '技能诊断', desc: '全面评估技术能力，生成详细技能报告和提升建议，精准定位知识盲点' },
  { path: '/ai-interview', icon: 'mdi:robot-outline', bg: 'bg-emerald-50', color: 'text-emerald-600', title: 'AI 模拟面试', desc: '真实模拟面试场景，AI 面试官基于简历定制问题，给出专业反馈' },
  { path: '/interview-practice', icon: 'mdi:format-list-checks', bg: 'bg-amber-50', color: 'text-amber-600', title: '结构化练习', desc: '针对常见面试问题进行结构化练习，掌握 STAR 答题法的精髓' },
  { path: '/resume', icon: 'mdi:file-document-edit-outline', bg: 'bg-violet-50', color: 'text-violet-600', title: '简历优化', desc: 'AI 驱动的简历分析与优化，突出核心竞争力，提升简历通过率' },
  { path: '/roadmap', icon: 'mdi:map-marker-path', bg: 'bg-orange-50', color: 'text-orange-600', title: '学习路径', desc: '根据目标岗位和个人能力定制个性化学习计划，循序渐进提升' },
  { path: '/profile', icon: 'mdi:chart-donut', bg: 'bg-rose-50', color: 'text-rose-600', title: '竞争力分析', desc: '多维度的个人竞争力分析，实时追踪成长曲线和学习进度' },
]

const testimonials = [
  { name: '李明', initial: '李', role: '字节跳动 · 前端开发', stars: 5, avatarBg: 'bg-gradient-to-br from-[#165DFF] to-blue-400', quote: 'AI 模拟面试功能让我对面试流程更加熟悉，面试官的追问帮我发现了知识盲点，最终成功拿到字节跳动的 Offer！' },
  { name: '王芳', initial: '王', role: '阿里巴巴 · 后端开发', stars: 5, avatarBg: 'bg-gradient-to-br from-emerald-400 to-teal-500', quote: '技能诊断功能帮我精准定位了分布式系统方面的不足，针对性学习后技术面试通过率明显提升。' },
  { name: '张伟', initial: '张', role: '腾讯 · 产品经理', stars: 4, avatarBg: 'bg-gradient-to-br from-orange-400 to-pink-500', quote: '结构化练习让我掌握了产品面试的方法论，简历优化功能也帮我打造了一份更有竞争力的简历。' },
]
</script>
