/** 路径规划 API：学习路径生成、任务管理、资源推荐 */
import client from './client'

// AI生成学习路径（基于诊断报告）
export function generateLearningPath(diagnosisId) {
  return client.post('/learning-paths/generate', { diagnosis_id: diagnosisId })
}

// 用户所有路径列表
export function getLearningPaths() {
  return client.get('/learning-paths')
}

// 路径详情
export function getLearningPathDetail(pathId) {
  return client.get(`/learning-paths/${pathId}`)
}

// 标记任务完成
export function completeTask(pathId, taskId) {
  return client.put(`/learning-paths/${pathId}/tasks/${taskId}/complete`)
}

// 学习资源列表（公开）
export function getLearningResources(params) {
  return client.get('/learning-resources', { params })
}

// AI个性化资源推荐
export function getRecommendedResources() {
  return client.get('/learning-resources/recommend')
}
