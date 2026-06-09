/** 面试答题训练 API：框架列表、AI评估、历史记录 */
import client from './client'

// 答题框架列表
export function getFrameworks() {
  return client.get('/mock-answer/frameworks')
}

// AI 评估回答
export function evaluateAnswer(data) {
  return client.post('/mock-answer/evaluate', data)
}

// 历史答题记录
export function getMockHistory() {
  return client.get('/mock-answer/history')
}

// 表达完整度成长曲线
export function getGrowthCurve() {
  return client.get('/mock-answer/growth-curve')
}
