/** 题库练习 API：题目列表、答题、错题本 */
import client from './client'

// 题目列表（支持筛选 + 分页）
export function getQuestions(params) {
  return client.get('/questions', { params })
}

// 题目详情（不含答案）
export function getQuestionDetail(id) {
  return client.get(`/questions/${id}`)
}

// 提交答案
export function submitAnswer(id, answer) {
  return client.post(`/questions/${id}/answer`, { answer })
}

// 错题本列表
export function getWrongQuestions() {
  return client.get('/questions/wrong')
}

// 重做错题
export function retryWrongQuestion(wrongId, answer) {
  return client.post(`/questions/wrong/${wrongId}/retry`, { answer })
}
