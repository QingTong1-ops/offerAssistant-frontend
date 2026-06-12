/** 学习路径 API：路径生成、任务管理、学习资源查询与推荐 */
import client from './client'

// ── 路径管理 ──

/**
 * 基于诊断报告 AI 生成主路径 + 备选方案
 * @param {number} diagnosisId  - 诊断报告 ID，不传则使用最新诊断
 * @param {boolean} overwrite   - 是否覆盖同方向已有路径（默认 false）
 */
export function generatePath(diagnosisId, overwrite = false) {
  const params = {}
  if (diagnosisId) params.diagnosis_id = diagnosisId
  if (overwrite) params.overwrite = true
  return client.post('/learning-paths/generate', null, { params, timeout: 120000 })
}

/** 获取当前用户所有路径列表 */
export function listPaths() {
  return client.get('/learning-paths')
}

/** 获取路径详情（含周任务分解） */
export function getPath(pathId) {
  return client.get(`/learning-paths/${pathId}`)
}

/** 标记路径中的某个任务为已完成 */
export function completeTask(pathId, taskId) {
  return client.put(`/learning-paths/${pathId}/tasks/${taskId}/complete`)
}

/** 软删除指定学习路径 */
export function deletePath(pathId) {
  return client.delete(`/learning-paths/${pathId}`)
}

// ── 学习资源 ──

/** 查询学习资源列表，支持按方向和主题筛选 */
export function listResources(params) {
  return client.get('/learning-resources', { params })
}

/** 基于用户最新诊断报告，AI 个性化推荐学习资源 */
export function recommendResources() {
  return client.get('/learning-resources/recommend')
}
