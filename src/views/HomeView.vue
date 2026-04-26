<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <NavBar title="Offer Assistant <span class='text-xs font-normal text-gray-400 ml-2'>求职助手</span>">
      <template #actions>
        <button class="bg-white border border-gray-200 px-4 py-1.5 rounded text-xs font-bold hover:bg-gray-50">
          登录
        </button>
        <button class="bg-[#165DFF] text-white px-4 py-1.5 rounded text-xs font-bold shadow-lg shadow-blue-100 ml-2">
          注册
        </button>
      </template>
    </NavBar>
    <main class="flex-1">
      <!-- Hero Section -->
      <section class="bg-gradient-to-r from-blue-50 to-blue-100 py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row items-center justify-between">
            <div class="md:w-1/2 mb-8 md:mb-0">
              <h1 class="text-4xl font-bold text-gray-900 mb-4">
                一站式 <span class="text-[#165DFF]">求职</span> 解决方案
              </h1>
              <p class="text-gray-600 mb-6">
                从技能诊断到模拟面试，从简历优化到Offer谈判，全方位提升你的求职竞争力
              </p>
              <div class="flex flex-wrap gap-4">
                <router-link to="/diagnose" class="bg-[#165DFF] text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors">
                  开始技能诊断
                </router-link>
                <router-link to="/ai-interview" class="bg-white border border-gray-200 px-6 py-3 rounded-lg font-bold hover:bg-gray-50 transition-colors">
                  AI 模拟面试
                </router-link>
              </div>
              <div class="mt-8 flex items-center gap-4">
                <div class="flex -space-x-2">
                  <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-white">
                  <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-white">
                  <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="用户头像" class="w-8 h-8 rounded-full border-2 border-white">
                  <div class="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold">+2k</div>
                </div>
                <div class="text-sm text-gray-600">
                  <span class="font-bold">2,000+</span> 同学已加入
                </div>
              </div>
            </div>
            <div class="md:w-1/2">
              <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="求职助手" class="w-full h-auto rounded-lg shadow-xl">
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-bold text-gray-900 mb-4">核心功能</h2>
            <p class="text-gray-600 max-w-2xl mx-auto">
              全方位覆盖求职全流程，助你轻松拿到理想Offer
            </p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <!-- Feature 1 -->
            <router-link to="/diagnose" class="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <iconify-icon icon="mdi:clipboard-text-search-outline" class="text-[#165DFF] text-xl"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">技能诊断</h3>
              <p class="text-gray-600 text-sm">
                全面评估你的技术能力，生成详细的技能报告和提升建议
              </p>
            </router-link>

            <!-- Feature 2 -->
            <router-link to="/ai-interview" class="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <iconify-icon icon="mdi:robot" class="text-green-600 text-xl"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">AI 模拟面试</h3>
              <p class="text-gray-600 text-sm">
                真实模拟面试场景，AI 面试官给出专业反馈和改进建议
              </p>
            </router-link>

            <!-- Feature 3 -->
            <router-link to="/interview-practice" class="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div class="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
                <iconify-icon icon="mdi:format-list-checks" class="text-amber-600 text-xl"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">结构化练习</h3>
              <p class="text-gray-600 text-sm">
                针对常见面试问题进行结构化练习，掌握答题技巧
              </p>
            </router-link>

            <!-- Feature 4 -->
            <router-link to="/resume" class="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <iconify-icon icon="mdi:file-document-edit-outline" class="text-purple-600 text-xl"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">简历优化</h3>
              <p class="text-gray-600 text-sm">
                基于 STAR 原则的简历优化，突出你的核心竞争力
              </p>
            </router-link>

            <!-- Feature 5 -->
            <router-link to="/roadmap" class="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div class="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <iconify-icon icon="mdi:map-marker-path" class="text-red-600 text-xl"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">学习路径</h3>
              <p class="text-gray-600 text-sm">
                个性化学习路径，根据目标岗位定制学习计划
              </p>
            </router-link>

            <!-- Feature 6 -->
            <router-link to="/profile" class="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div class="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <iconify-icon icon="mdi:account-circle-outline" class="text-indigo-600 text-xl"></iconify-icon>
              </div>
              <h3 class="text-lg font-bold text-gray-900 mb-2">个人中心</h3>
              <p class="text-gray-600 text-sm">
                查看学习进度、面试记录和个人竞争力分析
              </p>
            </router-link>
          </div>
        </div>
      </section>

      <!-- Testimonials Section -->
      <section class="py-16 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-bold text-gray-900 mb-4">用户反馈</h2>
            <p class="text-gray-600 max-w-2xl mx-auto">
              听听已经使用Offer Assistant的同学怎么说
            </p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- Testimonial 1 -->
            <div class="bg-white rounded-xl p-6 shadow-sm">
              <div class="flex items-center mb-4">
                <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="用户头像" class="w-12 h-12 rounded-full mr-4">
                <div>
                  <h4 class="font-bold text-gray-900">李明</h4>
                  <p class="text-sm text-gray-500">字节跳动 前端开发</p>
                </div>
              </div>
              <p class="text-gray-600 text-sm mb-4">
                "使用Offer Assistant的AI模拟面试功能后，我对面试流程更加熟悉，最终成功拿到了字节跳动的Offer！"
              </p>
              <div class="flex text-amber-500">
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
              </div>
            </div>

            <!-- Testimonial 2 -->
            <div class="bg-white rounded-xl p-6 shadow-sm">
              <div class="flex items-center mb-4">
                <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="用户头像" class="w-12 h-12 rounded-full mr-4">
                <div>
                  <h4 class="font-bold text-gray-900">王芳</h4>
                  <p class="text-sm text-gray-500">阿里巴巴 后端开发</p>
                </div>
              </div>
              <p class="text-gray-600 text-sm mb-4">
                "技能诊断功能帮我发现了自己的知识盲点，通过针对性学习，我的技术水平有了明显提升。"
              </p>
              <div class="flex text-amber-500">
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
              </div>
            </div>

            <!-- Testimonial 3 -->
            <div class="bg-white rounded-xl p-6 shadow-sm">
              <div class="flex items-center mb-4">
                <img src="https://modao.cc/agent-py/media/generated_images/2026-04-12/72c0f1e5dec24090abcb1799a28cb833.jpg" alt="用户头像" class="w-12 h-12 rounded-full mr-4">
                <div>
                  <h4 class="font-bold text-gray-900">张伟</h4>
                  <p class="text-sm text-gray-500">腾讯 产品经理</p>
                </div>
              </div>
              <p class="text-gray-600 text-sm mb-4">
                "结构化练习让我掌握了面试答题的技巧，简历优化功能也帮我打造了一份更有竞争力的简历。"
              </p>
              <div class="flex text-amber-500">
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star"></iconify-icon>
                <iconify-icon icon="mdi:star-half-full"></iconify-icon>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="py-16 bg-[#165DFF]">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 class="text-3xl font-bold text-white mb-4">准备好开始你的求职之旅了吗？</h2>
          <p class="text-blue-100 mb-8">
            加入Offer Assistant，让我们一起助力你拿到理想的Offer
          </p>
          <router-link to="/diagnose" class="bg-white text-[#165DFF] px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors inline-block">
            立即开始
          </router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'
</script>