/** 用户反馈 API：提交反馈、查看历史 */
import client from './client'

/** 提交反馈 */
export function createFeedback(data) {
  return client.post('/feedback', data)
}

/** 我的反馈列表 */
export function listMyFeedbacks(params) {
  return client.get('/feedback', { params })
}

/** 反馈详情 */
export function getFeedback(id) {
  return client.get(`/feedback/${id}`)
}

/** 删除反馈 */
export function deleteFeedback(id) {
  return client.delete(`/feedback/${id}`)
}
