/** 管理后台 API：管理员登录、用户管理、面板概览 */
import client from './client'

// 管理员登录
export function adminLogin(data) {
  return client.post('/admin/login', data)
}

// 用户量统计
export function getUserStats() {
  return client.get('/admin/users/stats')
}

// 用户列表（分页）
export function getUserList(params) {
  return client.get('/admin/users', { params })
}

// 管理后台首页面板
export function getAdminDashboard() {
  return client.get('/admin/dashboard')
}

// 更新当前学期
export function updateSemester(data) {
  return client.put('/admin/content/semester', data)
}

// 创建题目（管理员）
export function createQuestion(data) {
  return client.post('/admin/questions', data)
}

// 更新题目（管理员）
export function updateQuestion(id, data) {
  return client.put(`/admin/questions/${id}`, data)
}

// 删除题目（管理员）
export function deleteQuestion(id) {
  return client.delete(`/admin/questions/${id}`)
}
