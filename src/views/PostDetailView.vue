<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <router-link to="/community" class="inline-flex items-center gap-1 text-sm text-surface-500 hover:text-primary-700 transition-colors">
          <iconify-icon icon="mdi:arrow-left"></iconify-icon>
          返回社区
        </router-link>
      </div>

      <div v-if="loading" class="mt-10 py-16 text-center">
        <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
      </div>

      <template v-else-if="post">
        <!-- 帖子正文 -->
        <article class="mt-6 max-w-3xl animate-fade-up opacity-0 stagger-2">
          <div class="flex flex-wrap items-center gap-2 mb-3">
            <span class="info-tag">{{ post.category_name }}</span>
            <span v-if="post.is_pinned" class="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-600">置顶</span>
            <span v-if="post.is_essence" class="rounded-full bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-600">精华</span>
          </div>
          <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">{{ post.title }}</h1>
          <div class="mt-4 flex flex-wrap items-center gap-3 text-sm text-surface-500">
            <span>{{ post.author_name }}</span>
            <span>{{ post.created_at?.slice(0, 10) }}</span>
            <span>{{ post.view_count || 0 }} 次浏览</span>
          </div>
          <div class="section-divider mt-6 pt-6">
            <p class="text-base leading-8 text-surface-700 whitespace-pre-wrap">{{ post.content }}</p>
          </div>
          <div class="mt-6 flex items-center gap-4">
            <button
              class="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors"
              :class="post.is_liked ? 'bg-rose-50 text-rose-600' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
              @click="handleLike"
            >
              <iconify-icon :icon="post.is_liked ? 'mdi:heart' : 'mdi:heart-outline'"></iconify-icon>
              {{ post.like_count || 0 }}
            </button>
            <span class="flex items-center gap-1.5 text-sm text-surface-500">
              <iconify-icon icon="mdi:comment-outline"></iconify-icon>
              {{ totalCommentCount }} 条评论
            </span>
            <button
              v-if="canDelete"
              class="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium bg-surface-100 text-rose-600 hover:bg-rose-50 transition-colors"
              @click="handleDeletePost"
            >
              <iconify-icon icon="mdi:delete-outline"></iconify-icon>
              删除帖子
            </button>
          </div>
        </article>

        <!-- 评论区 -->
        <section class="mt-12 max-w-3xl animate-fade-up opacity-0 stagger-3">
          <h2 class="text-xl font-bold text-surface-900">评论 ({{ totalCommentCount }})</h2>

          <!-- 评论输入 -->
          <div class="mt-5">
            <textarea v-model="newComment" class="textarea-field" placeholder="写下你的评论..." rows="3" :disabled="commentSubmitting"></textarea>
            <p v-if="commentError" class="mt-2 text-sm text-rose-600">{{ commentError }}</p>
            <div class="mt-3 flex justify-end">
              <button class="btn-primary px-4 py-2 text-sm" :disabled="!newComment.trim() || commentSubmitting" @click="handleComment">
                <iconify-icon v-if="commentSubmitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
                {{ commentSubmitting ? '发送中...' : '发表评论' }}
              </button>
            </div>
          </div>

          <!-- 评论列表（扁平化 + 缩进层级） -->
          <div class="mt-8 space-y-0">
            <div v-if="!flatCommentList.length" class="py-8 text-center">
              <p class="text-sm text-surface-500">暂无评论，来说两句吧。</p>
            </div>
            <div
              v-for="item in flatCommentList"
              :key="item.id"
              class="py-4"
              :style="{ borderTop: item._level === 0 ? '1px solid rgba(221, 227, 236, 0.5)' : 'none', paddingLeft: item._level * 28 + 'px' }"
            >
              <div class="flex gap-3" :class="item._level > 0 ? 'gap-2' : ''">
                <img
                  :src="item.avatar || defaultAvatar"
                  :class="item._level === 0 ? 'h-8 w-8' : item._level === 1 ? 'h-6 w-6' : 'h-5 w-5'"
                  class="rounded-full object-cover"
                  alt=""
                >
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span :class="item._level === 0 ? 'text-sm' : 'text-xs'" class="font-semibold text-surface-900">{{ item.user_name }}</span>
                    <span class="text-xs text-surface-400">{{ item.created_at?.slice(0, 10) }}</span>
                    <span v-if="item._isOrphan" class="text-xs text-surface-400 italic">（回复已删除评论）</span>
                  </div>
                  <p :class="item._level === 0 ? 'text-sm leading-7' : 'text-xs leading-5'" class="mt-1 text-surface-700">{{ item.content }}</p>
                  <div class="mt-1 flex items-center gap-3">
                    <!-- 只允许对根评论回复 -->
                    <button
                      v-if="item._level === 0"
                      class="text-xs text-surface-400 hover:text-primary-600 transition-colors"
                      @click="replyTo = replyTo?.id === item.id ? null : item"
                    >
                      回复
                    </button>
                    <!-- 自己的评论可删除 -->
                    <button
                      v-if="canDeleteComment(item)"
                      class="rounded-full px-2.5 py-1 text-xs font-medium text-surface-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      :disabled="deletingCommentId === item.id"
                      @click="handleDeleteComment(item.id)"
                    >
                      {{ deletingCommentId === item.id ? '删除中...' : '删除' }}
                    </button>
                  </div>

                  <!-- 回复输入框（只对根评论显示） -->
                  <div v-if="replyTo?.id === item.id" class="mt-3">
                    <textarea v-model="replyContent" class="textarea-field !min-h-[80px]" :placeholder="`回复 ${item.user_name}...`" rows="2"></textarea>
                    <div class="mt-2 flex gap-2">
                      <button class="btn-primary px-3 py-1.5 text-xs" :disabled="!replyContent.trim() || replySubmitting" @click="handleReply(item.id)">
                        {{ replySubmitting ? '发送中...' : '发送' }}
                      </button>
                      <button class="btn-secondary px-3 py-1.5 text-xs" @click="replyTo = null; replyContent = ''">取消</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>

      <div v-else class="mt-10 py-16 text-center">
        <p class="text-surface-500">帖子不存在或已被删除。</p>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import { getPost, toggleLike, createComment, listComments, deletePost, deleteComment } from '@/api/community'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const loading = ref(true)
const post = ref(null)
const comments = ref([])
const newComment = ref('')
const commentSubmitting = ref(false)
const replyTo = ref(null)
const replyContent = ref('')

const defaultAvatar = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect fill="%23315FD6" width="32" height="32" rx="16"/><text x="16" y="21" text-anchor="middle" fill="white" font-size="14" font-family="sans-serif">?</text></svg>`)

// 评论总数
const totalCommentCount = computed(() => (comments.value || []).length)

// 构建多层嵌套评论树
const buildReplyTree = (parentId, list) => {
  return list
    .filter(c => c.parent_id === parentId)
    .map(c => ({ ...c, replies: buildReplyTree(c.id, list) }))
}

const flattenTree = (nodes, level = 0) => {
  const result = []
  for (const node of nodes) {
    result.push({ ...node, _level: level })
    if (node.replies && node.replies.length) {
      result.push(...flattenTree(node.replies, level + 1))
    }
  }
  return result
}

const commentTree = computed(() => {
  const list = comments.value || []
  const roots = list.filter(c => !c.parent_id || !list.some(x => x.id === c.parent_id))
  const seenIds = new Set()
  const uniqueRoots = roots.filter(r => { if (seenIds.has(r.id)) return false; seenIds.add(r.id); return true })
  return uniqueRoots.map(r => ({
    ...r,
    replies: buildReplyTree(r.id, list),
    _isOrphan: r.parent_id && !list.some(c => c.id === r.parent_id),
  }))
})

const flatCommentList = computed(() => flattenTree(commentTree.value))

const canDelete = computed(() => {
  if (!post.value) return false
  // 管理员始终可删
  if (auth.user?.role === 'admin') return true
  // 作者匹配：优先用 id，兜底用用户名
  if (auth.user?.id && post.value.author_id == auth.user.id) return true
  if (auth.displayName && post.value.author_name === auth.displayName) return true
  return false
})

const handleDeletePost = async () => {
  if (!confirm('确定要删除这个帖子吗？此操作不可撤销。')) return
  try {
    const res = await deletePost(post.value.id)
    if (res.code === 0) { alert('帖子已删除。'); router.push('/community') }
    else { alert(res.message || '删除失败') }
  } catch { alert('删除失败') }
}

const loadPost = async () => {
  loading.value = true
  try {
    const res = await getPost(route.params.id)
    if (res.code === 0 && res.data) post.value = res.data
  } catch { post.value = null }
  finally { loading.value = false }
}

const loadComments = async () => {
  try {
    const res = await listComments(route.params.id, { page: 1, size: 100 })
    if (res.code === 0 && res.data) {
      // 后端返回平铺的全部评论（顶级 + 回复），前端通过 commentTree 重建嵌套
      comments.value = res.data.items || res.data.records || (Array.isArray(res.data) ? res.data : [])
      if (post.value) post.value.comment_count = comments.value.length
      try { sessionStorage.setItem(`comment_count_${route.params.id}`, comments.value.length) } catch {}
    }
  } catch { /* 失败时保留现有数据 */ }
}

const handleLike = async () => {
  if (!auth.isLoggedIn) return
  try {
    const res = await toggleLike(post.value.id)
    if (res.code === 0 && res.data) {
      post.value.is_liked = res.data.liked
      post.value.like_count = res.data.like_count
    }
  } catch {}
}

const commentError = ref('')

const handleComment = async () => {
  if (!newComment.value.trim()) return
  commentSubmitting.value = true; commentError.value = ''
  const text = newComment.value.trim()
  try {
    const res = await createComment(post.value.id, { content: text })
    if (res.code === 0) {
      const item = {
        id: (res.data && res.data.id) || res.id || Date.now(),
        user_name: auth.user?.name || auth.user?.phone || '我',
        content: text,
        parent_id: null,
        created_at: new Date().toISOString(),
      }
      comments.value = [...comments.value, item]
      if (post.value) post.value.comment_count = comments.value.length
      newComment.value = ''
      loadComments()
    } else {
      commentError.value = res.message || '发送失败'
    }
  } catch { commentError.value = '网络错误' }
  finally { commentSubmitting.value = false }
}

const replySubmitting = ref(false)
const deletingCommentId = ref(null)

const canDeleteComment = (item) => {
  if (!auth.user) return false
  return item.user_id == auth.user.id || item.user_name === auth.displayName
}

const handleDeleteComment = async (commentId) => {
  if (!confirm('确定要删除这条评论吗？')) return
  deletingCommentId.value = commentId
  try {
    const res = await deleteComment(commentId)
    if (res.code === 0) {
      comments.value = comments.value.filter(c => c.id !== commentId)
      if (post.value) {
        post.value.comment_count = Math.max(0, (post.value.comment_count || 1) - 1)
      }
    } else {
      alert(res.message || '删除失败')
    }
  } catch {
    alert('删除失败，请检查网络')
  } finally {
    deletingCommentId.value = null
  }
}

const handleReply = async (parentId) => {
  if (!replyContent.value.trim() || replySubmitting.value) return
  replySubmitting.value = true
  const text = replyContent.value.trim()
  try {
    const res = await createComment(post.value.id, { content: text, parent_id: parentId })
    if (res.code === 0) {
      const reply = {
        id: (res.data && res.data.id) || res.id || Date.now(),
        user_name: auth.user?.name || auth.user?.phone || '我',
        user_avatar: auth.user?.avatar_url || null,
        content: text,
        parent_id: parentId,
        post_id: post.value.id,
        created_at: new Date().toISOString(),
      }
      // 乐观更新：立刻显示
      comments.value = [...comments.value, reply]
      if (post.value) post.value.comment_count = comments.value.length
      try { sessionStorage.setItem(`comment_count_${route.params.id}`, comments.value.length) } catch {}
      replyContent.value = ''
      replyTo.value = null
      // 后台从数据库同步最新列表
      loadComments()
    } else {
      alert(res.message || '发送失败')
    }
  } catch { alert('网络错误') }
  finally { replySubmitting.value = false }
}

onMounted(async () => {
  await loadPost()
  await loadComments()
})
</script>
