/** 数据看板 API：成长曲线、训练统计、路径进度 */
import client from './client'

/** 能力成长曲线数据 */
export function getGrowthCurve(params) {
  return client.get('/dashboard/growth-curve', { params })
}

/** 训练完成度统计 */
export function getTrainingStats() {
  return client.get('/dashboard/training-stats')
}

/** 求职路径进度 */
export function getPathProgress() {
  return client.get('/dashboard/path-progress')
}
