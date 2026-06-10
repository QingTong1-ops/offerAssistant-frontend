<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">技能库</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">按分类查看和追踪你的能力掌握情况。</p>
      </div>

      <!-- 功能开发中提示 -->
      <section class="mt-10 flex flex-col items-center justify-center rounded-[32px] border border-dashed border-surface-300 bg-surface-50/50 px-8 py-20 text-center">
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50">
          <iconify-icon icon="mdi:hammer-wrench" class="text-3xl text-primary-600"></iconify-icon>
        </div>
        <h2 class="mt-6 text-xl font-bold text-surface-900">技能库正在建设中</h2>
        <p class="mt-3 max-w-md text-sm leading-6 text-surface-500">
          后端接口正在开发，完成后你将可以按分类查看和追踪技能掌握情况、获取 AI 个性化提升建议。
        </p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <router-link to="/diagnose" class="btn-primary px-5 py-3">先去做求职诊断</router-link>
          <router-link to="/roadmap" class="btn-secondary px-5 py-3">查看学习路径</router-link>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import NavBar from '@/components/NavBar.vue'

// TODO: 技能库后端接口开发完成后对接以下功能：
// - 技能分类列表
// - 技能 CRUD（按分类查看、搜索、筛选）
// - 技能熟练度评估与更新
// - 学习资源关联推荐
// - 技能报告导出

/*
以下为原 mock 数据，后端接口就绪后恢复并改为 API 调用：

import { computed, ref } from 'vue'

const currentCategory = ref(1)
const searchQuery = ref('')
const selectedLevel = ref('全部级别')

const categories = ref([
  { id: 1, name: '编程语言', icon: 'mdi:code-tags', iconBg: 'bg-primary-50', iconColor: 'text-primary-700', count: 3 },
  { id: 2, name: '框架与工程', icon: 'mdi:cube-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700', count: 3 },
  { id: 3, name: '数据库与缓存', icon: 'mdi:database-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600', count: 2 },
  { id: 4, name: 'DevOps', icon: 'mdi:docker', iconBg: 'bg-surface-100', iconColor: 'text-surface-700', count: 2 },
])

const skills = ref([
  { id: 1, categoryId: 1, name: 'Java', description: '...', level: '高级', proficiency: 8.5, importance: 5, updateTime: '2026-05-20', relatedCourses: 12 },
  { id: 2, categoryId: 2, name: 'Spring Boot', description: '...', level: '中级', proficiency: 7.8, importance: 5, updateTime: '2026-05-18', relatedCourses: 9 },
  { id: 3, categoryId: 3, name: 'MySQL', description: '...', level: '中级', proficiency: 7.4, importance: 4, updateTime: '2026-05-14', relatedCourses: 7 },
  { id: 4, categoryId: 3, name: 'Redis', description: '...', level: '初级', proficiency: 6.1, importance: 4, updateTime: '2026-05-10', relatedCourses: 5 },
  { id: 5, categoryId: 4, name: 'Docker', description: '...', level: '初级', proficiency: 5.8, importance: 3, updateTime: '2026-05-08', relatedCourses: 4 },
  { id: 6, categoryId: 2, name: '系统设计', description: '...', level: '初级', proficiency: 5.2, importance: 5, updateTime: '2026-05-06', relatedCourses: 10 },
  { id: 7, categoryId: 1, name: 'JavaScript', description: '...', level: '中级', proficiency: 6.9, importance: 3, updateTime: '2026-05-16', relatedCourses: 6 },
  { id: 8, categoryId: 2, name: 'Spring Cloud', description: '...', level: '初级', proficiency: 5.9, importance: 4, updateTime: '2026-05-12', relatedCourses: 8 },
  { id: 9, categoryId: 4, name: 'Linux', description: '...', level: '中级', proficiency: 6.6, importance: 4, updateTime: '2026-05-11', relatedCourses: 5 },
  { id: 10, categoryId: 1, name: 'Python', description: '...', level: '初级', proficiency: 5.7, importance: 3, updateTime: '2026-05-05', relatedCourses: 4 },
])

const resources = {
  1: [{ title: 'Java 核心进阶', type: '课程', desc: '...' }],
  2: [{ title: 'Spring Boot 实战串讲', type: '课程', desc: '...' }],
  3: [{ title: 'MySQL 与 Redis 协同设计', type: '课程', desc: '...' }],
  4: [{ title: 'Docker 与部署基础', type: '课程', desc: '...' }],
}
*/
</script>
