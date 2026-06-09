/** 岗位门槛库 API：门槛查询、管理端 CRUD */
import client from './client'

// 门槛列表（公开，无需认证）
export function getJobRequirements(params) {
  return client.get('/job-requirements', { params })
}

// 门槛详情（公开）
export function getJobRequirementDetail(id) {
  return client.get(`/job-requirements/${id}`)
}

// 管理员：创建门槛
export function createJobRequirement(data) {
  return client.post('/admin/job-requirements', data)
}

// 管理员：更新门槛
export function updateJobRequirement(id, data) {
  return client.put(`/admin/job-requirements/${id}`, data)
}

// 管理员：删除门槛（软删除）
export function deleteJobRequirement(id) {
  return client.delete(`/admin/job-requirements/${id}`)
}
