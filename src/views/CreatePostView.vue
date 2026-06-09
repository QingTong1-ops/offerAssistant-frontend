<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div class="animate-fade-up opacity-0">
        <router-link to="/community" class="inline-flex items-center gap-1 text-sm text-surface-500 hover:text-primary-700 transition-colors">
          <iconify-icon icon="mdi:arrow-left"></iconify-icon>
          返回社区
        </router-link>
        <h1 class="mt-6 text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">发布帖子</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">分享你的面试经验、技术见解或求职心得。</p>
      </div>

      <section class="mt-8 max-w-2xl animate-fade-up opacity-0 stagger-2">
        <div class="rounded-[28px] bg-white px-6 py-6 md:px-8 md:py-8" style="border: 1px solid rgba(221, 227, 236, 0.6);">
          <div class="space-y-5">
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">分类</label>
              <select v-model="form.category_id" class="select-field">
                <option value="">请选择分类</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">标题</label>
              <input v-model="form.title" class="input-field" placeholder="请输入帖子标题（2-100 字）" maxlength="100">
            </div>
            <div>
              <label class="mb-2 block text-sm font-medium text-surface-700">正文</label>
              <textarea v-model="form.content" class="textarea-field !min-h-[240px]" placeholder="分享你的内容..." maxlength="10000"></textarea>
              <p class="mt-1 text-xs text-surface-400 text-right">{{ form.content.length }}/10000</p>
            </div>
            <div class="flex gap-3">
              <button
                class="btn-primary"
                :disabled="submitting || !form.category_id || !form.title.trim() || !form.content.trim()"
                @click="handleSubmit"
              >
                <iconify-icon v-if="submitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
                {{ submitting ? '发布中...' : '发布帖子' }}
              </button>
              <router-link to="/community" class="btn-secondary">取消</router-link>
            </div>
            <p v-if="errMsg" class="text-sm text-rose-600">{{ errMsg }}</p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import { listCategories, createPost } from '@/api/community'

const router = useRouter()

const categories = ref([])
const submitting = ref(false)
const errMsg = ref('')

const form = reactive({
  category_id: '',
  title: '',
  content: '',
})

const loadCategories = async () => {
  try {
    const res = await listCategories()
    if (res.code === 0 && res.data) {
      categories.value = res.data
    }
  } catch {}
}

const handleSubmit = async () => {
  if (!form.category_id || !form.title.trim() || !form.content.trim()) return
  submitting.value = true
  errMsg.value = ''
  try {
    const res = await createPost({
      category_id: form.category_id,
      title: form.title.trim(),
      content: form.content.trim(),
    })
    if (res.code === 0) {
      router.push('/community')
    } else {
      errMsg.value = res.message || '发布失败'
    }
  } catch (e) {
    errMsg.value = e.response?.data?.detail || '发布失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}

onMounted(() => loadCategories())
</script>
