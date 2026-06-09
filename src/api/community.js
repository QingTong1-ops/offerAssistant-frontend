/** 社区 API：帖子、评论、点赞、分类 */
import client from './client'

// ── 分类 ──

/** 获取所有分类 */
export function listCategories() {
  return client.get('/community/categories')
}

// ── 帖子 ──

/** 发帖 */
export function createPost(data) {
  return client.post('/community/posts', data)
}

/** 帖子列表（支持分类、排序、搜索、分页） */
export function listPosts(params) {
  return client.get('/community/posts', { params })
}

/** 帖子详情 */
export function getPost(id) {
  return client.get(`/community/posts/${id}`)
}

/** 编辑帖子 */
export function updatePost(id, data) {
  return client.put(`/community/posts/${id}`, data)
}

/** 删除帖子（软删除） */
export function deletePost(id) {
  return client.delete(`/community/posts/${id}`)
}

/** 点赞/取消点赞 */
export function toggleLike(postId) {
  return client.post(`/community/posts/${postId}/like`)
}

// ── 评论 ──

/** 发表评论 */
export function createComment(postId, data) {
  return client.post(`/community/posts/${postId}/comments`, data)
}

/** 评论列表 */
export function listComments(postId, params) {
  return client.get(`/community/posts/${postId}/comments`, { params })
}

/** 删除评论 */
export function deleteComment(commentId) {
  return client.delete(`/community/comments/${commentId}`)
}
