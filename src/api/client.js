/** Axios 统一封装：baseURL、JWT 注入、统一错误处理 */
import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 60000, // SSE 流式接口需要较长超时
})

// 请求拦截器：自动注入 JWT
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：统一错误处理
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token')
      // 401 时不强制跳转登录（parse-resume 无需登录，其他接口静默失败）
    }
    return Promise.reject(error)
  }
)

export default client
