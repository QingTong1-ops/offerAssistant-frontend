<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <!-- Hero header -->
      <div class="overflow-hidden rounded-[32px] border border-surface-200 bg-white px-6 py-8 md:px-10 md:py-10" style="box-shadow: 0 1px 3px rgba(15,23,42,0.03), 0 8px 24px rgba(15,23,42,0.04);">
        <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div class="eyebrow mb-3">求职社区</div>
            <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">面经 · 互助 · 成长</h1>
            <p class="mt-3 max-w-lg text-sm leading-6 text-surface-500">
              与 {{ mockTotalUsers }} 位求职同行交流面试经验，分享 offer 喜悦，互助攻克求职难关。
            </p>
          </div>
          <button class="btn-primary self-start md:self-auto" @click="showCreateDialog = true">
            <Icon icon="mdi:plus" class="text-lg" />
            发布帖子
          </button>
        </div>
        <!-- Stats strip -->
        <div class="mt-8 flex gap-6 text-sm">
          <div><span class="font-bold text-surface-900">{{ mockTotalPosts }}</span> <span class="text-surface-500">篇帖子</span></div>
          <div><span class="font-bold text-surface-900">{{ mockTotalUsers }}</span> <span class="text-surface-500">位同行</span></div>
          <div><span class="font-bold text-surface-900">4</span> <span class="text-surface-500">个话题</span></div>
        </div>
      </div>

      <!-- Category tabs -->
      <div class="mt-8 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          @click="currentCategory = null; loadPosts(1)"
          :class="[
            'shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-300',
            !currentCategory
              ? 'bg-surface-900 text-white shadow-md'
              : 'bg-surface-50 text-surface-600 hover:bg-surface-200 hover:text-surface-800'
          ]"
        >
          全部
        </button>
        <button
          v-for="cat in categoryList"
          :key="cat.id"
          @click="currentCategory = cat.id; loadPosts(1)"
          :class="[
            'shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-300',
            currentCategory === cat.id
              ? 'bg-surface-900 text-white shadow-md'
              : 'bg-surface-50 text-surface-600 hover:bg-surface-200 hover:text-surface-800'
          ]"
        >
          <Icon :icon="cat.icon" class="text-base" />
          {{ cat.name }}
        </button>
      </div>

      <!-- Sort + Search bar -->
      <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center rounded-2xl bg-surface-100 p-1">
          <button
            @click="sort = 'latest'; loadPosts(1)"
            :class="['inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200', sort === 'latest' ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700']"
          >
            <Icon icon="mdi:clock-outline" class="text-base" />最新
          </button>
          <button
            @click="sort = 'hot'; loadPosts(1)"
            :class="['inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200', sort === 'hot' ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700']"
          >
            <Icon icon="mdi:fire" class="text-base" />最热
          </button>
        </div>
        <div class="relative w-full sm:w-72">
          <input
            v-model="keyword"
            @keyup.enter="loadPosts(1)"
            @input="debounceSearch"
            type="text"
            placeholder="搜索帖子标题..."
            class="input-field pl-11"
          />
          <Icon icon="mdi:magnify" class="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" />
        </div>
      </div>

      <!-- Post list -->
      <section class="mt-6 space-y-3">
        <!-- Loading skeleton -->
        <template v-if="loading">
          <div v-for="n in 5" :key="'s'+n" class="surface-panel animate-pulse px-6 py-5">
            <div class="flex items-start gap-4">
              <div class="h-10 w-10 shrink-0 rounded-full bg-surface-200"></div>
              <div class="flex-1 space-y-3">
                <div class="h-5 w-3/4 rounded bg-surface-200"></div>
                <div class="flex gap-3">
                  <div class="h-3 w-16 rounded bg-surface-100"></div>
                  <div class="h-3 w-12 rounded bg-surface-100"></div>
                  <div class="h-3 w-24 rounded bg-surface-100"></div>
                </div>
                <div class="h-3 w-full rounded bg-surface-100"></div>
                <div class="flex gap-5">
                  <div class="h-4 w-10 rounded bg-surface-100"></div>
                  <div class="h-4 w-10 rounded bg-surface-100"></div>
                  <div class="h-4 w-10 rounded bg-surface-100"></div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- Empty state -->
        <div v-else-if="!posts.length" class="tonal-section px-6 py-16 text-center md:px-10 md:py-24">
          <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-surface-100">
            <Icon icon="mdi:post-outline" class="text-5xl text-surface-300" />
          </div>
          <h2 class="mt-6 text-lg font-bold text-surface-800">还没有帖子</h2>
          <p class="mt-2 text-sm text-surface-500">成为社区的第一个发帖人，分享你的求职心得</p>
          <button class="btn-primary mt-6" @click="showCreateDialog = true">
            <Icon icon="mdi:plus" class="text-lg" />发布第一篇帖子
          </button>
        </div>

        <!-- Pinned posts -->
        <template v-for="post in pinnedPosts" :key="'p'+post.id">
          <article
            @click="openPostDetail(post)"
            class="surface-panel cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lift"
            style="border-left: 3px solid #e03131;"
          >
            <div class="flex items-start gap-4 px-6 py-5">
              <img :src="getAvatar(post.author_name, post.author_avatar)" class="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm" alt="" />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">
                    <Icon icon="mdi:pin" class="text-[10px]" />置顶
                  </span>
                  <span v-if="post.is_essence" class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-600">
                    <Icon icon="mdi:diamond" class="text-[10px]" />精华
                  </span>
                  <h3 class="text-base font-semibold text-surface-900 line-clamp-1">{{ post.title }}</h3>
                </div>
                <p class="mt-1.5 text-xs leading-5 text-surface-500 line-clamp-1">{{ post.content_preview }}</p>
                <div class="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-surface-400">
                  <span class="inline-flex items-center gap-1"><Icon icon="mdi:account-outline" class="text-sm" />{{ post.author_name }}</span>
                  <span class="inline-flex items-center gap-1 rounded-full bg-surface-100 px-2 py-0.5 text-xs text-surface-600">{{ post.category_name }}</span>
                  <span>{{ formatTime(post.created_at) }}</span>
                  <span class="ml-auto inline-flex items-center gap-4 text-sm">
                    <span class="inline-flex items-center gap-1" :class="{ 'text-primary-600': post.is_liked }"><Icon :icon="post.is_liked ? 'mdi:thumb-up' : 'mdi:thumb-up-outline'" />{{ post.like_count }}</span>
                    <span class="inline-flex items-center gap-1"><Icon icon="mdi:comment-outline" />{{ post.comment_count }}</span>
                  </span>
                </div>
              </div>
            </div>
          </article>
        </template>

        <!-- Normal posts -->
        <template v-for="post in normalPosts" :key="post.id">
          <article
            @click="openPostDetail(post)"
            class="surface-panel cursor-pointer transition-all duration-300 hover:shadow-lift hover:-translate-y-0.5"
          >
            <div class="flex items-start gap-4 px-6 py-5">
              <img :src="getAvatar(post.author_name, post.author_avatar)" class="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm" alt="" />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span v-if="post.is_essence" class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-600">
                    <Icon icon="mdi:diamond" class="text-[10px]" />精华
                  </span>
                  <h3 class="text-base font-semibold text-surface-900 line-clamp-1">{{ post.title }}</h3>
                </div>
                <p class="mt-1.5 text-xs leading-5 text-surface-500 line-clamp-2">{{ post.content_preview }}</p>
                <div class="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-surface-400">
                  <span class="inline-flex items-center gap-1"><Icon icon="mdi:account-outline" class="text-sm" />{{ post.author_name }}</span>
                  <span class="inline-flex items-center gap-1 rounded-full bg-surface-100 px-2 py-0.5 text-xs text-surface-600">{{ post.category_name }}</span>
                  <span>{{ formatTime(post.created_at) }}</span>
                  <span class="ml-auto inline-flex items-center gap-4 text-sm">
                    <span class="inline-flex items-center gap-1" :class="{ 'text-primary-600': post.is_liked }"><Icon :icon="post.is_liked ? 'mdi:thumb-up' : 'mdi:thumb-up-outline'" />{{ post.like_count }}</span>
                    <span class="inline-flex items-center gap-1"><Icon icon="mdi:comment-outline" />{{ post.comment_count }}</span>
                  </span>
                </div>
              </div>
            </div>
          </article>
        </template>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-center gap-1 pt-8">
          <button :disabled="page <= 1" class="btn-secondary px-3 py-2 text-sm disabled:opacity-30" @click="loadPosts(page - 1)">
            <Icon icon="mdi:chevron-left" class="text-lg" />
          </button>
          <button
            v-for="p in visiblePages"
            :key="p"
            @click="loadPosts(p)"
            :class="['rounded-xl px-3.5 py-2 text-sm font-medium transition-all', p === page ? 'bg-surface-900 text-white shadow-sm' : 'text-surface-600 hover:bg-surface-100']"
          >
            {{ p }}
          </button>
          <button :disabled="page >= totalPages" class="btn-secondary px-3 py-2 text-sm disabled:opacity-30" @click="loadPosts(page + 1)">
            <Icon icon="mdi:chevron-right" class="text-lg" />
          </button>
        </div>
      </section>
    </main>

    <!-- ═══ Create Post Dialog ═══ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCreateDialog" class="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto pt-[8vh] pb-10">
          <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" @click="showCreateDialog = false"></div>
          <div class="relative mx-4 w-full max-w-xl rounded-[32px] bg-white p-6 shadow-lift md:p-10">
            <button class="absolute right-5 top-5 rounded-full p-1.5 text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600" @click="showCreateDialog = false">
              <Icon icon="mdi:close" class="text-2xl" />
            </button>

            <div class="mb-1">
              <div class="eyebrow">分享你的经验</div>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">发布帖子</h2>
            </div>

            <form class="mt-6 space-y-5" @submit.prevent="handleCreatePost">
              <!-- Category selector -->
              <div>
                <label class="mb-2.5 block text-sm font-semibold text-surface-700">选择话题</label>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    v-for="cat in categoryList"
                    :key="cat.id"
                    type="button"
                    @click="createForm.category_id = cat.id"
                    :class="[
                      'inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition-all duration-200',
                      createForm.category_id === cat.id
                        ? 'border-primary-400 bg-primary-50 text-primary-700 shadow-sm'
                        : 'border-surface-200 bg-surface-50 text-surface-600 hover:border-surface-300 hover:bg-surface-100'
                    ]"
                  >
                    <Icon :icon="cat.icon" class="text-lg" :class="createForm.category_id === cat.id ? 'text-primary-600' : 'text-surface-400'" />
                    {{ cat.name }}
                  </button>
                </div>
              </div>

              <div>
                <label class="mb-2.5 block text-sm font-semibold text-surface-700">
                  标题
                  <span class="ml-2 text-xs font-normal text-surface-400">{{ createForm.title.length }}/100</span>
                </label>
                <input v-model="createForm.title" type="text" class="input-field" placeholder="一句话概括你想分享的内容..." maxlength="100" required />
              </div>

              <div>
                <label class="mb-2.5 block text-sm font-semibold text-surface-700">
                  正文
                  <span class="ml-2 text-xs font-normal text-surface-400">{{ createForm.content.length }}/10000</span>
                </label>
                <textarea v-model="createForm.content" class="textarea-field" rows="6" placeholder="详细分享你的面试经历、学习心得或求职想法..." required></textarea>
              </div>

              <div class="flex justify-end gap-3 pt-3">
                <button type="button" class="btn-secondary" @click="showCreateDialog = false">取消</button>
                <button type="submit" class="btn-primary px-6" :disabled="submitting">
                  <Icon v-if="submitting" icon="mdi:loading" class="animate-spin text-lg" />
                  {{ submitting ? '发布中...' : '立即发布' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══ Post Detail Dialog ═══ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="detailPost" class="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto pt-[4vh] pb-10">
          <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" @click="closeDetail"></div>
          <div class="relative mx-4 w-full max-w-2xl rounded-[32px] bg-white shadow-lift md:min-h-[80vh] md:flex md:flex-col">
            <!-- Header -->
            <div class="shrink-0 rounded-t-[32px] border-b border-surface-200 bg-surface-50/60 px-6 py-4 md:px-8">
              <div class="flex items-center justify-between">
                <span class="info-tag">{{ detailPost.category_name }}</span>
                <button class="rounded-full p-1.5 text-surface-400 transition-colors hover:bg-surface-200 hover:text-surface-600" @click="closeDetail">
                  <Icon icon="mdi:close" class="text-2xl" />
                </button>
              </div>
            </div>

            <!-- Scrollable body -->
            <div class="flex-1 overflow-y-auto px-6 py-6 md:px-8">
              <h2 class="text-xl font-bold text-surface-900 md:text-2xl" style="letter-spacing: -0.02em;">{{ detailPost.title }}</h2>

              <div class="mt-4 flex items-center gap-3">
                <img :src="getAvatar(detailPost.author_name, detailPost.author_avatar)" class="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-sm" alt="" />
                <div>
                  <p class="text-sm font-semibold text-surface-900">{{ detailPost.author_name }}</p>
                  <p class="text-xs text-surface-400">{{ formatTime(detailPost.created_at) }} · {{ detailPost.view_count }} 次阅读</p>
                </div>
              </div>

              <div class="mt-6 text-sm leading-7 text-surface-700 whitespace-pre-wrap">{{ detailPost.content }}</div>

              <!-- Action bar -->
              <div class="mt-8 flex items-center gap-2 border-t border-b border-surface-100 py-4">
                <button @click="handleLike(detailPost)" class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95" :class="detailPost.is_liked ? 'bg-primary-50 text-primary-700' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'">
                  <Icon :icon="detailPost.is_liked ? 'mdi:thumb-up' : 'mdi:thumb-up-outline'" class="text-xl" />
                  赞 {{ detailPost.like_count || '' }}
                </button>
                <span class="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm text-surface-500">
                  <Icon icon="mdi:comment-outline" class="text-xl" />
                  评论 {{ detailPost.comment_count || '' }}
                </span>
              </div>

              <!-- Comments -->
              <div class="mt-6">
                <h3 class="text-base font-bold text-surface-900">全部评论 ({{ comments.length }})</h3>

                <div class="mt-4 flex gap-3">
                  <div class="h-9 w-9 shrink-0 rounded-full bg-primary-100 flex items-center justify-center">
                    <Icon icon="mdi:account" class="text-lg text-primary-600" />
                  </div>
                  <div class="flex-1">
                    <textarea v-model="commentText" class="input-field min-h-[52px] w-full resize-none text-sm" placeholder="写下你的评论..." rows="2"></textarea>
                    <div class="mt-2 flex justify-end">
                      <button class="btn-primary px-5 py-2 text-sm" :disabled="!commentText.trim() || submittingComment" @click="handleSubmitComment">
                        {{ submittingComment ? '发送中...' : '发表评论' }}
                      </button>
                    </div>
                  </div>
                </div>

                <div v-if="commentsLoading" class="mt-6 py-10 text-center">
                  <Icon icon="mdi:loading" class="animate-spin text-2xl text-primary-500" />
                </div>
                <div v-else-if="!comments.length" class="mt-8 py-10 text-center">
                  <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-100">
                    <Icon icon="mdi:chat-outline" class="text-3xl text-surface-300" />
                  </div>
                  <p class="mt-3 text-sm text-surface-400">暂无评论，抢个沙发吧</p>
                </div>
                <div v-else class="mt-6 divide-y divide-surface-100">
                  <div v-for="comment in comments" :key="comment.id" class="flex gap-3 py-4 first:pt-0">
                    <img :src="getAvatar(comment.user_name, comment.user_avatar)" class="h-8 w-8 shrink-0 rounded-full object-cover" alt="" />
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <span class="text-sm font-semibold text-surface-900">{{ comment.user_name }}</span>
                        <span class="text-xs text-surface-400">{{ formatTime(comment.created_at) }}</span>
                      </div>
                      <p class="mt-1.5 text-sm leading-6 text-surface-700">{{ comment.content }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import {
  getCategories, getPostList, getPostDetail,
  createPost, toggleLike, getCommentList, createComment,
} from '@/api/community'

// ─── State ───
const categories = ref([])
const currentCategory = ref(null)
const sort = ref('latest')
const keyword = ref('')
const page = ref(1)
const size = 20
const total = ref(0)
const posts = ref([])
const loading = ref(false)
const showCreateDialog = ref(false)
const submitting = ref(false)
const createForm = ref({ category_id: 1, title: '', content: '' })
const detailPost = ref(null)
const comments = ref([])
const commentText = ref('')
const submittingComment = ref(false)
const commentsLoading = ref(false)

const BASE_URL = 'http://localhost:8000'
const mockTotalPosts = '328'
const mockTotalUsers = '1,256'

// Category icons mapping
const categoryIcons = { '面经分享': 'mdi:school-outline', '求职互助': 'mdi:account-group-outline', '技术讨论': 'mdi:code-braces', '灌水闲聊': 'mdi:coffee-outline' }

const categoryList = computed(() =>
  categories.value.map(c => ({ ...c, icon: categoryIcons[c.name] || 'mdi:tag-outline' }))
)

const pinnedPosts = computed(() => posts.value.filter(p => p.is_pinned))
const normalPosts = computed(() => posts.value.filter(p => !p.is_pinned))

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / size)))

const visiblePages = computed(() => {
  const pages = []
  const tp = totalPages.value
  const cp = page.value
  let start = Math.max(1, cp - 2)
  let end = Math.min(tp, start + 4)
  if (end - start < 4) start = Math.max(1, end - 4)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

// ─── Helpers ───
function getAvatar(name, avatarUrl) {
  if (avatarUrl) return BASE_URL + avatarUrl
  const initial = encodeURIComponent(name?.[0] || '?')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect fill="%23315FD6" width="48" height="48" rx="24"/><text x="24" y="31" text-anchor="middle" fill="white" font-size="20" font-family="sans-serif">${initial}</text></svg>`
}

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const diff = now - d
  if (diff < 60_000) return '刚刚'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)} 天前`
  return d.toLocaleDateString('zh-CN')
}

const searchTimer = ref(null)
function debounceSearch() {
  clearTimeout(searchTimer.value)
  searchTimer.value = setTimeout(() => loadPosts(1), 400)
}

// ─── API ───
async function loadPosts(p = 1) {
  loading.value = true
  page.value = p
  try {
    const params = { page: p, size, sort: sort.value }
    if (currentCategory.value) params.category_id = currentCategory.value
    if (keyword.value.trim()) params.keyword = keyword.value.trim()
    const res = await getPostList(params)
    const items = (res.data?.items || []).map(post => ({
      ...post,
      content_preview: (post.content || '').slice(0, 150),
    }))
    posts.value = items
    total.value = res.data?.total || 0
  } catch { posts.value = []; total.value = 0 }
  finally { loading.value = false }
}

async function handleCreatePost() {
  submitting.value = true
  try {
    await createPost({ ...createForm.value })
    showCreateDialog.value = false
    createForm.value = { category_id: categories.value[0]?.id || 1, title: '', content: '' }
    loadPosts(1)
  } catch { /* silent */ }
  finally { submitting.value = false }
}

async function openPostDetail(post) {
  try {
    const res = await getPostDetail(post.id)
    detailPost.value = { ...(res.data || post), content_preview: undefined }
    if (post.is_liked) detailPost.value.is_liked = true
  } catch { detailPost.value = { ...post, content_preview: undefined } }
  loadComments(post.id)
}

function closeDetail() { detailPost.value = null; comments.value = []; commentText.value = '' }

async function handleLike(post) {
  try {
    const res = await toggleLike(post.id)
    post.is_liked = res.data?.liked ?? !post.is_liked
    post.like_count = res.data?.like_count ?? (post.is_liked ? post.like_count - 1 : post.like_count + 1)
  } catch { /* silent */ }
}

async function loadComments(postId) {
  commentsLoading.value = true
  try {
    const res = await getCommentList(postId, { page: 1, size: 50 })
    comments.value = res.data?.items || []
  } catch { comments.value = [] }
  finally { commentsLoading.value = false }
}

async function handleSubmitComment() {
  if (!commentText.value.trim() || !detailPost.value) return
  submittingComment.value = true
  try {
    await createComment(detailPost.value.id, { content: commentText.value.trim() })
    commentText.value = ''
    detailPost.value.comment_count++
    loadComments(detailPost.value.id)
  } catch { /* silent */ }
  finally { submittingComment.value = false }
}

onMounted(async () => {
  try {
    const res = await getCategories()
    categories.value = res.data || []
    if (!currentCategory.value && categories.value.length) createForm.value.category_id = categories.value[0].id
  } catch { /* use defaults */ }
  loadPosts(1)
})
</script>

<style scoped>
.modal-enter-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.modal-leave-active { transition: all 0.2s ease-in; }
.modal-enter-from { opacity: 0; }
.modal-enter-from > div:last-child { transform: scale(0.95) translateY(16px); }
.modal-leave-to { opacity: 0; }
.modal-leave-to > div:last-child { transform: scale(0.95) translateY(8px); }
</style>
