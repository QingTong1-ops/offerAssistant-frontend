/** 社区 API：帖子、评论、点赞、分类 */
import client from './client'

// ─── 分类 ───

/** 获取所有帖子分类 */
export function getCategories() {
  return client.get('/community/categories')
}

// ─── 帖子 ───

/** 发布帖子 */
export function createPost(data) {
  return client.post('/community/posts', data)
}

/**
 * 帖子列表
 * @param {Object} params - { page, size, category_id, sort: 'latest'|'hot', keyword }
 */
export function getPostList(params) {
  return client.get('/community/posts', { params })
}

/** 帖子详情 */
export function getPostDetail(postId) {
  return client.get(`/community/posts/${postId}`)
}

/** 编辑帖子 */
export function updatePost(postId, data) {
  return client.put(`/community/posts/${postId}`, data)
}

/** 删除帖子（软删除） */
export function deletePost(postId) {
  return client.delete(`/community/posts/${postId}`)
}

/** 点赞/取消点赞 */
export function toggleLike(postId) {
  return client.post(`/community/posts/${postId}/like`)
}

// ─── 评论 ───

/**
 * 发表评论 / 回复评论
 * @param {number} postId - 帖子 ID
 * @param {Object} data - { content, parent_id? }
 */
export function createComment(postId, data) {
  return client.post(`/community/posts/${postId}/comments`, data)
}

/**
 * 评论列表
 * @param {number} postId - 帖子 ID
 * @param {Object} params - { page, size }
 */
export function getCommentList(postId, params) {
  return client.get(`/community/posts/${postId}/comments`, { params })
}

/** 删除评论 */
export function deleteComment(commentId) {
  return client.delete(`/community/comments/${commentId}`)
}
