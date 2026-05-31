<template>
  <div class="min-h-screen bg-surface-50 flex flex-col">
    <NavBar />
    <main class="flex-1">
      <!-- Hero -->
      <section class="relative overflow-hidden bg-gradient-to-br from-[#0f1729] via-[#1a2744] to-[#1e3a5f] py-20 md:py-28">
        <div class="absolute inset-0 opacity-20">
          <div class="absolute top-0 -left-20 w-96 h-96 bg-primary-600 rounded-full blur-3xl"></div>
          <div class="absolute -bottom-20 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-3xl"></div>
        </div>
        <div class="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div class="flex flex-col md:flex-row items-center justify-between gap-12">
            <div class="md:w-1/2 max-w-xl">
              <div class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 mb-6">
                <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                <span class="text-xs text-white/60">AI 驱动求职体验</span>
              </div>
              <h1 class="text-4xl md:text-5xl font-bold text-white mb-5 leading-tight tracking-tight">
                找到你的<span class="text-primary-300">理想</span>Offer
              </h1>
              <p class="text-base text-white/50 mb-8 leading-relaxed">
                从技能诊断到模拟面试，从简历优化到学习规划——AI 全方位提升你的求职竞争力
              </p>
              <div class="flex flex-wrap gap-3">
                <router-link to="/diagnose" class="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors">
                  开始技能诊断
                  <iconify-icon icon="mdi:arrow-right" class="text-lg"></iconify-icon>
                </router-link>
                <router-link to="/ai-interview" class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-white/15 transition-colors">
                  AI 模拟面试
                </router-link>
              </div>
              <p class="mt-8 text-white/40 text-sm">
                <span class="font-semibold text-white/60">2,000+</span> 同学已加入
              </p>
            </div>
            <!-- 右侧插图 -->
            <div class="md:w-1/2 flex justify-center">
              <div class="relative w-72 h-72 md:w-80 md:h-80">
                <div class="absolute -inset-4 bg-gradient-to-br from-primary-600/20 to-emerald-400/20 rounded-[2rem] blur-xl"></div>
                <div class="relative bg-white rounded-3xl shadow-2xl p-8 h-full flex flex-col items-center justify-center border border-surface-100">
                  <div class="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20 mb-5">
                    <iconify-icon class="text-3xl text-white" icon="mdi:compass-rose"></iconify-icon>
                  </div>
                  <div class="w-full space-y-2.5">
                    <div class="flex items-center gap-3 bg-primary-50 rounded-xl px-4 py-2.5">
                      <iconify-icon class="text-primary-600 text-lg" icon="mdi:magnify-scan"></iconify-icon>
                      <span class="text-sm font-medium text-surface-700">AI 技能诊断</span>
                    </div>
                    <div class="flex items-center gap-3 bg-emerald-50 rounded-xl px-4 py-2.5">
                      <iconify-icon class="text-emerald-600 text-lg" icon="mdi:robot-outline"></iconify-icon>
                      <span class="text-sm font-medium text-surface-700">智能模拟面试</span>
                    </div>
                    <div class="flex items-center gap-3 bg-amber-50 rounded-xl px-4 py-2.5">
                      <iconify-icon class="text-amber-600 text-lg" icon="mdi:file-document-edit-outline"></iconify-icon>
                      <span class="text-sm font-medium text-surface-700">简历智能优化</span>
                    </div>
                  </div>
                  <p class="mt-5 text-xs text-surface-400 flex items-center gap-1.5">
                    <iconify-icon icon="mdi:lightning-bolt" class="text-accent-500 text-sm"></iconify-icon>
                    Powered by DeepSeek AI
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 功能介绍 -->
      <section class="py-20 md:py-24">
        <div class="max-w-6xl mx-auto px-4 sm:px-6">
          <div class="text-center mb-16">
            <p class="text-xs font-semibold text-primary-600 tracking-wide uppercase mb-3">核心功能</p>
            <h2 class="text-3xl font-bold text-surface-900 mb-3">全方位覆盖求职流程</h2>
            <p class="text-surface-500 max-w-lg mx-auto">从技能诊断到模拟面试，AI 驱动每一步</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            <router-link v-for="f in features" :key="f.path" :to="f.path"
              class="group block text-center">
              <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300"
                :class="f.bg">
                <iconify-icon :class="['text-2xl', f.color]" :icon="f.icon"></iconify-icon>
              </div>
              <h3 class="text-base font-semibold text-surface-800 mb-1.5">{{ f.title }}</h3>
              <p class="text-sm text-surface-500 leading-relaxed max-w-xs mx-auto">{{ f.desc }}</p>
            </router-link>
          </div>
        </div>
      </section>

      <!-- 用户评价 -->
      <section class="py-20 bg-surface-100">
        <div class="max-w-6xl mx-auto px-4 sm:px-6">
          <div class="text-center mb-14">
            <p class="text-xs font-semibold text-primary-600 tracking-wide uppercase mb-3">用户反馈</p>
            <h2 class="text-3xl font-bold text-surface-900 mb-3">听听他们的故事</h2>
            <p class="text-surface-500">来自真实用户的求职成功经历</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div v-for="t in testimonials" :key="t.name" class="text-center px-4">
              <iconify-icon class="text-5xl text-surface-300 mb-4 opacity-50" icon="mdi:format-quote-open"></iconify-icon>
              <p class="text-surface-600 text-sm leading-relaxed mb-6">"{{ t.quote }}"</p>
              <div class="flex items-center gap-1.5 justify-center text-accent-400 mb-3">
                <iconify-icon v-for="i in 5" :key="i" icon="mdi:star" :class="i <= t.stars ? '' : 'opacity-20'"></iconify-icon>
              </div>
              <div :class="['w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold mx-auto mb-2', t.avatarBg]">{{ t.initial }}</div>
              <p class="text-sm font-semibold text-surface-800">{{ t.name }}</p>
              <p class="text-xs text-surface-400">{{ t.role }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="py-20">
        <div class="max-w-2xl mx-auto px-4 text-center">
          <h2 class="text-2xl md:text-3xl font-bold text-surface-900 mb-3">准备好开始你的求职之旅了吗？</h2>
          <p class="text-surface-500 mb-8">加入 Offer 指南针，AI 助你拿下理想 Offer</p>
          <router-link to="/diagnose" class="inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/15">
            立即开始
            <iconify-icon icon="mdi:arrow-right" class="text-lg"></iconify-icon>
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'

const features = [
  { path: '/diagnose', icon: 'mdi:magnify-scan', bg: 'bg-primary-50', color: 'text-primary-600', title: '技能诊断', desc: '评估技术能力，生成详细报告，精准定位知识盲点' },
  { path: '/ai-interview', icon: 'mdi:robot-outline', bg: 'bg-emerald-50', color: 'text-emerald-600', title: 'AI 模拟面试', desc: '基于简历定制问题，AI 面试官给出专业反馈' },
  { path: '/interview-practice', icon: 'mdi:format-list-checks', bg: 'bg-amber-50', color: 'text-amber-600', title: '结构化练习', desc: '针对常见面试问题练习，掌握 STAR 答题法' },
  { path: '/resume', icon: 'mdi:file-document-edit-outline', bg: 'bg-violet-50', color: 'text-violet-600', title: '简历优化', desc: 'AI 驱动简历分析与优化，提升简历通过率' },
  { path: '/roadmap', icon: 'mdi:map-marker-path', bg: 'bg-orange-50', color: 'text-orange-600', title: '学习路径', desc: '根据目标岗位定制个性化学习计划' },
  { path: '/profile', icon: 'mdi:chart-donut', bg: 'bg-rose-50', color: 'text-rose-600', title: '竞争力分析', desc: '多维度竞争力分析，实时追踪成长曲线' },
]

const testimonials = [
  { name: '李明', initial: '李', role: '字节跳动 · 前端开发', stars: 5, avatarBg: 'bg-primary-600', quote: 'AI 模拟面试功能让我对面试流程更加熟悉，面试官的追问帮我发现了知识盲点，最终成功拿到字节跳动的 Offer！' },
  { name: '王芳', initial: '王', role: '阿里巴巴 · 后端开发', stars: 5, avatarBg: 'bg-emerald-500', quote: '技能诊断功能帮我精准定位了分布式系统方面的不足，针对性学习后技术面试通过率明显提升。' },
  { name: '张伟', initial: '张', role: '腾讯 · 产品经理', stars: 4, avatarBg: 'bg-accent-500', quote: '结构化练习让我掌握了产品面试的方法论，简历优化功能也帮我打造了一份更有竞争力的简历。' },
]
</script>
