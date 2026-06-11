/** 管理后台 API：管理员登录、用户管理、面板概览 */
import axios from 'axios'

const adminClient = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

adminClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

adminClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
    }
    return Promise.reject(error)
  }
)

// 管理员登录（不需要 Token）
export function adminLogin(data) {
  return adminClient.post('/admin/login', data)
}

// 用户量统计
export function getUserStats() {
  return adminClient.get('/admin/users/stats')
}

// 用户列表（分页）
export function getUserList(params) {
  return adminClient.get('/admin/users', { params })
}

// 管理后台首页面板
export function getAdminDashboard() {
  return adminClient.get('/admin/dashboard')
}

// 更新当前学期
export function updateSemester(data) {
  return adminClient.put('/admin/content/semester', data)
}

// 获取题目列表（管理员 Token）
export function getAdminQuestions(params) {
  return adminClient.get('/questions', { params })
}

// 创建题目（管理员）
export function createQuestion(data) {
  return adminClient.post('/admin/questions', data)
}

// 更新题目（管理员）
export function updateQuestion(id, data) {
  return adminClient.put(`/admin/questions/${id}`, data)
}

// 删除题目（管理员）
export function deleteQuestion(id) {
  return adminClient.delete(`/admin/questions/${id}`)
}

// ─── 社区管理 ───

/** 获取分类列表 */
export function getCategories() {
  return adminClient.get('/community/categories')
}

/** 创建帖子分类 */
export function createCategory(data) {
  return adminClient.post('/admin/community/categories', data)
}

/** 编辑帖子分类 */
export function updateCategory(id, data) {
  return adminClient.put(`/admin/community/categories/${id}`, data)
}

/** 删除帖子分类 */
export function deleteCategory(id) {
  return adminClient.delete(`/admin/community/categories/${id}`)
}

/** 全部帖子（含已删） */
export function getAdminPostList(params) {
  return adminClient.get('/admin/community/posts', { params })
}

/** 强制删除帖子 */
export function adminDeletePost(id, data) {
  return adminClient.request({
    method: 'DELETE',
    url: `/admin/community/posts/${id}`,
    data,
  })
}

/** 置顶/取消置顶 */
export function togglePinPost(id) {
  return adminClient.put(`/admin/community/posts/${id}/pin`)
}

/** 精华/取消精华 */
export function toggleEssencePost(id) {
  return adminClient.put(`/admin/community/posts/${id}/essence`)
}

/** 强制删除评论 */
export function adminDeleteComment(id) {
  return adminClient.delete(`/admin/community/comments/${id}`)
}

// ─── 反馈管理 ───

/** 全部反馈列表 */
export function getAdminFeedbackList(params) {
  return adminClient.get('/admin/feedback', { params })
}

/** 反馈详情（管理员） */
export function getAdminFeedbackDetail(id) {
  return adminClient.get(`/admin/feedback/${id}`)
}

/** 更新反馈状态 */
export function updateFeedbackStatus(id, data) {
  return adminClient.put(`/admin/feedback/${id}/status`, data)
}

/** 回复反馈 */
export function replyFeedback(id, data) {
  return adminClient.put(`/admin/feedback/${id}/reply`, data)
}

/** 反馈统计 */
export function getFeedbackStats() {
  return adminClient.get('/admin/feedback/stats/summary')
}
