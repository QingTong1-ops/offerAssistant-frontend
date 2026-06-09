/** 自诊模块 API：五维自评、AI诊断报告、历史记录 */
import client from './client'

// 提交诊断（AI生成报告）
export function submitDiagnosis(data) {
  return client.post('/diagnosis/submit', data)
}

// 历史诊断报告列表
export function getDiagnosisReports() {
  return client.get('/diagnosis/reports')
}

// 诊断报告详情
export function getDiagnosisReportDetail(reportId) {
  return client.get(`/diagnosis/reports/${reportId}`)
}

// 认知校准确认
export function cognitiveAcknowledge(reportId) {
  return client.post('/diagnosis/cognitive-acknowledge', { report_id: reportId })
}
