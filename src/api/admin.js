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
