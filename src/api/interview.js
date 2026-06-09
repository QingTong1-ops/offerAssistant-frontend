/** AI 面试 API：简历解析、流式对话、报告、历史记录 */
import client from './client'

// ── 简历解析 ──
export function parseResume(file) {
  const formData = new FormData()
  formData.append('file', file)
  return client.post('/interview/parse-resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// ── 流式请求辅助 ──
async function streamFetch(url, method, body) {
  const token = localStorage.getItem('access_token')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const options = { method, headers }
  if (method === 'POST' && body) {
    options.body = JSON.stringify(body)
  }

  const baseURL = client.defaults.baseURL
  const response = await fetch(`${baseURL}${url}`, options)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.body.getReader()
}

/**
 * 读取 SSE 流，每收到一个 token 调用 onToken(token)
 * 首条消息中的非 token 字段（如 session_id）会通过 onMeta(meta) 回调
 * @param {string} url
 * @param {string} method
 * @param {object|null} body
 * @param {function} onToken
 * @param {function} [onMeta] - 可选，收到首条元数据时回调
 */
export async function streamText(url, method, body, onToken, onMeta) {
  const reader = await streamFetch(url, method, body)
  const decoder = new TextDecoder()
  let buffer = ''
  let metaSent = false

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop()

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') return
        try {
          const parsed = JSON.parse(data)
          if (!metaSent && onMeta) {
            const meta = {}
            for (const key of Object.keys(parsed)) {
              if (key !== 'token') meta[key] = parsed[key]
            }
            if (Object.keys(meta).length) {
              onMeta(meta)
              metaSent = true
            }
          }
          if (parsed.token) onToken(parsed.token)
        } catch {}
      }
    }
  }
}

// ── 面试开场（SSE 流式） ──
export function interviewStart(resumeText) {
  return client
    .post('/interview/start', new URLSearchParams({ resume_text: resumeText }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      responseType: 'stream',
    })
    .then((response) => response.data)
    .then((stream) => stream.getReader())
}

export function interviewChat(resumeText, history, userMessage) {
  return streamFetch('/interview/chat', 'POST', {
    resume_text: resumeText,
    history,
    user_message: userMessage,
  })
}

export function interviewEnd(resumeText, history, resumeFileName = null) {
  return streamFetch('/interview/end', 'POST', {
    resume_text: resumeText,
    history,
    resume_file_name: resumeFileName,
  })
}

// ── PDF 导出 ──
export async function exportPdf(reportData) {
  const token = localStorage.getItem('access_token')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const baseURL = client.defaults.baseURL
  const response = await fetch(`${baseURL}/interview/export-pdf`, {
    method: 'POST',
    headers,
    body: JSON.stringify(reportData),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.blob()
}

// ── 历史记录 ──
export function getRecords() {
  return client.get('/interview/records')
}

export function getRecord(recordId) {
  return client.get(`/interview/records/${recordId}`)
}

export function deleteRecord(recordId) {
  return client.delete(`/interview/records/${recordId}`)
}
