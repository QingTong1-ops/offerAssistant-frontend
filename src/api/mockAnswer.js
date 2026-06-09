/** 面试答题训练 API：框架评估、表达评分 */
import client from './client'

/** 获取答题框架列表（STAR 等） */
export function listFrameworks() {
  return client.get('/mock-answer/frameworks')
}

/** AI 评估回答的框架完整度 */
export function evaluate(data) {
  return client.post('/mock-answer/evaluate', data)
}

/** 获取历史模拟答题记录 */
export function getHistory() {
  return client.get('/mock-answer/history')
}

/** 获取表达完整度成长曲线 */
export function getGrowthCurve() {
  return client.get('/mock-answer/growth-curve')
}
