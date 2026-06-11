<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">社区</h1>
            <p class="mt-2 text-sm leading-6 text-surface-500">交流面经、讨论技术话题、分享求职经验。</p>
          </div>
          <router-link to="/community/create" class="btn-primary">
            <iconify-icon icon="mdi:plus"></iconify-icon>
            发布帖子
          </router-link>
        </div>
      </div>

      <!-- 三列骨架 -->
      <div class="layout-shell mt-8">
        <!-- ═══════════ 左侧栏 ═══════════ -->
        <aside class="layout-sidebar flex flex-col gap-4">
          <!-- 社区频道 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">社区频道</p>
            <div class="mt-3 flex flex-col gap-2.5">
              <button
                v-for="cat in categoryNav"
                :key="cat.id"
                class="rounded-[18px] border px-4 py-3 text-left transition-colors"
                :class="activeCategory === cat.id ? 'border-primary-200 bg-primary-50/60' : 'border-surface-200 bg-white hover:border-surface-300'"
                @click="activeCategory = cat.id; page = 1; loadPosts()"
              >
                <span class="block text-sm font-semibold text-surface-900">{{ cat.name }}</span>
                <span class="mt-1 block text-xs leading-5 text-surface-500">{{ cat.desc }}</span>
              </button>
            </div>
          </div>

          <!-- 操作层 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">操作</p>
            <div class="mt-3 flex flex-col gap-3">
              <div class="relative">
                <input
                  v-model="searchKeyword"
                  class="input-field pl-9 pr-3 py-2 text-sm"
                  placeholder="搜索帖子..."
                  @keyup.enter="page = 1; loadPosts()"
                />
                <iconify-icon icon="mdi:magnify" class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-surface-400"></iconify-icon>
              </div>
              <div class="flex gap-2">
                <button
                  class="flex-1 rounded-full px-3 py-2 text-xs font-medium transition-colors"
                  :class="sortBy === 'latest' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                  @click="sortBy = 'latest'; page = 1; loadPosts()"
                >
                  最新
                </button>
                <button
                  class="flex-1 rounded-full px-3 py-2 text-xs font-medium transition-colors"
                  :class="sortBy === 'hot' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                  @click="sortBy = 'hot'; page = 1; loadPosts()"
                >
                  热门
                </button>
              </div>
              <button
                class="rounded-[14px] px-4 py-2.5 text-center text-xs font-bold transition-colors w-full"
                :class="myPostsMode ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-600 hover:bg-primary-100'"
                @click="toggleMyPosts"
              >
                <iconify-icon icon="mdi:account-circle-outline" class="mr-1"></iconify-icon>
                {{ myPostsMode ? '查看全部' : '我的帖子' }}
              </button>
            </div>
          </div>
        </aside>

        <!-- ═══════════ 主内容区 ═══════════ -->
        <div class="min-w-0">
          <!-- 使命区 -->
          <section class="lead-panel">
            <h3 class="text-xl font-bold text-surface-900">{{ myPostsMode ? '我的帖子' : '社区精选' }}</h3>
            <p class="mt-1 text-sm leading-6 text-surface-500">{{ myPostsMode ? `以下是 ${auth.displayName || '你'} 发布的所有帖子。` : '高互动、高收藏的优质内容优先展示，帮助你快速找到有价值的信息。' }}</p>
            <div v-if="!myPostsMode" class="mt-4 grid gap-3 md:grid-cols-2">
              <div class="rounded-[20px] border border-surface-200 bg-white/80 px-4 py-4">
                <h4 class="text-sm font-semibold text-surface-900">精选帖子</h4>
                <p class="mt-1 text-xs leading-6 text-surface-500">
                  浏览近期最受关注的面经、讨论和求职分享，快速获取高质量信息。
                </p>
              </div>
              <div class="rounded-[20px] border border-surface-200 bg-white/80 px-4 py-4">
                <h4 class="text-sm font-semibold text-surface-900">发帖动机</h4>
                <p class="mt-1 text-xs leading-6 text-surface-500">
                  分享你的面试经历或技术心得，帮助更多同学少走弯路。
                </p>
              </div>
            </div>
          </section>

          <!-- 控制区 -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in categoryPills"
                :key="c.id"
                class="rounded-full px-3.5 py-2 text-xs font-medium transition-colors"
                :class="activeCategory === c.id ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                @click="activeCategory = c.id; page = 1; loadPosts()"
              >
                {{ c.name }}
              </button>
            </div>
            <span class="rounded-[14px] px-3.5 py-2 text-xs font-bold" :class="myPostsMode ? 'bg-rose-50 text-rose-600' : 'bg-primary-50 text-primary-600'">
              {{ myPostsMode ? `我的帖子 ${total} 篇` : `本周新增 ${total} 帖` }}
            </span>
          </div>

          <!-- 帖子列表 -->
          <section class="mt-4">
            <div v-if="loading" class="py-16 text-center">
              <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
              <p class="mt-3 text-sm text-surface-500">加载中...</p>
            </div>

            <div v-else-if="!posts.length" class="rounded-[28px] border border-surface-200 bg-white px-6 py-20 text-center">
              <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-50 text-surface-400">
                <iconify-icon :icon="myPostsMode ? 'mdi:account-edit-outline' : 'mdi:forum-outline'" class="text-4xl"></iconify-icon>
              </div>
              <h2 class="mt-5 text-xl font-bold text-surface-900">{{ myPostsMode ? '暂无我的帖子' : '暂无帖子' }}</h2>
              <p class="mt-2 text-sm leading-6 text-surface-500">{{ myPostsMode ? '你还没有发布过帖子。' : '成为第一个发帖的人吧。' }}</p>
              <router-link to="/community/create" class="btn-primary mt-5 inline-flex">去发布</router-link>
            </div>

            <div v-else class="flex flex-col gap-3">
              <article
                v-for="(post, i) in posts"
                :key="post.id"
                class="rounded-[20px] border border-surface-200 bg-white px-5 py-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md cursor-pointer"
                @click="$router.push(`/community/${post.id}`)"
              >
                <div class="flex items-start justify-between gap-4">
                  <div class="flex-1 min-w-0">
                    <!-- 标签行 -->
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span v-if="post.is_pinned" class="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-600">置顶</span>
                      <span v-if="post.is_essence || i === 0" class="rounded-full bg-accent-50 px-2 py-0.5 text-xs font-medium text-accent-600">精选</span>
                      <span class="info-tag">{{ post.category_name }}</span>
                    </div>
                    <!-- 标题 -->
                    <h4 class="mt-2 text-base font-semibold text-surface-900 leading-snug">{{ post.title }}</h4>
                    <!-- 摘要 -->
                    <p v-if="post.summary || post.content_preview" class="mt-2 text-sm leading-6 text-surface-500 line-clamp-2">
                      {{ post.summary || post.content_preview }}
                    </p>
                    <!-- 元信息 -->
                    <div class="mt-3 flex items-center gap-3">
                      <div class="flex items-center gap-2">
                        <div class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white" style="background: linear-gradient(135deg, #2d61f3, #0f7e77);">
                          {{ (post.author_name || '匿')[0] }}
                        </div>
                        <span class="text-xs text-surface-500">{{ post.author_name || '匿名' }}</span>
                      </div>
                      <span class="text-xs text-surface-400">{{ formatTime(post.created_at) }}</span>
                    </div>
                  </div>
                  <!-- 互动数据 -->
                  <div class="flex items-center gap-4 shrink-0 text-xs text-surface-500">
                    <span class="flex items-center gap-1">
                      <iconify-icon icon="mdi:eye-outline" class="text-sm"></iconify-icon>
                      {{ post.view_count || 0 }}
                    </span>
                    <span class="flex items-center gap-1" :class="{ 'text-primary-600': post.is_liked }">
                      <iconify-icon :icon="post.is_liked ? 'mdi:heart' : 'mdi:heart-outline'" class="text-sm"></iconify-icon>
                      {{ post.like_count || 0 }}
                    </span>
                    <span class="flex items-center gap-1">
                      <iconify-icon icon="mdi:comment-outline" class="text-sm"></iconify-icon>
                      {{ post.comment_count || 0 }}
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- 分页 -->
          <div v-if="total > 20" class="mt-8 flex items-center justify-center gap-3">
            <button class="btn-secondary px-3 py-2 text-sm" :disabled="page <= 1" @click="page--; loadPosts()">上一页</button>
            <span class="text-sm text-surface-500">第 {{ page }} / {{ Math.ceil(total / 20) }} 页</span>
            <button class="btn-secondary px-3 py-2 text-sm" :disabled="page >= Math.ceil(total / 20)" @click="page++; loadPosts()">下一页</button>
          </div>
        </div>

        <!-- ═══════════ 右侧栏 ═══════════ -->
        <aside class="layout-sidebar flex flex-col gap-4">
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <h4 class="text-sm font-semibold text-surface-900">今日话题</h4>
            <p class="mt-1 text-xs leading-5 text-surface-500">热门榜单和精选内容每日更新，来看看大家最近都在关注什么。</p>
          </div>

          <!-- 热帖榜 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <h4 class="text-sm font-semibold text-surface-900">热帖榜</h4>
            <div class="mt-3 flex flex-col gap-2.5">
              <div v-if="!hotPosts.length" class="text-xs text-surface-400">暂无数据</div>
              <div
                v-for="(hp, i) in hotPosts"
                :key="hp.id"
                class="flex items-center gap-3 rounded-[18px] border border-surface-200 bg-surface-50 px-3.5 py-3 cursor-pointer transition-colors hover:border-primary-200"
                @click="$router.push(`/community/${hp.id}`)"
              >
                <span class="flex h-7 w-7 items-center justify-center rounded-[10px] text-xs font-extrabold text-primary-600 bg-primary-50 shrink-0">
                  {{ i + 1 }}
                </span>
                <span class="text-sm text-surface-700 truncate">{{ hp.title }}</span>
                <span class="text-xs text-surface-400 shrink-0 ml-auto">{{ hp.view_count || 0 }}</span>
              </div>
            </div>
          </div>

          <!-- 发布提示 -->
          <div class="rounded-[20px] border border-surface-200 bg-white px-5 py-5">
            <h4 class="text-sm font-semibold text-surface-900">发布提示</h4>
            <p class="mt-1 text-xs leading-5 text-surface-500">
              建议发帖模板：岗位背景、面试轮次、问题列表、自己的复盘和建议，这样更容易形成高质量内容。
            </p>
            <router-link to="/community/create" class="btn-primary mt-3 inline-flex w-full justify-center text-sm">发布帖子</router-link>
          </div>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import { listCategories, listPosts } from '@/api/community'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const loading = ref(false)
const rawPosts = ref([])       // 原始帖子列表
const posts = ref([])          // 展示用（可能经过"我的帖子"过滤）
const hotPosts = ref([])
const total = ref(0)
const page = ref(1)
const activeCategory = ref(null)
const sortBy = ref('latest')
const searchKeyword = ref('')
const categoryList = ref([])
const myPostsMode = ref(false)
const originalTotal = ref(0)

const toggleMyPosts = () => {
  myPostsMode.value = !myPostsMode.value
  page.value = 1
  applyMyPostsFilter()
}

const applyMyPostsFilter = () => {
  if (myPostsMode.value && auth.displayName) {
    posts.value = rawPosts.value.filter(p => p.author_name === auth.displayName)
    total.value = posts.value.length
  } else {
    posts.value = rawPosts.value
    total.value = originalTotal.value
  }
}

const categoryNav = computed(() => {
  if (!categoryList.value.length) return [
    { id: null, name: '全部', desc: '默认混合面经、讨论、求助、岗位观察四种内容。' },
  ]
  return categoryList.value.map((c, i) => ({
    ...c,
    desc: descForCategory(c.name, i),
  }))
})

const categoryPills = computed(() => {
  return categoryList.value
})

const descForCategory = (name, i) => {
  const descs = [
    '默认混合面经、讨论、求助、岗位观察四种内容。',
    '适合沉淀真实流程和问答复盘。',
    '偏知识问题和项目延伸讨论。',
    '求职困惑、offer 比较和行业观察。',
  ]
  return descs[i] || '社区内容频道。'
}

const loadCategories = async () => {
  try {
    const res = await listCategories()
    if (res.code === 0 && res.data) {
      categoryList.value = [{ id: null, name: '全部' }, ...res.data]
    }
  } catch {
    categoryList.value = [{ id: null, name: '全部' }]
  }
}

const loadPosts = async () => {
  loading.value = true
  try {
    const params = { page: page.value, size: 20, sort: sortBy.value }
    if (activeCategory.value) params.category_id = activeCategory.value
    if (searchKeyword.value.trim()) params.keyword = searchKeyword.value.trim()

    const res = await listPosts(params)
    if (res.code === 0 && res.data) {
      const items = (res.data.items || []).map(p => {
        const cached = sessionStorage.getItem(`comment_count_${p.id}`)
        if (cached !== null) {
          return { ...p, comment_count: parseInt(cached, 10) }
        }
        return p
      })
      rawPosts.value = items
      originalTotal.value = res.data.total || 0
      if (myPostsMode.value && auth.displayName) {
        posts.value = items.filter(p => p.author_name === auth.displayName)
        total.value = posts.value.length
      } else {
        posts.value = items
        total.value = originalTotal.value
      }
    }
  } catch {
    rawPosts.value = []
    posts.value = []
  } finally {
    loading.value = false
  }
}

const loadHotPosts = async () => {
  try {
    const res = await listPosts({ page: 1, size: 5, sort: 'hot' })
    if (res.code === 0 && res.data) {
      hotPosts.value = (res.data.items || []).slice(0, 5)
    }
  } catch { hotPosts.value = [] }
}

const formatTime = (t) => {
  if (!t) return ''
  const d = new Date(t)
  const now = new Date()
  const diff = now - d
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`
  return t.slice(0, 10)
}

let searchTimer = null
watch(searchKeyword, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { page.value = 1; loadPosts() }, 300)
})

onMounted(async () => {
  await loadCategories()
  await Promise.all([loadPosts(), loadHotPosts()])
})
</script>

