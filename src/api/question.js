/** 题库 API：题目查询、答题批改、错题本 */
import client from './client'

/** 获取题目列表（支持方向/分类/难度/维度/关键词筛选 + 分页 + 仅未做题） */
export function listQuestions(params) {
  return client.get('/questions', { params })
}

/** 获取题目列表（向后兼容别名） */
export function getQuestions(params) {
  return client.get('/questions', { params })
}

/** 获取题目详情（不含答案） */
export function getQuestion(id) {
  return client.get(`/questions/${id}`)
}

/** 获取题目详情（向后兼容别名） */
export function getQuestionDetail(id) {
  return client.get(`/questions/${id}`)
}

/** 提交答案并自动批改 */
export function submitAnswer(id, answer) {
  return client.post(`/questions/${id}/answer`, { answer })
}

/** 获取所有维度值（用于筛选下拉框） */
export function listDimensions() {
  return client.get('/questions/dimensions')
}

/** 获取错题本 */
export function listWrongQuestions() {
  return client.get('/questions/wrong')
}

/** 获取错题本（向后兼容别名） */
export function getWrongQuestions() {
  return client.get('/questions/wrong')
}

/** 重做错题 */
export function retryWrongQuestion(wrongId, answer) {
  return client.post(`/questions/wrong/${wrongId}/retry`, { answer })
}
