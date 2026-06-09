/** 用户反馈 API：提交反馈、查看历史 */
import client from './client'

/**
 * 提交反馈
 * @param {Object} data - { type: 'bug'|'feature'|'experience'|'other', title, content, images?, app_version?, device_info? }
 */
export function createFeedback(data) {
  return client.post('/feedback', data)
}

/**
 * 我的反馈列表
 * @param {Object} params - { page, size, type?, status? }
 */
export function getMyFeedbacks(params) {
  return client.get('/feedback', { params })
}

/** 反馈详情 */
export function getFeedbackDetail(feedbackId) {
  return client.get(`/feedback/${feedbackId}`)
}
