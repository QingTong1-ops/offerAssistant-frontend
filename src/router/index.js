import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue')
  },
  {
    path: '/diagnose',
    name: 'diagnose',
    component: () => import('@/views/DiagnoseView.vue')
  },
  {
    path: '/ai-interview',
    name: 'ai-interview',
    component: () => import('@/views/AIInterviewView.vue')
  },
  {
    path: '/interview-practice',
    name: 'interview-practice',
    component: () => import('@/views/InterviewPracticeView.vue')
  },
  {
    path: '/interview-history',
    name: 'interview-history',
    component: () => import('@/views/InterviewHistoryView.vue')
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue')
  },
  {
    path: '/resume',
    name: 'resume',
    component: () => import('@/views/ResumeView.vue')
  },
  {
    path: '/roadmap',
    name: 'roadmap',
    component: () => import('@/views/RoadmapView.vue')
  },
  {
    path: '/skills',
    name: 'skills',
    component: () => import('@/views/SkillsView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router