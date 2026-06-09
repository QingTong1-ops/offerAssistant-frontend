/** 认证 API：注册、登录、验证码、Token刷新 */
import client from './client'

export function register(data) {
  return client.post('/auth/register', data)
}

export function login(data) {
  return client.post('/auth/login', data)
}

export function loginByCode(data) {
  return client.post('/auth/login-by-code', data)
}

export function sendCode(data) {
  return client.post('/auth/send-code', data)
}

export function refreshToken() {
  return client.post('/auth/refresh')
}

export function getProfile() {
  return client.get('/user/profile')
}

export function updateProfile(data) {
  return client.put('/user/profile', data)
}

export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append('file', file)
  return client.post('/user/avatar', formData)
}

export function getMaskedProfile() {
  return client.get('/user/profile/masked')
}
