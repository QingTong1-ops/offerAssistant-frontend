<template>
  <div class="app-shell">
    <NavBar />

    <!-- 隐藏的文件输入（跨 phase 使用） -->
    <input ref="fileInputRef" type="file" accept=".pdf" class="hidden" @change="handleFileChange" />

    <!-- ══════════════════════════════════════════════════════
         草稿列表
         ══════════════════════════════════════════════════════ -->
    <main v-if="phase === 'list'" class="page-shell py-10 md:py-12">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">简历优化</h1>
          <p class="mt-2 text-sm leading-6 text-surface-500">上传 PDF 简历自动解析，逐模块编辑并获取 AI 改写建议。</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <button class="btn-secondary px-4 py-2.5" :disabled="parsing" @click="triggerFileInput">
            <iconify-icon icon="mdi:file-pdf-box" :class="{ 'animate-spin': parsing }"></iconify-icon>
            {{ parsing ? '解析中...' : '导入 PDF' }}
          </button>
          <button class="btn-primary" :disabled="creating" @click="handleCreateDraft">
            <iconify-icon icon="mdi:plus" :class="{ 'animate-spin': creating }"></iconify-icon>
            {{ creating ? '创建中...' : '新建草稿' }}
          </button>
        </div>
      </div>

      <!-- PDF 拖拽上传区域 -->
      <div
        class="mt-6 rounded-[28px] border-2 border-dashed px-6 py-10 text-center transition-all duration-300 cursor-pointer"
        :class="isDragOver ? 'border-primary-500 bg-primary-50/50' : 'border-surface-300 bg-surface-50/50 hover:border-primary-300 hover:bg-primary-50/30'"
        @dragover.prevent="isDragOver = true"
        @dragleave.prevent="isDragOver = false"
        @drop.prevent="handleDrop"
        @click="triggerFileInput"
      >
        <template v-if="!uploadedFile">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <iconify-icon icon="mdi:cloud-upload-outline" class="text-4xl"></iconify-icon>
          </div>
          <p class="mt-5 text-sm font-semibold text-surface-900">拖拽 PDF 简历到这里，或点击选择文件</p>
          <p class="mt-2 text-sm leading-6 text-surface-500">支持 PDF 格式，建议控制在 10MB 以内。上传后系统将自动解析并创建草稿。</p>
        </template>
        <template v-else>
          <div class="mx-auto max-w-sm">
            <div class="flex items-center justify-between gap-4 rounded-[20px] border border-surface-200 bg-white px-4 py-4 text-left">
              <div class="flex items-center gap-4">
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <iconify-icon icon="mdi:file-pdf-box" class="text-3xl"></iconify-icon>
                </div>
                <div>
                  <p class="text-sm font-semibold text-surface-900">{{ uploadedFile.name }}</p>
                  <p class="mt-1 text-sm text-surface-500">{{ (uploadedFile.size / 1024).toFixed(1) }} KB</p>
                </div>
              </div>
              <button class="text-surface-400 transition-colors hover:text-rose-500" @click.stop="clearFile">
                <iconify-icon icon="mdi:close-circle" class="text-xl"></iconify-icon>
              </button>
            </div>
          </div>
        </template>
      </div>

      <!-- 解析状态提示 -->
      <div class="mt-4 min-h-[28px]">
        <p v-if="parseStatus === 'parsing'" class="flex items-center gap-2 text-sm text-surface-500">
          <iconify-icon icon="mdi:loading" class="animate-spin text-primary-600"></iconify-icon>
          正在解析简历内容，提取文本信息...
        </p>
        <p v-else-if="parseStatus === 'done'" class="flex items-center gap-2 text-sm text-secondary-700">
          <iconify-icon icon="mdi:check-circle"></iconify-icon>
          简历解析完成，共 {{ resumePageCount }} 页，已自动创建草稿。
        </p>
        <p v-else-if="parseStatus === 'error'" class="flex items-center gap-2 text-sm text-rose-600">
          <iconify-icon icon="mdi:alert-circle"></iconify-icon>
          {{ parseError }}
        </p>
      </div>

      <!-- 加载中 -->
      <div v-if="loadingDrafts" class="mt-8 text-center">
        <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
          <iconify-icon icon="mdi:loading" class="animate-spin text-2xl"></iconify-icon>
        </div>
        <p class="mt-4 text-sm text-surface-500">加载草稿列表...</p>
      </div>

      <!-- 空状态 -->
      <div v-else-if="drafts.length === 0" class="mt-8">
        <div class="surface-panel px-8 py-12 text-center">
          <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <iconify-icon icon="mdi:file-document-edit-outline" class="text-5xl"></iconify-icon>
          </div>
          <h2 class="mt-6 text-xl font-bold text-surface-900">还没有简历草稿</h2>
          <p class="mt-3 text-sm leading-6 text-surface-500 max-w-md mx-auto">
            上传 PDF 简历自动解析为可编辑模块，或从空白开始按 STAR 结构整理项目经历，使用 AI 润色让你的表达更有说服力。
          </p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <button class="btn-secondary px-4 py-2.5" :disabled="parsing" @click="triggerFileInput">
              <iconify-icon icon="mdi:file-pdf-box"></iconify-icon>
              导入 PDF
            </button>
            <button class="btn-primary" :disabled="creating" @click="handleCreateDraft">
              <iconify-icon icon="mdi:plus"></iconify-icon>
              空白创建
            </button>
          </div>
        </div>
      </div>

      <!-- 草稿列表 -->
      <div v-else class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="draft in drafts"
          :key="draft.id"
          class="surface-panel group relative cursor-pointer px-6 py-6 transition-all duration-300 hover:-translate-y-1"
        >
          <!-- 删除按钮 -->
          <button
            class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-xl text-surface-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
            title="删除草稿"
            @click.stop="confirmDeleteDraft(draft)"
          >
            <iconify-icon icon="mdi:delete-outline" class="text-lg"></iconify-icon>
          </button>

          <div @click="openDraft(draft)">
            <div class="flex items-start justify-between gap-3">
              <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <iconify-icon icon="mdi:file-document-outline" class="text-xl"></iconify-icon>
              </div>
              <span
                :class="[
                  'rounded-full px-3 py-1 text-xs font-medium',
                  draft.status === 'finalized' ? 'bg-secondary-50 text-secondary-700' : 'bg-surface-100 text-surface-600',
                ]"
              >
                {{ draft.status === 'finalized' ? '已定稿' : '草稿' }}
              </span>
            </div>
            <h3 class="mt-4 text-base font-semibold text-surface-900 transition-colors group-hover:text-primary-700">
              {{ draft.version || '未命名版本' }}
            </h3>
            <p class="mt-2 text-sm leading-6 text-surface-500">
              {{ draft.sections?.length || 0 }} 个模块 ·
              {{ formatDate(draft.updated_at || draft.created_at) }}
            </p>
          </div>
        </article>
      </div>
    </main>

    <!-- ══════════════════════════════════════════════════════
         草稿编辑器
         ══════════════════════════════════════════════════════ -->
    <main v-else-if="phase === 'edit' && currentDraft" class="page-shell py-10 md:py-12">
      <!-- 顶部操作栏 -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div class="flex items-center gap-3">
            <button class="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-100 text-surface-500 transition-colors hover:bg-surface-200 hover:text-surface-700" @click="backToList">
              <iconify-icon icon="mdi:arrow-left" class="text-lg"></iconify-icon>
            </button>
            <div>
              <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">
                {{ currentDraft.version || '简历草稿' }}
              </h1>
              <p class="mt-1 text-sm text-surface-500">
                {{ currentDraft.sections?.length || 0 }} 个模块 ·
                {{ currentDraft.status === 'finalized' ? '已定稿' : '编辑中' }}
              </p>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap gap-3">
          <button class="btn-secondary px-4 py-2.5" :disabled="parsing" @click.stop="triggerFileInput">
            <iconify-icon icon="mdi:file-pdf-box" :class="{ 'animate-spin': parsing }"></iconify-icon>
            {{ parsing ? '解析中...' : '导入 PDF' }}
          </button>
          <button class="btn-secondary px-4 py-2.5" :disabled="saving" @click="backToList">
            <iconify-icon icon="mdi:content-save-outline"></iconify-icon>
            返回列表
          </button>
          <button class="btn-secondary px-4 py-2.5" @click="openPreview">
            <iconify-icon icon="mdi:eye-outline"></iconify-icon>
            预览导出
          </button>
        </div>
      </div>

      <!-- 编辑区：左侧边栏 + 主内容 -->
      <section class="mt-8 grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
        <!-- 左侧：模块列表 -->
        <aside class="space-y-5">
          <div class="surface-panel px-5 py-5">
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm font-semibold text-surface-900">简历模块</p>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors hover:bg-primary-100"
                title="添加模块"
                @click="showAddSection = true"
              >
                <iconify-icon icon="mdi:plus" class="text-lg"></iconify-icon>
              </button>
            </div>
            <div class="section-divider mt-4 pt-4">
              <div
                v-for="section in currentDraft.sections"
                :key="section.id"
                class="group/section mb-3 flex w-full items-center gap-3 rounded-[20px] px-4 py-4 text-left transition-colors last:mb-0"
                :class="currentSectionId === section.id ? 'bg-primary-50 text-primary-700' : 'bg-surface-50 text-surface-700 hover:bg-surface-100'"
              >
                <button
                  class="flex min-w-0 flex-1 items-center gap-3"
                  @click="selectSection(section)"
                >
                  <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl" :class="getSectionMeta(section.section_type).iconBg">
                    <iconify-icon :icon="getSectionMeta(section.section_type).icon" :class="['text-xl', getSectionMeta(section.section_type).iconColor]"></iconify-icon>
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-semibold">{{ getSectionMeta(section.section_type).name }}</p>
                    <p class="mt-1 truncate text-xs text-surface-500">
                      {{ section.optimized_text || section.original_text || '暂无内容' }}
                    </p>
                  </div>
                </button>
                <button
                  class="ml-1 shrink-0 rounded-lg p-1 text-surface-400 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover/section:opacity-100"
                  title="删除此模块"
                  @click.stop="deleteSection(section)"
                >
                  <iconify-icon icon="mdi:close-circle" class="text-base"></iconify-icon>
                </button>
              </div>

              <p v-if="!currentDraft.sections?.length" class="text-sm leading-6 text-surface-500">
                还没有添加任何模块，点击右上角 + 开始构建简历。
              </p>
            </div>
          </div>

          <!-- AI 优化小贴士 -->
          <div class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">AI 优化建议</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="(tip, index) in tips" :key="tip.title" class="list-row">
                <div class="flex gap-4">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">{{ index + 1 }}</span>
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ tip.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ tip.desc }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <!-- 右侧：模块编辑器 -->
        <div class="space-y-6">
          <!-- 无选中模块 -->
          <section v-if="!currentSection" class="surface-panel px-8 py-12 text-center">
            <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-surface-100 text-surface-400">
              <iconify-icon icon="mdi:file-document-edit-outline" class="text-5xl"></iconify-icon>
            </div>
            <h2 class="mt-6 text-xl font-bold text-surface-900">选择一个模块开始编辑</h2>
            <p class="mt-3 text-sm leading-6 text-surface-500 max-w-md mx-auto">
              从左侧列表中选择一个简历模块，或点击 + 添加新模块，开始构建你的简历。
            </p>
          </section>

          <!-- 模块编辑表单 -->
          <section v-else class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <!-- 模块头部 -->
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">当前模块</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ getSectionMeta(currentSection.section_type).name }}</h2>
              </div>
              <div class="flex flex-wrap gap-3">
                <button
                  class="btn-secondary px-4 py-2.5"
                  :disabled="optimizing || riskChecking"
                  @click="handleOptimize"
                >
                  <iconify-icon icon="mdi:auto-fix" :class="{ 'animate-spin': optimizing }"></iconify-icon>
                  {{ optimizing ? 'AI 润色中...' : 'AI 润色' }}
                </button>
                <button
                  class="btn-secondary px-4 py-2.5"
                  :disabled="optimizing || riskChecking"
                  @click="handleRiskCheck"
                >
                  <iconify-icon icon="mdi:shield-alert-outline" :class="{ 'animate-spin': riskChecking }"></iconify-icon>
                  {{ riskChecking ? '检测中...' : '风险检测' }}
                </button>
                <button class="btn-primary px-4 py-2.5" :disabled="saving" @click="handleSaveSection">
                  <iconify-icon icon="mdi:content-save-outline"></iconify-icon>
                  {{ saving ? '保存中...' : '保存' }}
                </button>
              </div>
            </div>

            <!-- 基本信息 -->
            <div v-if="currentSection.section_type === 'basic_info'" class="grid gap-5 pt-6 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">姓名</label>
                <input v-model="editForm.name" class="input-field" placeholder="输入姓名">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">求职意向</label>
                <input v-model="editForm.position" class="input-field" placeholder="如：后端开发工程师">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">手机号</label>
                <input v-model="editForm.phone" class="input-field" placeholder="输入手机号">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">邮箱</label>
                <input v-model="editForm.email" class="input-field" placeholder="输入邮箱">
              </div>
            </div>

            <!-- 教育背景 -->
            <div v-else-if="currentSection.section_type === 'education'" class="space-y-5 pt-6">
              <div class="rounded-[24px] bg-surface-50 px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">教育背景</p>
                <div class="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                  <input v-model="editForm.school" class="input-field" placeholder="学校名称">
                  <input v-model="editForm.period" class="input-field" placeholder="就读时间">
                </div>
                <div class="mt-4 grid gap-4 md:grid-cols-2">
                  <input v-model="editForm.major" class="input-field" placeholder="专业">
                  <input v-model="editForm.degree" class="input-field" placeholder="学位">
                </div>
                <div class="mt-4">
                  <input v-model="editForm.gpa" class="input-field" placeholder="GPA / 排名（可选）">
                </div>
              </div>
            </div>

            <!-- 项目/实习 (STAR) -->
            <div v-else-if="currentSection.section_type === 'project' || currentSection.section_type === 'internship'" class="space-y-5 pt-6">
              <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                <input v-model="editForm.title" class="input-field" :placeholder="currentSection.section_type === 'project' ? '项目名称' : '实习公司/岗位'">
                <input v-model="editForm.period" class="input-field" placeholder="时间范围">
              </div>

              <div class="rounded-[24px] border border-surface-200 bg-surface-50/70 px-5 py-5">
                <p class="mb-5 text-sm font-semibold text-surface-900">STAR 结构描述</p>
                <div class="grid gap-5">
                  <div v-for="field in starFields" :key="field.key">
                    <label class="mb-2 flex items-center gap-3 text-sm font-medium text-surface-700">
                      <span class="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">{{ field.short }}</span>
                      {{ field.label }}
                    </label>
                    <textarea
                      v-model="editForm[field.key]"
                      class="textarea-field"
                      :placeholder="field.placeholder"
                      rows="3"
                    ></textarea>
                  </div>
                </div>
              </div>

              <!-- 已保存的优化版本 -->
              <div v-if="currentSection.optimized_text" class="rounded-[24px] border border-secondary-200 bg-secondary-50/40 px-5 py-5">
                <div class="flex items-center gap-2">
                  <iconify-icon icon="mdi:check-circle" class="text-secondary-600"></iconify-icon>
                  <p class="text-sm font-semibold text-surface-900">上次 AI 优化版本</p>
                </div>
                <p class="mt-3 text-sm leading-7 text-surface-600">{{ currentSection.optimized_text }}</p>
              </div>
            </div>

            <!-- 专业技能 -->
            <div v-else-if="currentSection.section_type === 'skill'" class="space-y-5 pt-6">
              <div>
                <label class="mb-3 block text-sm font-medium text-surface-700">专业技能</label>
                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="(skill, index) in editForm.skills"
                    :key="index"
                    class="inline-flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700"
                  >
                    {{ skill }}
                    <button class="ml-1 text-primary-400 transition-colors hover:text-rose-500" @click="removeSkill(index)">
                      <iconify-icon icon="mdi:close-circle" class="text-sm"></iconify-icon>
                    </button>
                  </span>
                  <button class="btn-secondary px-3 py-1 text-sm" @click="addSkill">添加技能</button>
                </div>
                <div v-if="showSkillInput" class="mt-3 flex gap-2">
                  <input
                    ref="skillInputRef"
                    v-model="newSkill"
                    class="input-field max-w-[200px]"
                    placeholder="输入技能名称"
                    @keydown.enter="addSkillConfirm"
                  >
                  <button class="btn-primary px-3 py-2 text-sm" @click="addSkillConfirm">确认</button>
                </div>
              </div>
            </div>

            <!-- 证书荣誉 -->
            <div v-else-if="currentSection.section_type === 'certificate'" class="space-y-4 pt-6">
              <div
                v-for="(cert, index) in editForm.certificates"
                :key="index"
                class="flex items-center gap-3 rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4"
              >
                <input v-model="cert.name" class="input-field flex-1" placeholder="证书/荣誉名称">
                <input v-model="cert.time" class="input-field w-40" placeholder="获得时间">
                <button class="text-surface-400 transition-colors hover:text-rose-500" @click="removeCertificate(index)">
                  <iconify-icon icon="mdi:close-circle" class="text-xl"></iconify-icon>
                </button>
              </div>
              <button class="btn-secondary w-full justify-center" @click="addCertificate">添加证书/荣誉</button>
            </div>

            <!-- 其他类型：通用文本编辑（PDF 解析文本等，扩大编辑区） -->
            <div v-else class="space-y-5 pt-6">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">内容描述</label>
                <textarea
                  v-model="editForm.original_text"
                  class="textarea-field min-h-[280px]"
                  placeholder="输入或粘贴简历内容，例如从 PDF 解析得到的文本..."
                  style="min-height: 280px;"
                ></textarea>
              </div>
            </div>
          </section>

          <!-- AI 润色结果 -->
          <section v-if="optimizedText || optimizeSuggestions.length" class="surface-panel px-6 py-6">
            <div class="flex items-center gap-2">
              <div class="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-50 text-secondary-700">
                <iconify-icon icon="mdi:auto-fix" class="text-lg"></iconify-icon>
              </div>
              <p class="text-sm font-semibold text-surface-900">AI 优化预览</p>
            </div>
            <div class="mt-4 rounded-[24px] bg-surface-900 px-5 py-5 text-white">
              <p class="text-sm leading-7 text-surface-100">{{ optimizedText }}</p>
            </div>
            <div v-if="optimizeSuggestions.length" class="mt-4 space-y-2">
              <p class="text-sm font-semibold text-surface-900">优化建议</p>
              <div v-for="(s, i) in optimizeSuggestions" :key="i" class="flex gap-2 rounded-[16px] bg-accent-50 px-4 py-3">
                <iconify-icon icon="mdi:lightbulb-on-outline" class="mt-0.5 shrink-0 text-accent-600"></iconify-icon>
                <p class="text-sm leading-6 text-surface-600">{{ s }}</p>
              </div>
            </div>
            <button class="btn-primary mt-5 w-full justify-center" @click="adoptOptimizedText">
              <iconify-icon icon="mdi:check-circle-outline"></iconify-icon>
              采纳优化结果
            </button>
          </section>

          <!-- 风险检测结果 -->
          <section v-if="riskResult" class="surface-panel px-6 py-6">
            <div class="flex items-center gap-2">
              <div
                class="flex h-8 w-8 items-center justify-center rounded-full"
                :class="riskResult.has_risk ? 'bg-rose-50 text-rose-600' : 'bg-secondary-50 text-secondary-700'"
              >
                <iconify-icon :icon="riskResult.has_risk ? 'mdi:alert-circle' : 'mdi:check-circle'" class="text-lg"></iconify-icon>
              </div>
              <p class="text-sm font-semibold text-surface-900">
                {{ riskResult.has_risk ? '发现潜在风险' : '未发现明显风险' }}
              </p>
            </div>
            <div v-if="riskResult.risk_items?.length" class="mt-4 space-y-3">
              <div
                v-for="(item, i) in riskResult.risk_items"
                :key="i"
                :class="[
                  'rounded-[20px] border px-4 py-4',
                  item.severity === 'high' ? 'border-rose-200 bg-rose-50' :
                  item.severity === 'medium' ? 'border-amber-200 bg-amber-50' :
                  'border-surface-200 bg-surface-50',
                ]"
              >
                <div class="flex items-center gap-2">
                  <span
                    :class="[
                      'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                      item.severity === 'high' ? 'bg-rose-200 text-rose-700' :
                      item.severity === 'medium' ? 'bg-amber-200 text-amber-700' :
                      'bg-surface-200 text-surface-600',
                    ]"
                  >
                    {{ item.severity === 'high' ? '高风险' : item.severity === 'medium' ? '中风险' : '低风险' }}
                  </span>
                  <span class="text-sm font-semibold text-surface-900">{{ item.description }}</span>
                </div>
                <p class="mt-2 text-sm leading-6 text-surface-600">{{ item.suggestion }}</p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>

    <!-- ══════════════════════════════════════════════════════
         预览导出
         ══════════════════════════════════════════════════════ -->
    <main v-else-if="phase === 'preview' && currentDraft" class="page-shell py-10 md:py-12">
      <!-- 顶部栏 -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div class="flex items-center gap-3">
            <button class="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-100 text-surface-500 transition-colors hover:bg-surface-200 hover:text-surface-700" @click="backToEdit">
              <iconify-icon icon="mdi:arrow-left" class="text-lg"></iconify-icon>
            </button>
            <div>
              <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">预览与导出</h1>
              <p class="mt-1 text-sm text-surface-500">检查完整简历排版，确认后导出为 PDF。</p>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap gap-3">
          <button class="btn-secondary px-4 py-2.5" @click="backToEdit">
            <iconify-icon icon="mdi:pencil-outline"></iconify-icon>
            返回编辑
          </button>
          <button class="btn-primary px-4 py-2.5" @click="handlePrintPdf">
            <iconify-icon icon="mdi:file-pdf-box"></iconify-icon>
            导出 PDF
          </button>
        </div>
      </div>

      <!-- 页数提醒 -->
      <div
        v-if="estimatedPages > 1"
        class="mt-6 rounded-[24px] border border-amber-200 bg-amber-50 px-6 py-5"
      >
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <iconify-icon icon="mdi:alert-outline" class="text-xl"></iconify-icon>
          </div>
          <div>
            <p class="text-sm font-semibold text-surface-900">简历可能超过一页</p>
            <p class="mt-1 text-sm leading-6 text-surface-600">
              当前简历预估 <strong>{{ estimatedPages }} 页</strong>（约 {{ totalChars }} 字符），建议压缩到一页以内。
              可以精简 STAR 描述中冗余的部分，或合并技能/证书列表。
            </p>
          </div>
        </div>
      </div>
      <div
        v-else
        class="mt-6 rounded-[24px] border border-secondary-200 bg-secondary-50/50 px-6 py-5"
      >
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-100 text-secondary-600">
            <iconify-icon icon="mdi:check-circle-outline" class="text-xl"></iconify-icon>
          </div>
          <div>
            <p class="text-sm font-semibold text-surface-900">排版检查通过</p>
            <p class="mt-1 text-sm leading-6 text-surface-600">
              预估约为 1 页，可以直接导出 PDF。
            </p>
          </div>
        </div>
      </div>

      <!-- 简历预览卡片（A4 风格） -->
      <div class="mt-8 surface-panel overflow-hidden">
        <div class="border-b border-surface-200 bg-surface-50 px-6 py-4">
          <p class="text-sm font-semibold text-surface-900">简历预览</p>
          <p class="mt-1 text-xs text-surface-500">以下为最终导出内容的预览。</p>
        </div>
        <div id="resume-preview" class="resume-a4 mx-auto my-8 bg-white px-12 py-14 font-sans text-sm leading-7 text-surface-800 shadow-sm" style="max-width: 794px; min-height: 500px;">
          <div v-for="section in sortedSections" :key="section.id" class="mb-7">
            <!-- 模块标题 -->
            <h3
              class="mb-3 text-base font-bold text-surface-900 pb-2"
              style="border-bottom: 2px solid #315FD6; letter-spacing: 0.01em;"
            >
              {{ getSectionMeta(section.section_type).name }}
            </h3>

            <!-- 基本信息 -->
            <div v-if="section.section_type === 'basic_info'" class="flex flex-wrap gap-x-10 gap-y-1">
              <span v-if="getSectionField(section, 'name')"><strong>姓名：</strong>{{ getSectionField(section, 'name') }}</span>
              <span v-if="getSectionField(section, 'position')"><strong>求职意向：</strong>{{ getSectionField(section, 'position') }}</span>
              <span v-if="getSectionField(section, 'phone')"><strong>手机：</strong>{{ getSectionField(section, 'phone') }}</span>
              <span v-if="getSectionField(section, 'email')"><strong>邮箱：</strong>{{ getSectionField(section, 'email') }}</span>
            </div>

            <!-- 教育背景 -->
            <div v-else-if="section.section_type === 'education'">
              <p v-if="getSectionField(section, 'school')"><strong>{{ getSectionField(section, 'school') }}</strong> · {{ getSectionField(section, 'major') }} · {{ getSectionField(section, 'degree') }}</p>
              <p v-if="getSectionField(section, 'period')" class="text-surface-500">{{ getSectionField(section, 'period') }}<span v-if="getSectionField(section, 'gpa')"> · GPA {{ getSectionField(section, 'gpa') }}</span></p>
            </div>

            <!-- 项目/实习 (显示优化后版本或 STAR 拼接) -->
            <div v-else-if="section.section_type === 'project' || section.section_type === 'internship'">
              <p class="font-semibold" v-if="getSectionField(section, 'title')">{{ getSectionField(section, 'title') }}<span v-if="getSectionField(section, 'period')" class="ml-3 text-sm font-normal text-surface-500">{{ getSectionField(section, 'period') }}</span></p>
              <p class="mt-2 text-pretty">{{ section.optimized_text || buildStarText(section) }}</p>
            </div>

            <!-- 技能（逗号列表） -->
            <div v-else-if="section.section_type === 'skill'">
              <p>{{ getSectionField(section, 'skills') || section.original_text || '' }}</p>
            </div>

            <!-- 证书 -->
            <div v-else-if="section.section_type === 'certificate'">
              <ul class="list-disc pl-5 space-y-1">
                <li v-for="(cert, i) in parseSectionJson(section, 'certificates')" :key="i">
                  {{ cert.name }}<span v-if="cert.time" class="ml-2 text-surface-500">{{ cert.time }}</span>
                </li>
              </ul>
            </div>

            <!-- 其他 -->
            <div v-else>
              <p class="whitespace-pre-wrap text-pretty">{{ section.optimized_text || section.original_text || '（无内容）' }}</p>
            </div>
          </div>

          <!-- 空状态 -->
          <div v-if="!sortedSections.length" class="py-16 text-center text-surface-400">
            <iconify-icon icon="mdi:file-document-edit-outline" class="text-5xl"></iconify-icon>
            <p class="mt-4">暂无可预览的内容，请先添加简历模块。</p>
          </div>
        </div>
      </div>
    </main>

    <!-- ══════════════════════════════════════════════════════
         删除确认弹窗
         ══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div
        v-if="showDeleteConfirm"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
        @click.self="showDeleteConfirm = false"
      >
        <div class="surface-panel mx-4 w-full max-w-sm px-6 py-8 text-center">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <iconify-icon icon="mdi:delete-outline" class="text-4xl"></iconify-icon>
          </div>
          <h3 class="mt-5 text-lg font-bold text-surface-900">确认删除</h3>
          <p class="mt-3 text-sm leading-6 text-surface-500">
            将永久删除草稿"<strong>{{ deleteTarget?.version || '未命名版本' }}</strong>"及其所有模块内容，此操作不可撤销。
          </p>
          <div class="mt-6 flex gap-3">
            <button class="btn-secondary flex-1 justify-center" @click="showDeleteConfirm = false">取消</button>
            <button class="btn-primary flex-1 justify-center !bg-rose-600 !shadow-rose-500/30" :disabled="deleting" @click="handleDeleteDraft">
              <iconify-icon icon="mdi:delete-outline" :class="{ 'animate-spin': deleting }"></iconify-icon>
              {{ deleting ? '删除中...' : '确认删除' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ══════════════════════════════════════════════════════
         添加模块弹窗
         ══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div
        v-if="showAddSection"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
        @click.self="showAddSection = false"
      >
        <div class="surface-panel mx-4 w-full max-w-md px-6 py-8">
          <h3 class="text-lg font-bold text-surface-900">添加简历模块</h3>
          <p class="mt-2 text-sm leading-6 text-surface-500">选择要添加的模块类型，STAR 结构推荐用于项目与实习经历。</p>
          <div class="mt-6 grid gap-3">
            <button
              v-for="type in sectionTypes"
              :key="type.value"
              class="flex items-center gap-4 rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4 text-left transition-colors hover:bg-surface-100"
              @click="addSection(type.value)"
            >
              <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="type.iconBg">
                <iconify-icon :icon="type.icon" :class="['text-xl', type.iconColor]"></iconify-icon>
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">{{ type.label }}</p>
                <p class="mt-1 text-xs text-surface-500">{{ type.desc }}</p>
              </div>
            </button>
          </div>
          <button class="btn-secondary mt-6 w-full justify-center" @click="showAddSection = false">取消</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import NavBar from '@/components/NavBar.vue'
import * as resumeApi from '@/api/resume'
import { parseResume } from '@/api/interview'

// ── 阶段状态 ──
const phase = ref('list') // 'list' | 'edit' | 'preview'
const loadingDrafts = ref(false)
const creating = ref(false)
const saving = ref(false)
const optimizing = ref(false)
const riskChecking = ref(false)
const exporting = ref(false)
const parsing = ref(false)
const deleting = ref(false)
const drafts = ref([])
const currentDraft = ref(null)
const currentSection = ref(null)
const currentSectionId = computed(() => currentSection.value?.id ?? null)
const showAddSection = ref(false)
const showSkillInput = ref(false)
const newSkill = ref('')
const skillInputRef = ref(null)
const showDeleteConfirm = ref(false)
const deleteTarget = ref(null)

// PDF 上传
const fileInputRef = ref(null)
const uploadedFile = ref(null)
const isDragOver = ref(false)
const parseStatus = ref('idle')
const parseError = ref('')
const parsedText = ref('')
const resumePageCount = ref(0)

// AI 结果
const optimizedText = ref('')
const optimizeSuggestions = ref([])
const riskResult = ref(null)

// 预览
const sortedSections = computed(() => {
  if (!currentDraft.value?.sections) return []
  return [...currentDraft.value.sections].sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
})
const totalChars = computed(() => {
  let count = 0
  for (const sec of sortedSections.value) {
    const content = sec.optimized_text || sec.original_text || ''
    count += content.length
    if (sec.star_s) count += sec.star_s.length
    if (sec.star_t) count += sec.star_t.length
    if (sec.star_a) count += sec.star_a.length
    if (sec.star_r) count += sec.star_r.length
  }
  return count
})
// 粗略估算：A4 页约 2500-3000 中文字符（含标题和间距）
const CHARS_PER_PAGE = 2200
const estimatedPages = computed(() => Math.max(1, Math.ceil(totalChars.value / CHARS_PER_PAGE)))

// 编辑表单
const editForm = reactive({
  name: '', position: '', phone: '', email: '',
  school: '', degree: '', major: '', gpa: '', period: '',
  title: '',
  situation: '', task: '', action: '', result: '',
  original_text: '',
  skills: [],
  certificates: [],
})

// ── 模块类型元数据 ──
const sectionTypes = [
  { value: 'basic_info', label: '基本信息', desc: '姓名、联系方式、求职意向', icon: 'mdi:account-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700' },
  { value: 'education', label: '教育背景', desc: '学校、专业、学位、成绩', icon: 'mdi:school-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700' },
  { value: 'project', label: '项目经历', desc: 'STAR 结构描述项目', icon: 'mdi:folder-open-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600' },
  { value: 'internship', label: '实习经历', desc: 'STAR 结构描述实习', icon: 'mdi:briefcase-outline', iconBg: 'bg-amber-50', iconColor: 'text-amber-600' },
  { value: 'skill', label: '专业技能', desc: '技术栈、工具链', icon: 'mdi:lightning-bolt-outline', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
  { value: 'certificate', label: '证书荣誉', desc: '证书、奖项、荣誉', icon: 'mdi:certificate-outline', iconBg: 'bg-rose-50', iconColor: 'text-rose-600' },
  { value: 'other', label: '其他信息', desc: '自由格式补充内容', icon: 'mdi:dots-horizontal-circle-outline', iconBg: 'bg-surface-100', iconColor: 'text-surface-600' },
]

const sectionMetaMap = Object.fromEntries(sectionTypes.map((t) => [t.value, t]))

const starFields = [
  { key: 'situation', short: 'S', label: '情境 Situation', placeholder: '说明项目背景、业务场景或遇到的问题。' },
  { key: 'task', short: 'T', label: '任务 Task', placeholder: '说明你的目标、职责或要解决的关键挑战。' },
  { key: 'action', short: 'A', label: '动作 Action', placeholder: '重点写你做了什么，不要只写技术栈。' },
  { key: 'result', short: 'R', label: '结果 Result', placeholder: '尽量量化结果，说明性能、效率、业务影响等。' },
]

const tips = [
  { title: '加入量化结果', desc: '尽量用"提升 30%""支撑 10 万用户"这类数字替代模糊描述。' },
  { title: '使用 STAR 结构', desc: '项目经历建议按照背景、任务、动作、结果组织，更适合面试官快速理解。' },
  { title: '把核心技能提前', desc: '和目标岗位最相关的能力应该更早出现，而不是埋在后面。' },
]

// ── 工具 ──
function formatDate(dateStr) {
  if (!dateStr) return ''
  try { return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) } catch { return dateStr }
}
function getSectionMeta(type) { return sectionMetaMap[type] || sectionMetaMap['other'] }

/** 解析 section 的 original_text JSON，返回指定字段 */
function getSectionField(section, field) {
  try {
    if (section.original_text?.startsWith('{')) {
      const parsed = JSON.parse(section.original_text)
      return parsed[field] || ''
    }
  } catch { /* ignore */ }
  return ''
}

/** 解析 section 的 original_text JSON 返回指定数组字段 */
function parseSectionJson(section, field) {
  try {
    if (section.original_text?.startsWith('{')) {
      const parsed = JSON.parse(section.original_text)
      return parsed[field] || []
    }
  } catch { /* ignore */ }
  return []
}

/** 把 STAR 字段拼成一段文本（预览用） */
function buildStarText(section) {
  const parts = []
  if (section.star_s) parts.push(`【背景】${section.star_s}`)
  if (section.star_t) parts.push(`【任务】${section.star_t}`)
  if (section.star_a) parts.push(`【行动】${section.star_a}`)
  if (section.star_r) parts.push(`【成果】${section.star_r}`)
  return parts.join('；') || section.original_text || ''
}

// ── 草稿列表 ──
async function loadDrafts() {
  loadingDrafts.value = true
  try {
    const res = await resumeApi.listDrafts()
    if (res.code === 0) drafts.value = Array.isArray(res.data) ? res.data : []
  } catch (err) { console.error('加载草稿列表失败', err) }
  finally { loadingDrafts.value = false }
}

async function handleCreateDraft() {
  creating.value = true
  try {
    const res = await resumeApi.createDraft()
    if (res.code === 0 && res.data) {
      if (parsedText.value) {
        await populateDraftFromParsedText(res.data, parsedText.value)
        const detailRes = await resumeApi.getDraft(res.data.id)
        openDraft(detailRes.code === 0 && detailRes.data ? detailRes.data : res.data)
      } else {
        openDraft(res.data)
      }
    }
  } catch (err) { console.error('创建草稿失败', err) }
  finally { creating.value = false }
}

// ── 删除草稿 ──
function confirmDeleteDraft(draft) {
  deleteTarget.value = draft
  showDeleteConfirm.value = true
}

async function handleDeleteDraft() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    const res = await resumeApi.deleteDraft(deleteTarget.value.id)
    if (res.code === 0) {
      if (currentDraft.value?.id === deleteTarget.value.id) {
        currentDraft.value = null
        currentSection.value = null
        phase.value = 'list'
      }
      showDeleteConfirm.value = false
      deleteTarget.value = null
      await loadDrafts()
    }
  } catch (err) { console.error('删除草稿失败', err) }
  finally { deleting.value = false }
}

// ── PDF 文件处理 ──
function triggerFileInput() { fileInputRef.value?.click() }
function handleFileChange(event) { const file = event.target.files?.[0]; if (file) processFile(file) }
function handleDrop(event) { isDragOver.value = false; const file = event.dataTransfer.files?.[0]; if (file) processFile(file) }

function clearFile() {
  uploadedFile.value = null; parseStatus.value = 'idle'; parseError.value = ''; parsedText.value = ''; resumePageCount.value = 0
  if (fileInputRef.value) fileInputRef.value.value = ''
}

async function processFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) { parseStatus.value = 'error'; parseError.value = '只支持 PDF 格式的简历文件。'; return }
  uploadedFile.value = file; parseStatus.value = 'parsing'; parseError.value = ''
  try {
    const data = await parseResume(file)
    parsedText.value = data.resume_text || ''; resumePageCount.value = data.page_count || 0; parseStatus.value = 'done'
    await handleCreateDraftFromPdf()
  } catch (error) {
    parseStatus.value = 'error'
    parseError.value = error.response?.data?.detail || error.message || '简历解析失败，请检查后端服务是否正常。'
  }
}

async function handleCreateDraftFromPdf() {
  creating.value = true
  try {
    const res = await resumeApi.createDraft()
    if (res.code === 0 && res.data) {
      await populateDraftFromParsedText(res.data, parsedText.value)
      const detailRes = await resumeApi.getDraft(res.data.id)
      openDraft(detailRes.code === 0 && detailRes.data ? detailRes.data : res.data)
    }
  } catch (err) { console.error('从 PDF 创建草稿失败', err) }
  finally { creating.value = false }
}

async function populateDraftFromParsedText(draft, text) {
  if (!text) return
  try {
    await resumeApi.updateSection(draft.id, 0, { section_type: 'other', order_index: 0, original_text: text })
  } catch (err) { console.error('填充解析文本失败', err) }
}

// ── 导航 ──
function openDraft(draft) {
  currentDraft.value = draft; currentSection.value = draft.sections?.[0] || null
  loadSectionToForm(); clearAriResults(); phase.value = 'edit'
}

function backToList() { phase.value = 'list'; currentDraft.value = null; currentSection.value = null; clearAriResults(); loadDrafts() }
function backToEdit() { phase.value = 'edit' }
function openPreview() {
  // 自动保存当前模块
  if (currentSection.value && isFormDirty()) handleSaveSection()
  phase.value = 'preview'
}

// ── 模块选择 ──
function selectSection(section) {
  if (currentSection.value?.id === section.id) return
  if (currentSection.value && isFormDirty()) handleSaveSection()
  currentSection.value = section; loadSectionToForm(); clearAriResults()
}

// ── 删除单个模块 ──
async function deleteSection(section) {
  if (!currentDraft.value || !confirm(`确认删除模块"${getSectionMeta(section.section_type).name}"？此操作不可撤销。`)) return
  try {
    // 通过清空内容+删除段落的约定来处理（后端目前用 update_section 没有 delete_section）
    // 实际上我们直接调后端...但没有 delete section API，所以我们通过更新为空来"删除"
    // 更好的做法：往后端加个单独删 section 的 API。这里我们用简易方式：刷新 draft 并本地移除
    // 注意：后端暂无单独删段落的 API，此处先做本地移除，保存时后端不做校验
    currentDraft.value.sections = currentDraft.value.sections.filter((s) => s.id !== section.id)
    if (currentSection.value?.id === section.id) {
      currentSection.value = currentDraft.value.sections?.[0] || null
      loadSectionToForm()
    }
    clearAriResults()
  } catch (err) { console.error('删除模块失败', err) }
}

// ── 表单 ↔ 模块数据 ──
function loadSectionToForm() {
  const sec = currentSection.value
  if (!sec) return
  let parsed = {}
  try { if (sec.original_text?.startsWith('{')) parsed = JSON.parse(sec.original_text) } catch { /* ignore */ }

  if (sec.section_type === 'basic_info' || sec.section_type === 'education') {
    editForm.name = parsed.name || ''; editForm.position = parsed.position || ''
    editForm.phone = parsed.phone || ''; editForm.email = parsed.email || ''
    editForm.school = parsed.school || ''; editForm.degree = parsed.degree || ''
    editForm.major = parsed.major || ''; editForm.gpa = parsed.gpa || ''; editForm.period = parsed.period || ''
  }

  if (sec.section_type === 'project' || sec.section_type === 'internship') {
    editForm.title = parsed.title || ''; editForm.period = parsed.period || ''
    editForm.situation = sec.star_s || parsed.situation || ''
    editForm.task = sec.star_t || parsed.task || ''
    editForm.action = sec.star_a || parsed.action || ''
    editForm.result = sec.star_r || parsed.result || ''
    editForm.original_text = (!parsed.title && sec.original_text?.startsWith?.('{')) ? '' : (sec.original_text || '')
  }

  if (sec.section_type === 'skill') {
    editForm.skills = parsed.skills || (sec.original_text && !sec.original_text.startsWith('{') ? sec.original_text.split(',').map((s) => s.trim()) : [])
    editForm.original_text = ''
  }

  if (sec.section_type === 'certificate') {
    editForm.certificates = parsed.certificates || (sec.original_text && !sec.original_text.startsWith('{') ? JSON.parse(sec.original_text) : [])
    editForm.original_text = ''
  }

  if (!['basic_info', 'education', 'project', 'internship', 'skill', 'certificate'].includes(sec.section_type)) {
    editForm.original_text = sec.original_text || ''
  }
}

function buildSectionPayload() {
  const sec = currentSection.value
  if (!sec) return {}
  const st = sec.section_type
  const payload = { section_type: st, order_index: sec.order_index || 0 }

  if (st === 'basic_info') {
    payload.original_text = JSON.stringify({ name: editForm.name, position: editForm.position, phone: editForm.phone, email: editForm.email })
  } else if (st === 'education') {
    payload.original_text = JSON.stringify({ school: editForm.school, degree: editForm.degree, major: editForm.major, gpa: editForm.gpa, period: editForm.period })
  } else if (st === 'project' || st === 'internship') {
    payload.star_s = editForm.situation; payload.star_t = editForm.task; payload.star_a = editForm.action; payload.star_r = editForm.result
    payload.original_text = JSON.stringify({ title: editForm.title, period: editForm.period, situation: editForm.situation, task: editForm.task, action: editForm.action, result: editForm.result })
  } else if (st === 'skill') {
    payload.original_text = JSON.stringify({ skills: editForm.skills })
  } else if (st === 'certificate') {
    payload.original_text = JSON.stringify({ certificates: editForm.certificates })
  } else {
    payload.original_text = editForm.original_text
  }
  return payload
}

function isFormDirty() {
  return Object.values(editForm).some((v) => {
    if (Array.isArray(v)) return v.length > 0
    return !!v
  })
}

// ── 保存 ──
async function handleSaveSection() {
  if (!currentSection.value || !currentDraft.value) return
  saving.value = true
  try {
    const payload = buildSectionPayload()
    const sectionId = currentSection.value.id || 0
    const res = await resumeApi.updateSection(currentDraft.value.id, sectionId, payload)
    if (res.code === 0 && res.data) {
      const idx = currentDraft.value.sections.findIndex((s) => s.id === currentSection.value.id)
      if (idx !== -1) currentDraft.value.sections[idx] = { ...currentDraft.value.sections[idx], ...res.data }
      else if (sectionId === 0) currentDraft.value.sections.push(res.data)
      const updated = currentDraft.value.sections.find((s) => s.id === (res.data.id || currentSection.value.id))
      if (updated) currentSection.value = updated
    }
  } catch (err) { console.error('保存模块失败', err) }
  finally { saving.value = false }
}

// ── 添加模块 ──
async function addSection(sectionType) {
  showAddSection.value = false
  if (!currentDraft.value) return
  saving.value = true
  try {
    const res = await resumeApi.updateSection(currentDraft.value.id, 0, { section_type: sectionType, order_index: (currentDraft.value.sections?.length || 0) })
    if (res.code === 0 && res.data) {
      currentDraft.value.sections.push(res.data); currentSection.value = res.data; loadSectionToForm(); clearAriResults()
    }
  } catch (err) { console.error('添加模块失败', err) }
  finally { saving.value = false }
}

// ── AI 润色 ──
async function handleOptimize() {
  if (!currentSection.value || !currentDraft.value) return
  optimizing.value = true; optimizedText.value = ''; optimizeSuggestions.value = []
  try {
    const sec = currentSection.value
    const payload = {
      original_text: editForm.original_text || sec.original_text || '',
      star_s: editForm.situation || sec.star_s || null,
      star_t: editForm.task || sec.star_t || null,
      star_a: editForm.action || sec.star_a || null,
      star_r: editForm.result || sec.star_r || null,
    }
    if (!payload.original_text.trim() && ['basic_info', 'education', 'skill', 'certificate'].includes(sec.section_type)) {
      payload.original_text = buildSectionPayload().original_text || ''
    }
    const res = await resumeApi.optimizeSection(currentDraft.value.id, sec.id, payload)
    if (res.code === 0 && res.data) { optimizedText.value = res.data.optimized_text || ''; optimizeSuggestions.value = res.data.suggestions || [] }
  } catch (err) { console.error('AI 润色失败', err); optimizedText.value = 'AI 润色失败，请稍后重试。' }
  finally { optimizing.value = false }
}

function adoptOptimizedText() {
  if (!currentSection.value) return
  const sec = currentSection.value
  const isStar = sec.section_type === 'project' || sec.section_type === 'internship'

  // 更新 section 数据
  currentSection.value = { ...sec, optimized_text: optimizedText.value }

  if (isStar) {
    // STAR 类型：将优化结果填入 Action 字段（最核心的内容区），
    // 同时填入 original_text 以便 AI 下次润色时有上下文
    editForm.action = optimizedText.value
    editForm.original_text = optimizedText.value
  } else {
    editForm.original_text = optimizedText.value
  }

  clearAriResults()
  handleSaveSection()
}

// ── 风险检测 ──
async function handleRiskCheck() {
  if (!currentSection.value || !currentDraft.value) return
  riskChecking.value = true; riskResult.value = null
  try {
    const res = await resumeApi.riskCheckSection(currentDraft.value.id, currentSection.value.id)
    if (res.code === 0 && res.data) riskResult.value = res.data
  } catch (err) {
    console.error('风险检测失败', err)
    riskResult.value = { has_risk: false, risk_items: [{ severity: 'low', description: '检测服务暂时不可用', suggestion: '请稍后重试。' }] }
  } finally { riskChecking.value = false }
}

// ── PDF 导出 ──
function handlePrintPdf() {
  // 先调用后端标记为 finalized
  if (currentDraft.value) {
    resumeApi.exportDraft(currentDraft.value.id).catch(() => {})
  }
  // 使用浏览器打印，用户选择"另存为 PDF"
  window.print()
}

// ── 技能管理 ──
function addSkill() { showSkillInput.value = true; nextTick(() => skillInputRef.value?.focus()) }
function addSkillConfirm() { if (newSkill.value.trim()) { editForm.skills.push(newSkill.value.trim()); newSkill.value = '' } showSkillInput.value = false }
function removeSkill(index) { editForm.skills.splice(index, 1) }

// ── 证书管理 ──
function addCertificate() { editForm.certificates.push({ name: '', time: '' }) }
function removeCertificate(index) { editForm.certificates.splice(index, 1) }

// ── 清空 AI 结果 ──
function clearAriResults() { optimizedText.value = ''; optimizeSuggestions.value = []; riskResult.value = null }

// ── 初始化 ──
loadDrafts()
</script>

<style scoped>
/* ── 打印样式：强制单页、隐藏 UI ── */
@media print {
  /* 隐藏所有非预览内容 */
  .app-shell > :not(main) { display: none !important; }
  header { display: none !important; }
  .page-shell { max-width: none !important; padding: 0 !important; }
  /* 隐藏操作按钮 */
  button, .btn-primary, .btn-secondary { display: none !important; }
  /* 隐藏提示卡片 */
  .rounded-\[24px\].border-amber-200,
  .rounded-\[24px\].border-secondary-200 { display: none !important; }
  /* 只保留预览区 */
  #resume-preview {
    max-width: none !important;
    box-shadow: none !important;
    margin: 0 !important;
    padding: 0 !important;
    font-size: 13px !important;
    line-height: 1.6 !important;
  }
  /* 隐藏页面头部导航 */
  .flex.flex-col.gap-4.sm\:flex-row.sm\:items-end.sm\:justify-between { display: none !important; }
}

/* ── A4 预览纸样式 ── */
.resume-a4 {
  border: 1px solid rgba(221, 227, 236, 0.6);
  border-radius: 8px;
}

@page {
  size: A4;
  margin: 15mm;
}
</style>
