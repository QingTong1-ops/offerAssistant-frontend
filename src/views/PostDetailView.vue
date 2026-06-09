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
              {{ comments.length }} 条评论
            </span>
          </div>
        </article>

        <!-- 评论区 -->
        <section class="mt-12 max-w-3xl animate-fade-up opacity-0 stagger-3">
          <h2 class="text-xl font-bold text-surface-900">评论 ({{ comments.length }})</h2>

          <!-- 评论输入 -->
          <div class="mt-5">
            <textarea v-model="newComment" class="textarea-field" placeholder="写下你的评论..." rows="3" :disabled="commentSubmitting"></textarea>
            <div class="mt-3 flex justify-end">
              <button class="btn-primary px-4 py-2 text-sm" :disabled="!newComment.trim() || commentSubmitting" @click="handleComment">
                <iconify-icon v-if="commentSubmitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
                {{ commentSubmitting ? '发送中...' : '发表评论' }}
              </button>
            </div>
          </div>

          <!-- 评论列表 -->
          <div class="mt-8 space-y-0">
            <div v-if="!commentTree.length" class="py-8 text-center">
              <p class="text-sm text-surface-500">暂无评论，来说两句吧。</p>
            </div>
            <div v-for="item in commentTree" :key="item.id" class="py-4" style="border-top: 1px solid rgba(221, 227, 236, 0.5);">
              <div class="flex gap-3">
                <img :src="item.avatar || defaultAvatar" class="h-8 w-8 rounded-full object-cover" alt="">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-semibold text-surface-900">{{ item.user_name }}</span>
                    <span class="text-xs text-surface-400">{{ item.created_at?.slice(0, 10) }}</span>
                  </div>
                  <p class="mt-1 text-sm leading-7 text-surface-700">{{ item.content }}</p>
                  <button class="mt-1 text-xs text-surface-400 hover:text-primary-600 transition-colors" @click="replyTo = replyTo?.id === item.id ? null : item">
                    回复
                  </button>

                  <!-- 回复输入框 -->
                  <div v-if="replyTo?.id === item.id" class="mt-3">
                    <textarea v-model="replyContent" class="textarea-field !min-h-[80px]" placeholder="回复 {{ item.user_name }}..." rows="2"></textarea>
                    <div class="mt-2 flex gap-2">
                      <button class="btn-primary px-3 py-1.5 text-xs" :disabled="!replyContent.trim()" @click="handleReply(item.id)">发送</button>
                      <button class="btn-secondary px-3 py-1.5 text-xs" @click="replyTo = null; replyContent = ''">取消</button>
                    </div>
                  </div>

                  <!-- 嵌套回复 -->
                  <div v-if="item.replies?.length" class="mt-3 space-y-3 pl-4" style="border-left: 2px solid rgba(49, 95, 214, 0.15);">
                    <div v-for="reply in item.replies" :key="reply.id" class="flex gap-2">
                      <img :src="reply.avatar || defaultAvatar" class="h-6 w-6 rounded-full object-cover" alt="">
                      <div>
                        <div class="flex items-center gap-2">
                          <span class="text-sm font-semibold text-surface-900">{{ reply.user_name }}</span>
                          <span class="text-xs text-surface-400">{{ reply.created_at?.slice(0, 10) }}</span>
                        </div>
                        <p class="mt-1 text-sm leading-6 text-surface-700">{{ reply.content }}</p>
                      </div>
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
import { useRoute } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import { getPost, toggleLike, createComment, listComments } from '@/api/community'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()

const loading = ref(true)
const post = ref(null)
const comments = ref([])
const newComment = ref('')
const commentSubmitting = ref(false)
const replyTo = ref(null)
const replyContent = ref('')

const defaultAvatar = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect fill="%23315FD6" width="32" height="32" rx="16"/><text x="16" y="21" text-anchor="middle" fill="white" font-size="14" font-family="sans-serif">?</text></svg>`)

const commentTree = computed(() => {
  const list = comments.value || []
  const roots = list.filter(c => !c.parent_id)
  const replies = list.filter(c => c.parent_id)
  return roots.map(r => ({
    ...r,
    replies: replies.filter(re => re.parent_id === r.id),
  }))
})

const loadPost = async () => {
  loading.value = true
  try {
    const id = route.params.id
    const res = await getPost(id)
    if (res.code === 0 && res.data) {
      post.value = res.data
    }
  } catch {
    post.value = null
  } finally {
    loading.value = false
  }
}

const loadComments = async () => {
  try {
    const res = await listComments(route.params.id, { page: 1, size: 100 })
    if (res.code === 0 && res.data) {
      comments.value = res.data.items || []
    }
  } catch {
    comments.value = []
  }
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

const handleComment = async () => {
  if (!newComment.value.trim()) return
  commentSubmitting.value = true
  try {
    const res = await createComment(post.value.id, { content: newComment.value })
    if (res.code === 0) {
      newComment.value = ''
      await loadComments()
    }
  } catch {} finally {
    commentSubmitting.value = false
  }
}

const handleReply = async (parentId) => {
  if (!replyContent.value.trim()) return
  try {
    const res = await createComment(post.value.id, {
      content: replyContent.value,
      parent_id: parentId,
    })
    if (res.code === 0) {
      replyContent.value = ''
      replyTo.value = null
      await loadComments()
    }
  } catch {}
}

onMounted(async () => {
  await loadPost()
  await loadComments()
})
</script>
