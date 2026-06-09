/** 诊断 API：提交测评、报告查询、认知校准 */
import client from './client'

/** 提交五维自评数据，AI 生成诊断报告 */
export function submitDiagnosis(data) {
  return client.post('/diagnosis/submit', data)
}

/** 获取历史诊断报告列表 */
export function listReports() {
  return client.get('/diagnosis/reports')
}

/** 获取某次诊断报告详情（含差距分析和改进计划） */
export function getReport(reportId) {
  return client.get(`/diagnosis/reports/${reportId}`)
}

/** 确认用户已阅读并理解诊断报告（认知校准） */
export function acknowledgeReport(reportId) {
  return client.post('/diagnosis/cognitive-acknowledge', { report_id: reportId })
}
