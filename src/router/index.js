import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
  },
  {
    path: '/diagnose',
    name: 'diagnose',
    component: () => import('@/views/DiagnoseView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/diagnose/report/:id',
    name: 'diagnosis-report',
    component: () => import('@/views/DiagnosisReportView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ai-interview',
    name: 'ai-interview',
    component: () => import('@/views/AIInterviewView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/interview-practice',
    name: 'interview-practice',
    component: () => import('@/views/InterviewPracticeView.vue'),
  },
  {
    path: '/interview-history',
    name: 'interview-history',
    component: () => import('@/views/InterviewHistoryView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/mock-answer',
    name: 'mock-answer',
    component: () => import('@/views/MockAnswerView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/resume',
    name: 'resume',
    component: () => import('@/views/ResumeView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/roadmap',
    name: 'roadmap',
    component: () => import('@/views/RoadmapView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/skills',
    name: 'skills',
    component: () => import('@/views/SkillsView.vue'),
  },
  {
    path: '/questions',
    name: 'questions',
    component: () => import('@/views/QuestionsView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/wrong-book',
    name: 'wrong-book',
    component: () => import('@/views/WrongBookView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/community',
    name: 'community',
    component: () => import('@/views/CommunityView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/community/create',
    name: 'create-post',
    component: () => import('@/views/CreatePostView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/community/:id',
    name: 'post-detail',
    component: () => import('@/views/PostDetailView.vue'),
  },
  {
    path: '/job-requirements',
    name: 'job-requirements',
    component: () => import('@/views/JobRequirementsView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 导航守卫：需要登录的页面自动跳转登录
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('access_token')
  if (to.meta.requiresAuth && !token) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
