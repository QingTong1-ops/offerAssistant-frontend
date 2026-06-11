/** 简历优化 API：草稿管理、AI 润色、风险检测、导出 */
import client from './client'

// ── 草稿管理 ──

/** 创建简历草稿 */
export function createDraft(version = null) {
  return client.post('/resume/drafts', version ? { version } : {})
}

/** 获取简历草稿列表 */
export function listDrafts() {
  return client.get('/resume/drafts')
}

/** 获取草稿详情（含所有段落） */
export function getDraft(draftId) {
  return client.get(`/resume/drafts/${draftId}`)
}

// ── 段落管理 ──

/**
 * 更新/新建段落
 * @param {number} draftId
 * @param {number} sectionId - 传 0 表示新建段落
 * @param {object} data - { section_type, star_s, star_t, star_a, star_r, original_text, order_index }
 */
export function updateSection(draftId, sectionId, data) {
  return client.put(`/resume/drafts/${draftId}/sections/${sectionId}`, data)
}

// ── AI 功能 ──

/**
 * AI 润色段落
 * @param {number} draftId
 * @param {number} sectionId
 * @param {object} data - { star_s, star_t, star_a, star_r, original_text }
 */
export function optimizeSection(draftId, sectionId, data) {
  return client.post(`/resume/drafts/${draftId}/sections/${sectionId}/optimize`, data)
}

/**
 * 段落风险检测（夸大/虚假检测）
 * @param {number} draftId
 * @param {number} sectionId
 */
export function riskCheckSection(draftId, sectionId) {
  return client.post(`/resume/drafts/${draftId}/sections/${sectionId}/risk-check`)
}

// ── 导出 ──

/** 导出完整简历（标记为 finalized） */
export function exportDraft(draftId) {
  return client.post(`/resume/drafts/${draftId}/export`)
}

/** 下载简历 PDF 文件 */
export function downloadPdf(draftId) {
  const token = localStorage.getItem('access_token')
  return fetch(`/api/resume/drafts/${draftId}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.blob()
  })
}

// ── 删除 ──

/** 删除简历草稿（级联删除所有段落） */
export function deleteDraft(draftId) {
  return client.delete(`/resume/drafts/${draftId}`)
}
