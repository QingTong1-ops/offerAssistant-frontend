/** 岗位门槛库 API：门槛数据查询 */
import client from './client'

/** 门槛库列表（支持方向/梯度筛选） */
export function listJobRequirements(params) {
  return client.get('/job-requirements', { params })
}

/** 单个门槛详情 */
export function getJobRequirement(id) {
  return client.get(`/job-requirements/${id}`)
}
