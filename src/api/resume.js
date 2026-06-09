/** 简历优化 API：草稿管理、AI润色、风险检测、导出 */
import client from './client'

// 创建简历草稿
export function createDraft(data) {
  return client.post('/resume/drafts', data)
}

// 简历草稿列表
export function getDrafts() {
  return client.get('/resume/drafts')
}

// 草稿详情（含所有段落）
export function getDraftDetail(draftId) {
  return client.get(`/resume/drafts/${draftId}`)
}

// 更新/新建段落（sectionId=0 为新建段落）
export function updateSection(draftId, sectionId, data) {
  return client.put(`/resume/drafts/${draftId}/sections/${sectionId}`, data)
}

// AI 润色段落
export function optimizeSection(draftId, sectionId, data) {
  return client.post(`/resume/drafts/${draftId}/sections/${sectionId}/optimize`, data)
}

// 段落风险检测
export function riskCheck(draftId, sectionId) {
  return client.post(`/resume/drafts/${draftId}/sections/${sectionId}/risk-check`)
}

// 导出完整简历
export function exportResume(draftId) {
  return client.post(`/resume/drafts/${draftId}/export`)
}
