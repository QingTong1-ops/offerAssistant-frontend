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
          <button class="btn-primary" :disabled="creating" @click="startCreateDraft">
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
          简历解析完成，共 {{ resumePageCount }} 页，{{ parsedText.length }} 字，已自动创建草稿。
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
            <button class="btn-primary" :disabled="creating" @click="startCreateDraft">
              <iconify-icon icon="mdi:plus"></iconify-icon>
              空白创建
            </button>
          </div>
        </div>
      </div>

      <!-- 草稿列表 — 升级版卡片 -->
      <div v-else class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="draft in drafts"
          :key="draft.id"
          class="surface-panel group flex cursor-pointer flex-col gap-0 px-5 py-5 transition-all duration-300 hover:-translate-y-1"
          :class="selectedDraftId === draft.id ? 'ring-2 ring-primary-300 shadow-[0_4px_20px_rgba(49,95,214,0.1)]' : ''"
          @click="openDraft(draft)"
        >
          <!-- 卡片头部：图标 + 版本标题 | 状态标签 -->
          <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 flex-1 items-center gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl" :class="getDraftIconBg(draft)">
                <iconify-icon :icon="getDraftIcon(draft)" class="text-lg" :class="getDraftIconColor(draft)"></iconify-icon>
              </div>
              <h3 class="min-w-0 truncate text-base font-semibold text-surface-900 transition-colors group-hover:text-primary-700">
                {{ draft.version || '未命名版本' }}
              </h3>
            </div>
            <!-- 状态标签组 — 只放标签 -->
            <div class="flex shrink-0 flex-wrap items-center gap-1.5" style="max-width: 130px;">
              <span :class="getDraftStatusBadge(draft).class" class="inline-block max-w-[75px] truncate">
                {{ getDraftStatusBadge(draft).text }}
              </span>
              <span v-if="getDraftSource(draft)" class="inline-block max-w-[65px] truncate rounded-full bg-surface-100 px-2 py-0.5 text-[10px] font-medium text-surface-500">
                {{ getDraftSource(draft) }}
              </span>
            </div>
          </div>

          <!-- 完整度进度条 -->
          <div class="mt-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-medium text-surface-500">完整度</span>
              <span class="text-[11px] font-semibold" :class="getCompletenessColor(draft)">{{ getCompleteness(draft) }}%</span>
            </div>
            <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-100">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="getCompletenessBarColor(draft)"
                :style="{ width: getCompleteness(draft) + '%' }"
              ></div>
            </div>
          </div>

          <!-- 最近模块摘要 -->
          <p class="mt-3 min-h-[20px] text-xs leading-5 text-surface-500">
            <span v-if="getModuleSummary(draft)">{{ getModuleSummary(draft) }}</span>
            <span v-else class="italic">暂无模块</span>
          </p>

          <!-- 底部：日期模块信息 + 操作按钮（独立行） -->
          <div class="mt-auto flex items-center justify-between gap-3 pt-4">
            <div class="flex min-w-0 items-center gap-3 text-xs text-surface-400">
              <span class="truncate">{{ formatDate(draft.updated_at || draft.created_at) }}</span>
              <span class="shrink-0">{{ draft.sections?.length || 0 }} 个模块</span>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <button
                class="flex h-7 w-7 items-center justify-center rounded-lg text-surface-400 transition-all hover:bg-surface-100 hover:text-surface-600"
                title="复制版本"
                @click.stop="handleCopyDraft(draft)"
              >
                <iconify-icon icon="mdi:content-copy" class="text-base"></iconify-icon>
              </button>
              <button
                class="flex h-7 w-7 items-center justify-center rounded-lg text-surface-400 transition-all hover:bg-rose-50 hover:text-rose-500"
                title="删除草稿"
                @click.stop="confirmDeleteDraft(draft)"
              >
                <iconify-icon icon="mdi:delete-outline" class="text-base"></iconify-icon>
              </button>
            </div>
          </div>
        </article>
      </div>
    </main>

    <!-- ══════════════════════════════════════════════════════
         草稿编辑器
         ══════════════════════════════════════════════════════ -->
    <main v-else-if="phase === 'edit' && currentDraft" class="page-shell py-8 md:py-10">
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
                完整度 {{ getCompleteness(currentDraft) }}% ·
                {{ currentDraft.status === 'finalized' ? '已定稿' : '编辑中' }}
              </p>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap gap-2.5">
          <button class="btn-secondary px-3.5 py-2.5 text-sm" :disabled="parsing" @click.stop="triggerFileInput">
            <iconify-icon icon="mdi:file-pdf-box" :class="{ 'animate-spin': parsing }"></iconify-icon>
            导入 PDF
          </button>
          <button
            class="btn-secondary px-3.5 py-2.5 text-sm"
            :disabled="optimizingAll"
            @click="handleOptimizeAll"
          >
            <iconify-icon icon="mdi:auto-fix" :class="{ 'animate-spin': optimizingAll }"></iconify-icon>
            {{ optimizingAll ? '优化中...' : 'AI 优化全部' }}
          </button>
          <button v-if="rawPdfText" class="btn-secondary px-3.5 py-2.5 text-sm" :disabled="saving" @click="handleReparseModules">
            <iconify-icon icon="mdi:file-document-refresh-outline"></iconify-icon>
            重新识别
          </button>
          <button class="btn-secondary px-3.5 py-2.5 text-sm" @click="openPreview">
            <iconify-icon icon="mdi:eye-outline"></iconify-icon>
            预览导出
          </button>
          <button class="btn-primary px-3.5 py-2.5 text-sm" :disabled="saving" @click="handleSaveSection">
            <iconify-icon icon="mdi:content-save-outline"></iconify-icon>
            {{ saving ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>

      <!-- 编辑区：左侧边栏 + 主内容（三栏工作台） -->
      <section class="mt-6 grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <!-- 左侧：模块列表 -->
        <aside class="space-y-4">
          <div class="surface-panel px-4 py-4">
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
            <div class="section-divider mt-3 pt-3 space-y-1.5">
              <button
                v-for="section in currentDraft.sections"
                :key="section.id"
                class="group/section flex w-full items-center gap-3 rounded-[16px] px-3 py-3 text-left transition-colors"
                :class="currentSectionId === section.id ? 'bg-primary-50 text-primary-700' : 'text-surface-700 hover:bg-surface-50'"
                @click="selectSection(section)"
              >
                <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="getSectionMeta(section.section_type).iconBg">
                  <iconify-icon :icon="getSectionMeta(section.section_type).icon" :class="['text-lg', getSectionMeta(section.section_type).iconColor]"></iconify-icon>
                </div>
                <div class="min-w-0 flex-1 text-left">
                  <p class="text-[13px] font-semibold leading-tight">{{ getSectionMeta(section.section_type).displayName }}</p>
                  <p class="mt-0.5 truncate text-[11px] text-surface-400">
                    {{ getSectionSummary(section) }}
                  </p>
                </div>
                <span
                  class="ml-auto shrink-0 rounded-lg p-1 text-surface-300 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover/section:opacity-100"
                  title="删除模块"
                  @click.stop="deleteSection(section)"
                >
                  <iconify-icon icon="mdi:close" class="text-sm"></iconify-icon>
                </span>
              </button>

              <p v-if="!currentDraft.sections?.length" class="px-1 py-4 text-center text-xs leading-5 text-surface-400">
                还没有添加任何模块，<br>点击右上角 + 开始构建简历。
              </p>
            </div>
          </div>

          <!-- AI 优化小贴士 -->
          <div class="surface-subtle px-4 py-4">
            <p class="text-sm font-semibold text-surface-900">AI 优化建议</p>
            <div class="section-divider mt-3 pt-3 space-y-3">
              <div v-for="(tip, index) in tips" :key="tip.title" class="flex gap-3">
                <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-[11px] font-semibold text-primary-700">{{ index + 1 }}</span>
                <div>
                  <p class="text-[13px] font-semibold text-surface-900">{{ tip.title }}</p>
                  <p class="mt-0.5 text-[12px] leading-5 text-surface-500">{{ tip.desc }}</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <!-- 右侧：模块编辑器 + AI 结果 -->
        <div class="space-y-5">
          <!-- 无选中模块 -->
          <section v-if="!currentSection" class="surface-panel px-8 py-16 text-center">
            <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-surface-100 text-surface-400">
              <iconify-icon icon="mdi:file-document-edit-outline" class="text-5xl"></iconify-icon>
            </div>
            <h2 class="mt-6 text-xl font-bold text-surface-900">选择一个模块开始编辑</h2>
            <p class="mt-3 text-sm leading-6 text-surface-500 max-w-md mx-auto">
              从左侧列表中选择一个简历模块，或点击 + 添加新模块，开始构建你的简历。
            </p>
          </section>

          <!-- 模块编辑表单 -->
          <section v-else class="rounded-[28px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-7">
            <!-- 模块头部 -->
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-surface-400">当前模块</p>
                <div class="mt-1.5 flex flex-wrap items-center gap-2">
                  <h2 class="text-xl font-bold text-surface-900">
                    {{ getSectionMeta(currentSection.section_type).displayName }}
                  </h2>
                  <select
                    class="rounded-full border border-surface-200 bg-surface-50 px-2.5 py-1 text-xs font-medium text-surface-600 outline-none transition-colors hover:bg-surface-100 focus:border-primary-300"
                    :value="currentSection.section_type"
                    @change="handleChangeSectionType($event.target.value)"
                  >
                    <option v-for="t in allSectionTypes" :key="t.value" :value="t.value">{{ t.displayName }}</option>
                  </select>
                </div>
              </div>
              <div class="flex flex-wrap gap-2.5">
                <button
                  class="btn-secondary px-3.5 py-2.5 text-sm"
                  :disabled="optimizing || riskChecking"
                  @click="handleOptimize"
                >
                  <iconify-icon icon="mdi:auto-fix" :class="{ 'animate-spin': optimizing }"></iconify-icon>
                  {{ optimizing ? 'AI 润色中...' : 'AI 润色' }}
                </button>
                <button
                  class="btn-secondary px-3.5 py-2.5 text-sm"
                  :disabled="optimizing || riskChecking"
                  @click="handleRiskCheck"
                >
                  <iconify-icon icon="mdi:shield-alert-outline" :class="{ 'animate-spin': riskChecking }"></iconify-icon>
                  {{ riskChecking ? '检测中...' : '风险检测' }}
                </button>
              </div>
            </div>

            <!-- ============ 个人信息 ============ -->
            <div v-if="currentSection.section_type === 'basic_info'" class="grid gap-5 pt-5 md:grid-cols-2">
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
              <div class="md:col-span-2">
                <label class="mb-2 block text-sm font-medium text-surface-700">城市 / 地址</label>
                <input v-model="editForm.city" class="input-field" placeholder="如：北京市">
              </div>
              <div class="md:col-span-2">
                <label class="mb-2 block text-sm font-medium text-surface-700">GitHub / 作品集链接</label>
                <input v-model="editForm.portfolio" class="input-field" placeholder="如：https://github.com/xxx">
              </div>
            </div>

            <!-- ============ 求职意向 ============ -->
            <div v-else-if="currentSection.section_type === 'job_intention'" class="grid gap-5 pt-5 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">期望职位</label>
                <input v-model="editForm.intention_position" class="input-field" placeholder="如：后端开发工程师">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">期望城市</label>
                <input v-model="editForm.intention_city" class="input-field" placeholder="如：北京市">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">期望薪资</label>
                <input v-model="editForm.intention_salary" class="input-field" placeholder="如：15-20K">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">工作性质</label>
                <select v-model="editForm.intention_type" class="select-field">
                  <option value="">请选择</option>
                  <option value="全职">全职</option>
                  <option value="实习">实习</option>
                  <option value="校招">校招</option>
                </select>
              </div>
            </div>

            <!-- ============ 教育经历 ============ -->
            <div v-else-if="currentSection.section_type === 'education'" class="space-y-5 pt-5">
              <div class="rounded-[24px] bg-surface-50 px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">教育背景</p>
                <div class="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                  <input v-model="editForm.school" class="input-field" placeholder="学校名称">
                  <input v-model="editForm.period" class="input-field" placeholder="就读时间（如 2020.09-2024.06）">
                </div>
                <div class="mt-4 grid gap-4 md:grid-cols-2">
                  <input v-model="editForm.major" class="input-field" placeholder="专业">
                  <input v-model="editForm.degree" class="input-field" placeholder="学位（如 本科 / 硕士）">
                </div>
                <div class="mt-4 grid gap-4 md:grid-cols-2">
                  <input v-model="editForm.gpa" class="input-field" placeholder="GPA / 排名（可选）">
                  <input v-model="editForm.courses" class="input-field" placeholder="相关课程（逗号分隔，可选）">
                </div>
              </div>
            </div>

            <!-- ============ 项目经历 / 实习/工作经历 (STAR) ============ -->
            <div v-else-if="currentSection.section_type === 'project' || currentSection.section_type === 'internship' || currentSection.section_type === 'work_experience'" class="space-y-5 pt-5">
              <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">
                    {{ currentSection.section_type === 'project' ? '项目名称' : '公司 / 岗位' }}
                  </label>
                  <input v-model="editForm.title" class="input-field" :placeholder="currentSection.section_type === 'project' ? '如：电商推荐系统' : '如：XX科技有限公司 · 后端开发实习生'">
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">时间范围</label>
                  <input v-model="editForm.period" class="input-field" placeholder="如 2023.06-2023.09">
                </div>
              </div>

              <div v-if="currentSection.section_type === 'project'" class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">我的角色</label>
                  <input v-model="editForm.role" class="input-field" placeholder="如：后端开发负责人">
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">技术栈</label>
                  <input v-model="editForm.tech_stack" class="input-field" placeholder="如：Python / Django / MySQL / Redis">
                </div>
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

            <!-- ============ 专业技能 ============ -->
            <div v-else-if="currentSection.section_type === 'skill'" class="space-y-5 pt-5">
              <div class="grid gap-4 md:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">技能分类</label>
                  <select v-model="editForm.skill_category" class="select-field">
                    <option value="">选择分类</option>
                    <option value="编程语言">编程语言</option>
                    <option value="框架/库">框架 / 库</option>
                    <option value="数据库">数据库</option>
                    <option value="工具/平台">工具 / 平台</option>
                    <option value="其他">其他</option>
                  </select>
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">熟练度</label>
                  <select v-model="editForm.skill_level" class="select-field">
                    <option value="">选择熟练度</option>
                    <option value="精通">精通</option>
                    <option value="熟练">熟练</option>
                    <option value="了解">了解</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">技能关键词</label>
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

            <!-- ============ 荣誉奖项 ============ -->
            <div v-else-if="currentSection.section_type === 'certificate'" class="space-y-5 pt-5">
              <div
                v-for="(cert, index) in editForm.certificates"
                :key="index"
                class="flex flex-col gap-3 rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4 sm:flex-row sm:items-center"
              >
                <input v-model="cert.name" class="input-field flex-1" placeholder="奖项名称">
                <input v-model="cert.level" class="input-field sm:w-32" placeholder="级别（如国家级）">
                <input v-model="cert.time" class="input-field sm:w-36" placeholder="获得时间">
                <button class="text-surface-400 transition-colors hover:text-rose-500 self-end sm:self-center" @click="removeCertificate(index)">
                  <iconify-icon icon="mdi:close-circle" class="text-xl"></iconify-icon>
                </button>
              </div>
              <button class="btn-secondary w-full justify-center" @click="addCertificate">添加证书/荣誉</button>
            </div>

            <!-- ============ 自我评价 ============ -->
            <div v-else-if="currentSection.section_type === 'self_evaluation'" class="space-y-5 pt-5">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">自我评价</label>
                <textarea
                  v-model="editForm.self_eval_text"
                  class="textarea-field min-h-[200px]"
                  placeholder="简要描述你的专业背景、核心能力、职业规划等..."
                  style="min-height: 200px;"
                ></textarea>
              </div>
            </div>

            <!-- ============ 其他类型 / PDF 解析文本（大编辑区） ============ -->
            <div v-else class="space-y-5 pt-5">
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label class="text-sm font-medium text-surface-700">内容描述</label>
                  <span class="text-xs text-surface-400">{{ editForm.original_text?.length || 0 }} 字</span>
                </div>
                <textarea
                  v-model="editForm.original_text"
                  class="textarea-field"
                  placeholder="输入或粘贴简历内容，例如从 PDF 解析得到的文本..."
                  :style="{ minHeight: textareaHeight + 'px', resize: 'vertical' }"
                ></textarea>
                <div class="mt-2 flex items-center justify-between text-xs text-surface-400">
                  <span>支持拖拽右下角调整高度</span>
                  <button class="text-primary-600 hover:text-primary-700 transition-colors" @click="textareaHeight = Math.max(520, textareaHeight + 200)">展开更多</button>
                </div>
              </div>
            </div>

            <!-- 自由文本 ↔ 结构化表单切换 -->
            <div v-if="currentSection.section_type !== 'other'" class="mt-4 border-t border-surface-100 pt-4">
              <button
                class="flex items-center gap-2 text-xs text-surface-400 transition-colors hover:text-surface-600"
                @click="togglePlainTextMode"
              >
                <iconify-icon :icon="showPlainTextEditor ? 'mdi:form-select' : 'mdi:card-text-outline'"></iconify-icon>
                {{ showPlainTextEditor ? '切换到结构化表单' : '切换到纯文本模式' }}
              </button>
              <div v-if="showPlainTextEditor" class="mt-3">
                <textarea
                  v-model="editForm.original_text"
                  class="textarea-field"
                  placeholder="以纯文本方式编辑此模块内容..."
                  :style="{ minHeight: textareaHeight + 'px', resize: 'vertical' }"
                ></textarea>
              </div>
            </div>
          </section>

          <!-- ========== AI 润色结果（单模块） ========== -->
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

          <!-- ========== 全量优化结果（多模块） ========== -->
          <section v-if="allOptimizeResults.length" class="surface-panel px-6 py-6">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <div class="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-50 text-secondary-700">
                  <iconify-icon icon="mdi:auto-fix" class="text-lg"></iconify-icon>
                </div>
                <p class="text-sm font-semibold text-surface-900">全量优化结果（{{ allOptimizeResults.filter(r => r.optimized_text).length }}/{{ allOptimizeResults.length }} 个模块）</p>
              </div>
              <button class="btn-primary px-3 py-2 text-sm" @click="adoptAllOptimizations">
                <iconify-icon icon="mdi:check-all"></iconify-icon>
                全部采纳
              </button>
            </div>
            <div v-if="allOptimizePartial" class="mt-3 rounded-[16px] border border-amber-200 bg-amber-50 px-4 py-3">
              <p class="text-sm text-amber-700">仅完成部分模块优化，未完成的模块可能因为内容过短或 AI 服务暂时不可用，可稍后重试。</p>
            </div>
            <div class="mt-4 space-y-3">
              <div
                v-for="(result, i) in allOptimizeResults"
                :key="i"
                class="rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4"
              >
                <div class="flex items-center justify-between gap-2">
                  <p class="text-sm font-semibold text-surface-900">
                    {{ getSectionMeta(result.section_type).displayName }}
                    <span v-if="!result.optimized_text" class="ml-2 text-xs font-normal text-surface-400">（优化失败）</span>
                  </p>
                  <button
                    v-if="result.optimized_text"
                    class="btn-tonal px-3 py-1.5 text-xs"
                    @click="adoptOneOptimization(result)"
                  >
                    应用到此模块
                  </button>
                </div>
                <p v-if="result.optimized_text" class="mt-2 text-sm leading-6 text-surface-600">{{ result.optimized_text }}</p>
                <div v-if="result.suggestions?.length" class="mt-2 space-y-1">
                  <p v-for="(s, j) in result.suggestions" :key="j" class="text-xs text-surface-500">· {{ s }}</p>
                </div>
              </div>
            </div>
          </section>

          <!-- ========== 风险检测结果 ========== -->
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
          <button class="btn-primary px-4 py-2.5" :disabled="pdfExporting" @click="handlePrintPdf">
            <iconify-icon :icon="pdfExporting ? 'mdi:loading' : 'mdi:file-pdf-box'" :class="pdfExporting ? 'animate-spin' : ''"></iconify-icon>
            {{ pdfExporting ? '导出中...' : '下载 PDF' }}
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
              {{ getSectionMeta(section.section_type).displayName }}
            </h3>

            <!-- 个人信息 -->
            <div v-if="section.section_type === 'basic_info'" class="flex flex-wrap gap-x-10 gap-y-1">
              <span v-if="getSectionField(section, 'name')"><strong>姓名：</strong>{{ getSectionField(section, 'name') }}</span>
              <span v-if="getSectionField(section, 'position')"><strong>求职意向：</strong>{{ getSectionField(section, 'position') }}</span>
              <span v-if="getSectionField(section, 'phone')"><strong>手机：</strong>{{ getSectionField(section, 'phone') }}</span>
              <span v-if="getSectionField(section, 'email')"><strong>邮箱：</strong>{{ getSectionField(section, 'email') }}</span>
            </div>

            <!-- 求职意向 -->
            <div v-else-if="section.section_type === 'job_intention'">
              <p v-if="getSectionField(section, 'intention_position')"><strong>期望职位：</strong>{{ getSectionField(section, 'intention_position') }}</p>
              <p v-if="getSectionField(section, 'intention_city')"><strong>期望城市：</strong>{{ getSectionField(section, 'intention_city') }}</p>
              <p v-if="getSectionField(section, 'intention_salary')"><strong>期望薪资：</strong>{{ getSectionField(section, 'intention_salary') }}</p>
            </div>

            <!-- 教育背景 -->
            <div v-else-if="section.section_type === 'education'">
              <p v-if="getSectionField(section, 'school')"><strong>{{ getSectionField(section, 'school') }}</strong> · {{ getSectionField(section, 'major') }} · {{ getSectionField(section, 'degree') }}</p>
              <p v-if="getSectionField(section, 'period')" class="text-surface-500">{{ getSectionField(section, 'period') }}<span v-if="getSectionField(section, 'gpa')"> · GPA {{ getSectionField(section, 'gpa') }}</span></p>
            </div>

            <!-- 项目/实习 (显示优化后版本或 STAR 拼接) -->
            <div v-else-if="section.section_type === 'project' || section.section_type === 'internship' || section.section_type === 'work_experience'">
              <p class="font-semibold" v-if="getSectionField(section, 'title')">{{ getSectionField(section, 'title') }}<span v-if="getSectionField(section, 'period')" class="ml-3 text-sm font-normal text-surface-500">{{ getSectionField(section, 'period') }}</span></p>
              <p class="mt-2 text-pretty">{{ section.optimized_text || buildStarText(section) }}</p>
            </div>

            <!-- 技能 -->
            <div v-else-if="section.section_type === 'skill'">
              <p v-if="getSectionField(section, 'skill_category')" class="text-xs text-surface-500 mb-1">{{ getSectionField(section, 'skill_category') }} · {{ getSectionField(section, 'skill_level') || '熟练' }}</p>
              <p>{{ formatSkills(section) }}</p>
            </div>

            <!-- 证书 -->
            <div v-else-if="section.section_type === 'certificate'">
              <ul class="list-disc pl-5 space-y-1">
                <li v-for="(cert, i) in parseSectionJson(section, 'certificates')" :key="i">
                  {{ cert.name }}<span v-if="cert.level" class="ml-1 text-surface-400">（{{ cert.level }}）</span><span v-if="cert.time" class="ml-2 text-surface-500">{{ cert.time }}</span>
                </li>
              </ul>
            </div>

            <!-- 自我评价 -->
            <div v-else-if="section.section_type === 'self_evaluation'">
              <p class="whitespace-pre-wrap text-pretty">{{ section.optimized_text || getSectionField(section, 'self_eval_text') || extractDisplayText(section) || '' }}</p>
            </div>

            <!-- 其他 -->
            <div v-else>
              <p class="whitespace-pre-wrap text-pretty">{{ section.optimized_text || extractDisplayText(section) || '（无内容）' }}</p>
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
         模板选择弹窗
         ══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div
        v-if="showTemplateSelect"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
        @click.self="showTemplateSelect = false"
      >
        <div class="surface-panel mx-4 w-full max-w-lg px-6 py-8 max-h-[85vh] overflow-y-auto">
          <h3 class="text-lg font-bold text-surface-900">选择简历模板</h3>
          <p class="mt-2 text-sm leading-6 text-surface-500">选择与目标岗位匹配的模板，系统将自动创建标准模块结构。</p>
          <div class="mt-5 grid gap-3">
            <button
              v-for="tmpl in resumeTemplates"
              :key="tmpl.key"
              class="flex items-center gap-4 rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4 text-left transition-all hover:border-primary-200 hover:bg-primary-50/30"
              @click="createDraftWithTemplate(tmpl.key)"
            >
              <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" :class="tmpl.iconBg">
                <iconify-icon :icon="tmpl.icon" :class="['text-xl', tmpl.iconColor]"></iconify-icon>
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-semibold text-surface-900">{{ tmpl.name }}</p>
                <p class="mt-1 text-xs leading-5 text-surface-500">{{ tmpl.desc }}</p>
                <p class="mt-1 text-[11px] text-surface-400">{{ tmpl.sections.map(s => getSectionMeta(s.section_type).displayName).join(' · ') }}</p>
              </div>
            </button>
          </div>
          <div class="mt-5 flex gap-3">
            <button class="btn-secondary flex-1 justify-center" @click="createBlankDraft">跳过，空白创建</button>
            <button class="btn-secondary flex-1 justify-center" @click="showTemplateSelect = false">取消</button>
          </div>
        </div>
      </div>
    </Teleport>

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
        <div class="surface-panel mx-4 w-full max-w-md px-6 py-8 max-h-[85vh] overflow-y-auto">
          <h3 class="text-lg font-bold text-surface-900">添加简历模块</h3>
          <p class="mt-2 text-sm leading-6 text-surface-500">选择要添加的模块类型，STAR 结构推荐用于项目与实习经历。</p>
          <div class="mt-6 grid gap-3">
            <button
              v-for="type in allSectionTypes"
              :key="type.value"
              class="flex items-center gap-4 rounded-[20px] border border-surface-200 bg-surface-50 px-4 py-4 text-left transition-colors hover:bg-surface-100"
              @click="addSection(type.value)"
            >
              <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="type.iconBg">
                <iconify-icon :icon="type.icon" :class="['text-xl', type.iconColor]"></iconify-icon>
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">{{ type.displayName }}</p>
                <p class="mt-1 text-xs text-surface-500">{{ type.desc }}</p>
              </div>
            </button>
          </div>
          <button class="btn-secondary mt-5 w-full justify-center" @click="showAddSection = false">取消</button>
        </div>
      </div>
    </Teleport>

    <!-- ══════════════════════════════════════════════════════
         全量优化进度弹窗
         ══════════════════════════════════════════════════════ -->
    <Teleport to="body">
      <div
        v-if="optimizingAll"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      >
        <div class="surface-panel mx-4 w-full max-w-md px-6 py-8 text-center">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <iconify-icon icon="mdi:auto-fix" class="text-4xl animate-pulse"></iconify-icon>
          </div>
          <h3 class="mt-5 text-lg font-bold text-surface-900">AI 正在优化简历</h3>
          <p class="mt-2 text-sm text-surface-500">
            正在分析 <strong>{{ optimizeProgress.current }}</strong> / <strong>{{ optimizeProgress.total }}</strong> 个模块
          </p>
          <!-- 进度条 -->
          <div class="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-100">
            <div
              class="h-full rounded-full bg-primary-500 transition-all duration-500"
              :style="{ width: (optimizeProgress.total > 0 ? Math.round(optimizeProgress.current / optimizeProgress.total * 100) : 0) + '%' }"
            ></div>
          </div>
          <p class="mt-3 text-xs text-surface-400">{{ optimizeProgress.label || '准备中...' }}</p>
          <p class="mt-4 text-xs text-surface-400">请耐心等待，完整优化可能需要 30-60 秒</p>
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
const optimizingAll = ref(false)
const riskChecking = ref(false)
const deleting = ref(false)
const parsing = ref(false)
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
const showTemplateSelect = ref(false)
const showPlainTextEditor = ref(false)
const textareaHeight = ref(520)
const selectedDraftId = ref(null)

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

// 全量优化结果
const allOptimizeResults = ref([])
const allOptimizePartial = ref(false)
const optimizeProgress = reactive({ current: 0, total: 0, label: '' })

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
const CHARS_PER_PAGE = 2200
const estimatedPages = computed(() => Math.max(1, Math.ceil(totalChars.value / CHARS_PER_PAGE)))

// 编辑表单 — 所有字段集中管理
const EMPTY_FORM = {
  // basic_info
  name: '', position: '', phone: '', email: '', city: '', portfolio: '',
  // education
  school: '', degree: '', major: '', gpa: '', period: '', courses: '',
  // project / internship / work_experience (STAR)
  title: '', role: '', tech_stack: '',
  situation: '', task: '', action: '', result: '',
  original_text: '',
  // skill
  skills: [], skill_category: '', skill_level: '',
  // certificate
  certificates: [],
  // job_intention
  intention_position: '', intention_city: '', intention_salary: '', intention_type: '',
  // self_evaluation
  self_eval_text: '',
}
const editForm = reactive({ ...EMPTY_FORM })

// ── 简历模板定义 ──
const resumeTemplates = [
  {
    key: 'frontend', name: '前端开发简历', desc: '突出前端框架、项目作品与 UI/UX 能力',
    icon: 'mdi:monitor-dashboard', iconBg: 'bg-accent-50', iconColor: 'text-accent-600',
    sections: [
      { section_type: 'basic_info', order_index: 0 },
      { section_type: 'job_intention', order_index: 1 },
      { section_type: 'education', order_index: 2 },
      { section_type: 'skill', order_index: 3 },
      { section_type: 'project', order_index: 4 },
      { section_type: 'internship', order_index: 5 },
      { section_type: 'certificate', order_index: 6 },
      { section_type: 'self_evaluation', order_index: 7 },
    ],
  },
  {
    key: 'backend', name: '后端开发简历', desc: '突出后端技术栈、系统设计与项目经验',
    icon: 'mdi:server', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700',
    sections: [
      { section_type: 'basic_info', order_index: 0 },
      { section_type: 'job_intention', order_index: 1 },
      { section_type: 'education', order_index: 2 },
      { section_type: 'skill', order_index: 3 },
      { section_type: 'internship', order_index: 4 },
      { section_type: 'project', order_index: 5 },
      { section_type: 'certificate', order_index: 6 },
      { section_type: 'self_evaluation', order_index: 7 },
    ],
  },
  {
    key: 'algorithm', name: '算法工程师简历', desc: '突出算法能力、论文成果与模型实践',
    icon: 'mdi:brain', iconBg: 'bg-primary-50', iconColor: 'text-primary-700',
    sections: [
      { section_type: 'basic_info', order_index: 0 },
      { section_type: 'job_intention', order_index: 1 },
      { section_type: 'education', order_index: 2 },
      { section_type: 'skill', order_index: 3 },
      { section_type: 'project', order_index: 4 },
      { section_type: 'internship', order_index: 5 },
      { section_type: 'certificate', order_index: 6 },
      { section_type: 'self_evaluation', order_index: 7 },
    ],
  },
  {
    key: 'testing', name: '测试开发简历', desc: '突出测试框架、自动化能力与质量保障经验',
    icon: 'mdi:bug-check-outline', iconBg: 'bg-amber-50', iconColor: 'text-amber-600',
    sections: [
      { section_type: 'basic_info', order_index: 0 },
      { section_type: 'job_intention', order_index: 1 },
      { section_type: 'education', order_index: 2 },
      { section_type: 'skill', order_index: 3 },
      { section_type: 'project', order_index: 4 },
      { section_type: 'internship', order_index: 5 },
      { section_type: 'certificate', order_index: 6 },
      { section_type: 'self_evaluation', order_index: 7 },
    ],
  },
  {
    key: 'blank', name: '空白简历', desc: '从零开始自由构建，适合有明确结构的用户',
    icon: 'mdi:file-document-outline', iconBg: 'bg-surface-100', iconColor: 'text-surface-600',
    sections: [],
  },
]

// ── 模块类型元数据（扩展版） ──
const allSectionTypes = [
  { value: 'basic_info', displayName: '个人信息', desc: '姓名、联系方式、求职意向', icon: 'mdi:account-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-700' },
  { value: 'job_intention', displayName: '求职意向', desc: '期望职位、城市、薪资', icon: 'mdi:target', iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
  { value: 'education', displayName: '教育经历', desc: '学校、专业、学位、成绩', icon: 'mdi:school-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-700' },
  { value: 'project', displayName: '项目经历', desc: 'STAR 结构描述项目', icon: 'mdi:folder-open-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600' },
  { value: 'internship', displayName: '实习经历', desc: 'STAR 结构描述实习', icon: 'mdi:briefcase-outline', iconBg: 'bg-amber-50', iconColor: 'text-amber-600' },
  { value: 'work_experience', displayName: '工作经历', desc: '全职工作经历描述', icon: 'mdi:office-building-outline', iconBg: 'bg-indigo-50', iconColor: 'text-indigo-600' },
  { value: 'skill', displayName: '专业技能', desc: '技术栈、工具链', icon: 'mdi:lightning-bolt-outline', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
  { value: 'certificate', displayName: '荣誉奖项', desc: '证书、奖项、荣誉', icon: 'mdi:certificate-outline', iconBg: 'bg-rose-50', iconColor: 'text-rose-600' },
  { value: 'self_evaluation', displayName: '自我评价', desc: '个人优势、职业规划', icon: 'mdi:account-star-outline', iconBg: 'bg-violet-50', iconColor: 'text-violet-600' },
  { value: 'other', displayName: '其他信息', desc: '自由格式补充内容', icon: 'mdi:dots-horizontal-circle-outline', iconBg: 'bg-surface-100', iconColor: 'text-surface-600' },
]

const sectionMetaMap = Object.fromEntries(allSectionTypes.map((t) => [t.value, t]))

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

/** 获取段落简短摘要（左侧列表用，永远不显示 JSON） */
function getSectionSummary(section) {
  if (section.optimized_text) return section.optimized_text.slice(0, 40) + (section.optimized_text.length > 40 ? '...' : '')
  if (!section.original_text) return '待填写'
  if (section.original_text.startsWith('{')) {
    try {
      const obj = JSON.parse(section.original_text)
      if (obj.content && typeof obj.content === 'string') {
        const txt = obj.content.trim()
        return txt ? txt.slice(0, 40) + (txt.length > 40 ? '...' : '') : '待填写'
      }
      // For structured data, show the first non-empty string value
      const values = Object.values(obj).filter(v => typeof v === 'string' && v.trim())
      if (values.length) return values[0].slice(0, 40) + (values[0].length > 40 ? '...' : '')
      // All fields empty — don't show JSON
      return '待填写'
    } catch {}
  }
  // Plain text — never show if it looks like JSON (edge case: malformed save)
  const text = section.original_text || ''
  if (text.startsWith('{') || text.startsWith('[')) return '待填写'
  if (text.trim()) return text.slice(0, 40) + (text.length > 40 ? '...' : '')
  return '待填写'
}

/** 格式化技能展示（处理数组和 JSON） */
function formatSkills(section) {
  try {
    const text = section.original_text || ''
    if (text.startsWith('{')) {
      const parsed = JSON.parse(text)
      const skills = parsed.skills
      if (Array.isArray(skills) && skills.length) return skills.join('、')
      if (typeof skills === 'string' && skills.trim()) return skills
      // 没有有效 skills 字段时返回空
      return ''
    }
  } catch { /* not JSON */ }
  return section.original_text || ''
}

/** 提取 section 的可读文本（处理 JSON 格式的 original_text） */
function extractDisplayText(section) {
  const text = section.original_text || ''
  if (!text) return ''
  try {
    if (text.startsWith('{') || text.startsWith('[')) {
      const parsed = JSON.parse(text)
      if (parsed.content) return parsed.content
      if (parsed.self_eval_text) return parsed.self_eval_text
      const values = Object.values(parsed).filter(v => typeof v === 'string' && v.trim())
      if (values.length) return values.join('\n')
      return ''
    }
  } catch { /* not JSON, return as-is */ }
  return text
}

/** 解析 original_text JSON，返回指定字段 */
function getSectionField(section, field) {
  try {
    if (section.original_text?.startsWith('{')) {
      const parsed = JSON.parse(section.original_text)
      // Handle PDF content wrapper format: return content text for display
      if (parsed.source === 'pdf' && parsed.content && !parsed[field]) {
        return ''
      }
      return parsed[field] || ''
    }
  } catch { /* ignore */ }
  return ''
}

/** 解析 original_text JSON，返回指定数组字段 */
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
  if (parts.length) return parts.join('；')
  // 尝试从 original_text JSON 中提取 STAR 字段
  try {
    const text = section.original_text || ''
    if (text.startsWith('{')) {
      const parsed = JSON.parse(text)
      if (parsed.situation) parts.push(`【背景】${parsed.situation}`)
      if (parsed.task) parts.push(`【任务】${parsed.task}`)
      if (parsed.action) parts.push(`【行动】${parsed.action}`)
      if (parsed.result) parts.push(`【成果】${parsed.result}`)
      if (parts.length) return parts.join('；')
      // 如果 STAR 字段全为空，返回其他非空字段
      const meaningful = Object.entries(parsed)
        .filter(([k, v]) => v && typeof v === 'string' && v.trim() && !['title', 'period', 'role', 'tech_stack'].includes(k))
        .map(([, v]) => v)
      if (meaningful.length) return meaningful.join('；')
      return ''
    }
  } catch { /* not JSON */ }
  return section.original_text || ''
}

// ── 草稿卡片辅助 ──
function getCompleteness(draft) {
  const sections = draft.sections || []
  if (!sections.length) return 0
  let filledCount = 0
  for (const s of sections) {
    const hasContent = s.optimized_text || s.original_text || s.star_s || s.star_t || s.star_a || s.star_r
    if (hasContent) filledCount++
  }
  return Math.round((filledCount / sections.length) * 100)
}
function getCompletenessColor(draft) {
  const c = getCompleteness(draft)
  if (c >= 80) return 'text-secondary-600'
  if (c >= 40) return 'text-accent-600'
  return 'text-surface-500'
}
function getCompletenessBarColor(draft) {
  const c = getCompleteness(draft)
  if (c >= 80) return 'bg-secondary-500'
  if (c >= 40) return 'bg-accent-500'
  return 'bg-surface-300'
}
function getDraftSource(draft) {
  const sections = draft.sections || []
  if (!sections.length) return ''
  const allOther = sections.every(s => s.section_type === 'other')
  if (allOther && sections.length === 1 && (sections[0].original_text || '').length > 500) return 'PDF 导入'
  const hasStar = sections.some(s => s.section_type === 'project' || s.section_type === 'internship')
  if (hasStar && sections.length >= 4) return '模板生成'
  if (sections.length <= 2 && !allOther) return '手动创建'
  return sections.length >= 4 ? '模板生成' : '手动创建'
}
function getDraftIcon(draft) {
  const source = getDraftSource(draft)
  if (source === 'PDF 导入') return 'mdi:file-pdf-box'
  if (source === '模板生成') return 'mdi:file-document-multiple-outline'
  return 'mdi:file-document-edit-outline'
}
function getDraftIconBg(draft) {
  const source = getDraftSource(draft)
  if (source === 'PDF 导入') return 'bg-rose-50'
  if (source === '模板生成') return 'bg-secondary-50'
  return 'bg-primary-50'
}
function getDraftIconColor(draft) {
  const source = getDraftSource(draft)
  if (source === 'PDF 导入') return 'text-rose-600'
  if (source === '模板生成') return 'text-secondary-600'
  return 'text-primary-600'
}
function getDraftStatusBadge(draft) {
  const sections = draft.sections || []
  const hasRisk = sections.some(s => {
    try { const flags = JSON.parse(s.risk_flags || '[]'); return flags.length > 0 } catch { return false }
  })
  if (hasRisk) return { text: '有风险项', class: 'rounded-full bg-rose-50 text-rose-700 px-2.5 py-0.5 text-[11px] font-medium' }
  if (draft.status === 'finalized') return { text: '已定稿', class: 'rounded-full bg-secondary-50 text-secondary-700 px-2.5 py-0.5 text-[11px] font-medium' }
  const completeness = getCompleteness(draft)
  if (completeness >= 80) return { text: '已优化', class: 'rounded-full bg-secondary-50 text-secondary-700 px-2.5 py-0.5 text-[11px] font-medium' }
  if (completeness > 0) return { text: '编辑中', class: 'rounded-full bg-surface-100 text-surface-600 px-2.5 py-0.5 text-[11px] font-medium' }
  return { text: '待完善', class: 'rounded-full bg-amber-50 text-amber-700 px-2.5 py-0.5 text-[11px] font-medium' }
}
function getModuleSummary(draft) {
  const sections = draft.sections || []
  if (!sections.length) return ''
  const names = sections.slice(0, 4).map(s => getSectionMeta(s.section_type).displayName)
  const text = names.join(' · ')
  if (sections.length > 4) return text + ` 等${sections.length}个模块`
  return text
}

// ── 草稿列表操作 ──
async function loadDrafts() {
  loadingDrafts.value = true
  try {
    const res = await resumeApi.listDrafts()
    if (res.code === 0) drafts.value = Array.isArray(res.data) ? res.data : []
  } catch (err) { console.error('加载草稿列表失败', err) }
  finally { loadingDrafts.value = false }
}

function startCreateDraft() {
  if (parsedText.value && parseStatus.value === 'done') {
    createBlankDraft()
  } else {
    showTemplateSelect.value = true
  }
}

async function createBlankDraft() {
  showTemplateSelect.value = false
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

async function createDraftWithTemplate(templateKey) {
  showTemplateSelect.value = false
  creating.value = true
  try {
    const template = resumeTemplates.find(t => t.key === templateKey)
    const version = template ? template.name : 'V1.0'
    const res = await resumeApi.createDraft(version)
    if (res.code === 0 && res.data) {
      const draft = res.data
      // 按模板创建模块
      if (template && template.sections.length > 0) {
        for (const secTmpl of template.sections) {
          try {
            const secRes = await resumeApi.updateSection(draft.id, 0, {
              section_type: secTmpl.section_type,
              order_index: secTmpl.order_index,
            })
            if (secRes.code === 0 && secRes.data) {
              draft.sections = draft.sections || []
              draft.sections.push(secRes.data)
            }
          } catch (err) { console.error(`创建模块 ${secTmpl.section_type} 失败`, err) }
        }
        // 重新加载完整草稿
        const detailRes = await resumeApi.getDraft(draft.id)
        if (detailRes.code === 0 && detailRes.data) {
          openDraft(detailRes.data)
          return
        }
      }
      openDraft(draft)
    }
  } catch (err) { console.error('从模板创建草稿失败', err) }
  finally { creating.value = false }
}

// ── 复制草稿 ──
async function handleCopyDraft(draft) {
  creating.value = true
  try {
    // 创建新草稿
    const newRes = await resumeApi.createDraft((draft.version || 'V1.0') + ' 副本')
    if (newRes.code !== 0 || !newRes.data) { console.error('创建副本失败'); return }
    const newDraft = newRes.data
    // 复制所有模块
    const sections = (draft.sections || []).sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
    for (const sec of sections) {
      try {
        await resumeApi.updateSection(newDraft.id, 0, {
          section_type: sec.section_type,
          order_index: sec.order_index,
          original_text: sec.original_text,
          star_s: sec.star_s,
          star_t: sec.star_t,
          star_a: sec.star_a,
          star_r: sec.star_r,
        })
      } catch (err) { console.error('复制模块失败', err) }
    }
    await loadDrafts()
  } catch (err) { console.error('复制草稿失败', err) }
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

// ── PDF 文本 → 模块拆分 ──
// Header keywords: only terms that reliably appear as section titles (short, unambiguous)
const MODULE_KEYWORDS = {
  'personal_info': ['个人信息', '基本信息', '联系方式', '个人简介'],
  'job_intention': ['求职意向', '应聘岗位', '目标岗位', '期望岗位', '意向岗位'],
  'education': ['教育经历', '教育背景', '毕业院校', '学习经历'],
  'work_experience': ['实习经历', '工作经历', '任职经历', '职业经历', '工作经验', '实习经验'],
  'project_experience': ['项目经历', '项目经验', '项目介绍', '项目描述'],
  'skills': ['专业技能', '技能清单', '技术栈', '技能特长', '个人技能', '技术能力'],
  'awards': ['荣誉奖项', '获奖经历', '获奖情况', '荣誉证书', '竞赛获奖', '所获荣誉'],
  'self_evaluation': ['自我评价', '个人评价', '个人总结', '自我介绍', '个人优势'],
}

const CONTENT_FEATURES = {
  'personal_info': /(?:1[3-9]\d{9})|(?:[\w.-]+@[\w.-]+\.\w+)|(?:github\.com|gitee\.com)/i,
  'education': /(?:大学|学院|本科|硕士|博士|GPA|专业|学历|毕业|\d{4}[.年]\d{1,2}[-~至]\d{4}[.年]\d{1,2})/,
  'skills': /(?:Java|Python|Spring|MySQL|Redis|Vue|React|Docker|Linux|Kubernetes|Go|Node|TypeScript|C\+\+|Git|AWS|Nginx|SQL|MongoDB|Kafka|Elasticsearch)/i,
  'awards': /(?:奖学金|竞赛|证书|一等奖|二等奖|三等奖|优秀学生|荣誉称号|CET-[46]|托福|雅思|软考)/,
  'project_experience': /(?:技术栈|项目职责|个人贡献|项目成果|项目描述)/,
}

function parseResumeTextToModules(rawText) {
  if (!rawText || !rawText.trim()) return []

  const lines = rawText.split(/\r?\n/)
  const modules = []
  let currentType = null
  let currentContent = []
  let currentTitle = ''
  let orderIndex = 0

  // Phase 1: 基于标题关键词拆分
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) { currentContent.push(''); continue }

    // Check if this line looks like a section header (short, no heavy punctuation)
    const isHeaderLike = trimmed.length <= 40 && !/[。；！？]/.test(trimmed)

    let matchedType = null
    if (isHeaderLike) {
      for (const [type, keywords] of Object.entries(MODULE_KEYWORDS)) {
        if (keywords.some(kw => trimmed.includes(kw))) {
          matchedType = type
          break
        }
      }
    }

    if (matchedType) {
      // Save previous module
      if (currentType && currentContent.length > 0) {
        const content = currentContent.join('\n').trim()
        if (content) {
          modules.push({
            section_type: currentType,
            order_index: orderIndex++,
            title: currentTitle || getSectionMetaFromMap(currentType).displayName,
            content,
            confidence: 0.9,
          })
        }
      }
      currentType = matchedType
      currentContent = []
      currentTitle = trimmed
    } else {
      if (!currentType) {
        // No section header found yet — collect in preamble
        currentType = '_preamble'
        currentTitle = ''
      }
      currentContent.push(trimmed)
    }
  }

  // Save last module
  if (currentType && currentContent.length > 0) {
    const content = currentContent.join('\n').trim()
    if (content) {
      modules.push({
        section_type: currentType === '_preamble' ? 'basic_info' : currentType,
        order_index: orderIndex++,
        title: currentTitle || (currentType === '_preamble' ? '个人信息' : getSectionMetaFromMap(currentType).displayName),
        content,
        confidence: currentType === '_preamble' ? 0.5 : 0.9,
      })
    }
  }

  // Phase 2: 如果只识别出很少模块（如只有 1 个），根据内容特征二次拆分
  if (modules.length <= 1 && rawText.length > 300) {
    return fallbackParseByFeatures(rawText, orderIndex)
  }

  // Phase 3: 将内部类型映射为应用实际使用的 section_type
  const TYPE_NORMALIZE = {
    '_preamble': 'basic_info',
    'personal_info': 'basic_info',
    'project_experience': 'project',
    'work_experience': 'internship',
    'skills': 'skill',
    'awards': 'certificate',
  }
  for (const m of modules) {
    if (TYPE_NORMALIZE[m.section_type]) {
      m.section_type = TYPE_NORMALIZE[m.section_type]
      m.title = getSectionMetaFromMap(m.section_type).displayName
    }
  }

  // Phase 4: 去重合并同类型模块
  const merged = []
  const seen = new Set()
  for (const m of modules) {
    if (seen.has(m.section_type)) {
      const existing = merged.find(x => x.section_type === m.section_type)
      if (existing) {
        existing.content += '\n' + m.content
        existing.confidence = Math.max(existing.confidence, m.confidence)
      }
    } else {
      seen.add(m.section_type)
      merged.push(m)
    }
  }

  // Renumber order_index
  merged.forEach((m, i) => { m.order_index = i })

  return merged
}

function fallbackParseByFeatures(rawText, startOrder) {
  // Split by blank lines into paragraphs
  const paragraphs = rawText.split(/\n\s*\n/).filter(p => p.trim())
  const modules = []
  let orderIndex = startOrder || 0

  for (const para of paragraphs) {
    const trimmed = para.trim()
    if (!trimmed || trimmed.length < 5) continue

    // Score each paragraph against features
    const scores = {}
    for (const [type, regex] of Object.entries(CONTENT_FEATURES)) {
      scores[type] = (trimmed.match(regex) || []).length
    }

    // Check for education keywords
    if (trimmed.match(/(?:大学|学院|本科|硕士|博士|GPA|专业|学历)/)) {
      scores['education'] = (scores['education'] || 0) + 2
    }
    // Check for project keywords
    if (trimmed.match(/(?:技术栈|项目|职责|成果|开发|实现|设计|优化|搭建)/)) {
      scores['project_experience'] = (scores['project_experience'] || 0) + 1
    }
    // Check for work experience
    if (trimmed.match(/(?:实习|公司|岗位|部门|负责|参与)/)) {
      scores['work_experience'] = (scores['work_experience'] || 0) + 1
    }

    // Find best match
    let bestType = 'other'
    let bestScore = 0
    for (const [type, score] of Object.entries(scores)) {
      if (score > bestScore) { bestScore = score; bestType = type }
    }

    // Map type names
    const typeMap = {
      'personal_info': 'basic_info',
      'education': 'education',
      'skills': 'skill',
      'awards': 'certificate',
      'project_experience': 'project',
      'work_experience': 'internship',
      'other': 'other',
    }

    const sectionType = typeMap[bestType] || 'other'
    const confidence = Math.min(0.8, bestScore / 5)

    modules.push({
      section_type: sectionType,
      order_index: orderIndex++,
      title: getSectionMetaFromMap(sectionType).displayName,
      content: trimmed,
      confidence,
    })
  }

  return modules
}

function getSectionMetaFromMap(type) {
  const map = {
    'basic_info': { displayName: '个人信息' },
    'personal_info': { displayName: '个人信息' },
    'job_intention': { displayName: '求职意向' },
    'education': { displayName: '教育经历' },
    'project': { displayName: '项目经历' },
    'project_experience': { displayName: '项目经历' },
    'internship': { displayName: '实习经历' },
    'work_experience': { displayName: '工作经历' },
    'skill': { displayName: '专业技能' },
    'skills': { displayName: '专业技能' },
    'certificate': { displayName: '荣誉奖项' },
    'awards': { displayName: '荣誉奖项' },
    'self_evaluation': { displayName: '自我评价' },
    'other': { displayName: '其他信息' },
  }
  return map[type] || { displayName: '其他信息' }
}

// Store raw PDF text for re-parsing
const rawPdfText = ref('')

async function populateDraftFromParsedText(draft, text) {
  if (!text) return
  rawPdfText.value = text
  const modules = parseResumeTextToModules(text)

  if (!modules.length) {
    // Fallback: create a single "other" section
    try {
      await resumeApi.updateSection(draft.id, 0, { section_type: 'other', order_index: 0, original_text: text })
    } catch (err) { console.error('填充解析文本失败', err) }
    return
  }

  // Create sections for each module
  for (const mod of modules) {
    try {
      const payload = {
        section_type: mod.section_type,
        order_index: mod.order_index,
        original_text: JSON.stringify({
          content: mod.content,
          title: mod.title,
          confidence: mod.confidence,
          source: 'pdf',
        }),
      }
      await resumeApi.updateSection(draft.id, 0, payload)
    } catch (err) { console.error(`创建模块 ${mod.section_type} 失败`, err) }
  }
}

// 重新识别模块（基于 rawText）
async function handleReparseModules() {
  if (!currentDraft.value || !rawPdfText.value) return
  saving.value = true
  try {
    // Delete all existing sections (local removal)
    currentDraft.value.sections = []
    // Re-parse
    const modules = parseResumeTextToModules(rawPdfText.value)
    for (const mod of modules) {
      try {
        const payload = {
          section_type: mod.section_type,
          order_index: mod.order_index,
          original_text: JSON.stringify({
            content: mod.content,
            title: mod.title,
            confidence: mod.confidence,
            source: 'pdf',
          }),
        }
        const res = await resumeApi.updateSection(currentDraft.value.id, 0, payload)
        if (res.code === 0 && res.data) {
          currentDraft.value.sections.push(res.data)
        }
      } catch (err) { console.error(`重新创建模块 ${mod.section_type} 失败`, err) }
    }
    currentSection.value = currentDraft.value.sections?.[0] || null
    loadSectionToForm()
  } catch (err) { console.error('重新识别模块失败', err) }
  finally { saving.value = false }
}

// 修改模块类型
async function handleChangeSectionType(newType) {
  if (!currentSection.value || !currentDraft.value) return
  saving.value = true
  try {
    const sec = currentSection.value
    const res = await resumeApi.updateSection(currentDraft.value.id, sec.id, {
      section_type: newType,
    })
    if (res.code === 0 && res.data) {
      const idx = currentDraft.value.sections.findIndex(s => s.id === sec.id)
      if (idx !== -1) {
        currentDraft.value.sections[idx] = { ...currentDraft.value.sections[idx], section_type: newType }
        currentSection.value = currentDraft.value.sections[idx]
      }
      loadSectionToForm()
    }
  } catch (err) { console.error('修改模块类型失败', err) }
  finally { saving.value = false }
}

// ── 导航 ──
async function openDraft(draft) {
  selectedDraftId.value = draft.id
  clearAriResults()
  allOptimizeResults.value = []
  // Always fetch full draft details to ensure sections data is complete
  try {
    const res = await resumeApi.getDraft(draft.id)
    if (res.code === 0 && res.data) {
      currentDraft.value = res.data
    } else {
      currentDraft.value = draft
    }
  } catch {
    currentDraft.value = draft
  }
  currentSection.value = currentDraft.value.sections?.[0] || null
  loadSectionToForm()
  phase.value = 'edit'
}

function backToList() { phase.value = 'list'; currentDraft.value = null; currentSection.value = null; clearAriResults(); allOptimizeResults.value = []; loadDrafts() }
function backToEdit() { phase.value = 'edit' }
function openPreview() {
  if (currentSection.value && isFormDirty()) handleSaveSection()
  phase.value = 'preview'
}

// ── 模块选择（修复：保存旧模块后再切换，避免状态污染） ──
function selectSection(section) {
  if (currentSection.value?.id === section.id) return
  if (currentSection.value && isFormDirty()) {
    // Capture payload before switching — buildSectionPayload reads currentSection
    const prevSectionId = currentSection.value.id
    const prevPayload = buildSectionPayload()
    const draftId = currentDraft.value?.id
    if (draftId && prevSectionId) {
      resumeApi.updateSection(draftId, prevSectionId, prevPayload).then(res => {
        if (res.code === 0 && res.data) {
          const idx = currentDraft.value?.sections?.findIndex(s => s.id === prevSectionId)
          if (idx !== -1) currentDraft.value.sections[idx] = { ...currentDraft.value.sections[idx], ...res.data }
        }
      }).catch(() => {})
    }
  }
  currentSection.value = section
  showPlainTextEditor.value = false // loadSectionToForm will set true if PDF section
  loadSectionToForm()
  clearAriResults()
}

// ── 删除单个模块 ──
async function deleteSection(section) {
  if (!currentDraft.value || !confirm(`确认删除模块"${getSectionMeta(section.section_type).displayName}"？此操作不可撤销。`)) return
  try {
    currentDraft.value.sections = currentDraft.value.sections.filter((s) => s.id !== section.id)
    if (currentSection.value?.id === section.id) {
      currentSection.value = currentDraft.value.sections?.[0] || null
      loadSectionToForm()
    }
    clearAriResults()
  } catch (err) { console.error('删除模块失败', err) }
}

// ── 纯文本模式切换 ──
function togglePlainTextMode() {
  showPlainTextEditor.value = !showPlainTextEditor.value
  if (showPlainTextEditor.value && !editForm.original_text) {
    // Generate readable text from structured form fields
    const sec = currentSection.value
    if (!sec) return
    const st = sec.section_type
    if (st === 'basic_info') {
      const parts = []
      if (editForm.name) parts.push(`姓名：${editForm.name}`)
      if (editForm.phone) parts.push(`电话：${editForm.phone}`)
      if (editForm.email) parts.push(`邮箱：${editForm.email}`)
      if (editForm.position) parts.push(`求职意向：${editForm.position}`)
      if (editForm.city) parts.push(`城市：${editForm.city}`)
      if (editForm.portfolio) parts.push(`作品集：${editForm.portfolio}`)
      editForm.original_text = parts.join('\n')
    } else if (st === 'education') {
      const parts = []
      if (editForm.school) parts.push(editForm.school)
      if (editForm.major) parts.push(`专业：${editForm.major}`)
      if (editForm.degree) parts.push(`学位：${editForm.degree}`)
      if (editForm.period) parts.push(`时间：${editForm.period}`)
      if (editForm.gpa) parts.push(`GPA：${editForm.gpa}`)
      editForm.original_text = parts.join('\n')
    } else if (st === 'project' || st === 'internship' || st === 'work_experience') {
      const parts = []
      if (editForm.title) parts.push(editForm.title)
      if (editForm.period) parts.push(`时间：${editForm.period}`)
      if (editForm.role) parts.push(`角色：${editForm.role}`)
      if (editForm.tech_stack) parts.push(`技术栈：${editForm.tech_stack}`)
      if (editForm.situation) parts.push(`背景：${editForm.situation}`)
      if (editForm.task) parts.push(`任务：${editForm.task}`)
      if (editForm.action) parts.push(`行动：${editForm.action}`)
      if (editForm.result) parts.push(`成果：${editForm.result}`)
      editForm.original_text = parts.join('\n')
    } else if (st === 'skill') {
      editForm.original_text = editForm.skills.join('、')
    }
  }
}

// ── 表单 ↔ 模块数据（修复：严格按 section_type 分流） ──
function resetEditForm() {
  Object.assign(editForm, { ...EMPTY_FORM, certificates: [], skills: [] })
}

/** 从 PDF 原文中尝试提取个人信息字段 */
function extractBasicInfoFromText(text) {
  const result = {}
  const phoneMatch = text.match(/1[3-9]\d{9}/)
  if (phoneMatch) result.phone = phoneMatch[0]
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/)
  if (emailMatch) result.email = emailMatch[0]
  const githubMatch = text.match(/github\.com\/[\w-]+/i)
  if (githubMatch) result.portfolio = 'https://' + githubMatch[0]
  // Try to find name: first short line (2-4 chars, no digits/punctuation)
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
  for (const line of lines.slice(0, 5)) {
    if (line.length >= 2 && line.length <= 5 && /^[一-龥]+$/.test(line)) {
      result.name = line; break
    }
  }
  return result
}

/** 从 PDF 原文中尝试提取教育信息字段 */
function extractEducationFromText(text) {
  const result = {}
  const schoolMatch = text.match(/([一-龥]+(?:大学|学院|University))/i)
  if (schoolMatch) result.school = schoolMatch[1]
  const majorMatch = text.match(/(?:专业[：:]?\s*)([一-龥\w]+)/i)
  if (majorMatch) result.major = majorMatch[1]
  const degreeMatch = text.match(/(本科|硕士|博士|学士|研究生|MBA)/)
  if (degreeMatch) result.degree = degreeMatch[1]
  const periodMatch = text.match(/(\d{4}[\.\-\/年]\d{1,2}[\s\S]{0,5}[-~至—]\s*\d{4}[\.\-\/年]\d{1,2})/)
  if (periodMatch) result.period = periodMatch[1]
  const gpaMatch = text.match(/(?:GPA|绩点)[：:\s]*([0-9.\/]+)/i)
  if (gpaMatch) result.gpa = gpaMatch[1]
  return result
}

/** 从 PDF 原文中尝试提取项目/实习信息字段 */
function extractProjectFromText(text) {
  const result = {}
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
  // First non-empty line might be project/company name
  if (lines[0] && lines[0].length <= 40) result.title = lines[0]
  const periodMatch = text.match(/(\d{4}[\.\-\/年]\d{1,2}[\s\S]{0,5}[-~至—]\s*(?:\d{4}[\.\-\/年]\d{1,2}|至今|present))/i)
  if (periodMatch) result.period = periodMatch[1]
  const techMatch = text.match(/(?:技术栈|技术|Tech)[：:\s]*([\s\S]{5,80}?)(?:\n|$)/i)
  if (techMatch) result.tech_stack = techMatch[1].trim()
  return result
}

function loadSectionToForm() {
  const sec = currentSection.value
  resetEditForm()
  if (!sec) return

  let parsed = {}
  try { if (sec.original_text?.startsWith('{')) parsed = JSON.parse(sec.original_text) } catch { /* ignore */ }

  // 检测 PDF 导入的 JSON 包装格式
  const isPdfWrapped = parsed.content && typeof parsed.content === 'string' && parsed.source === 'pdf'
  const rawContent = isPdfWrapped ? parsed.content : null

  if (isPdfWrapped) {
    showPlainTextEditor.value = true
    editForm.original_text = rawContent
  }

  const st = sec.section_type

  if (st === 'basic_info') {
    if (isPdfWrapped) {
      const extracted = extractBasicInfoFromText(rawContent)
      editForm.name = extracted.name || ''
      editForm.phone = extracted.phone || ''
      editForm.email = extracted.email || ''
      editForm.portfolio = extracted.portfolio || ''
    } else {
      editForm.name = parsed.name || ''
      editForm.position = parsed.position || ''
      editForm.phone = parsed.phone || ''
      editForm.email = parsed.email || ''
      editForm.city = parsed.city || ''
      editForm.portfolio = parsed.portfolio || ''
    }
  } else if (st === 'job_intention') {
    editForm.intention_position = parsed.intention_position || ''
    editForm.intention_city = parsed.intention_city || ''
    editForm.intention_salary = parsed.intention_salary || ''
    editForm.intention_type = parsed.intention_type || ''
  } else if (st === 'education') {
    if (isPdfWrapped) {
      const extracted = extractEducationFromText(rawContent)
      editForm.school = extracted.school || ''
      editForm.degree = extracted.degree || ''
      editForm.major = extracted.major || ''
      editForm.gpa = extracted.gpa || ''
      editForm.period = extracted.period || ''
    } else {
      editForm.school = parsed.school || ''
      editForm.degree = parsed.degree || ''
      editForm.major = parsed.major || ''
      editForm.gpa = parsed.gpa || ''
      editForm.period = parsed.period || ''
      editForm.courses = parsed.courses || ''
    }
  } else if (st === 'project' || st === 'internship' || st === 'work_experience') {
    if (isPdfWrapped) {
      const extracted = extractProjectFromText(rawContent)
      editForm.title = extracted.title || ''
      editForm.period = extracted.period || ''
      editForm.tech_stack = extracted.tech_stack || ''
    } else {
      editForm.title = parsed.title || ''
      editForm.period = parsed.period || ''
      editForm.role = parsed.role || ''
      editForm.tech_stack = parsed.tech_stack || ''
    }
    editForm.situation = sec.star_s || parsed.situation || ''
    editForm.task = sec.star_t || parsed.task || ''
    editForm.action = sec.star_a || parsed.action || ''
    editForm.result = sec.star_r || parsed.result || ''
    if (!isPdfWrapped && sec.original_text && !sec.original_text.startsWith('{')) {
      editForm.original_text = sec.original_text
    }
  } else if (st === 'skill') {
    if (isPdfWrapped) {
      // Try to extract skill keywords from content
      editForm.original_text = rawContent
    } else {
      editForm.skills = Array.isArray(parsed.skills) ? [...parsed.skills] : (sec.original_text && !sec.original_text.startsWith('{') ? sec.original_text.split(',').map((s) => s.trim()).filter(Boolean) : [])
      editForm.skill_category = parsed.skill_category || ''
      editForm.skill_level = parsed.skill_level || ''
    }
  } else if (st === 'certificate') {
    editForm.certificates = Array.isArray(parsed.certificates) ? [...parsed.certificates] : []
    if (isPdfWrapped) editForm.original_text = rawContent
  } else if (st === 'self_evaluation') {
    editForm.self_eval_text = isPdfWrapped ? rawContent : (parsed.self_eval_text || sec.original_text || '')
  } else {
    // 'other' 或未知类型 — 纯文本
    if (isPdfWrapped) {
      editForm.original_text = rawContent
    } else if (parsed.content && typeof parsed.content === 'string') {
      editForm.original_text = parsed.content
    } else {
      editForm.original_text = sec.original_text || ''
    }
  }

  snapshotForm()
}

function buildSectionPayload() {
  const sec = currentSection.value
  if (!sec) return {}
  const st = sec.section_type
  const payload = { section_type: st, order_index: sec.order_index || 0 }

  // If in plain-text mode and there's content, save as-is (no JSON wrapping)
  if (showPlainTextEditor.value && editForm.original_text) {
    payload.original_text = editForm.original_text
    return payload
  }

  if (st === 'basic_info') {
    const data = {
      name: editForm.name, position: editForm.position, phone: editForm.phone,
      email: editForm.email, city: editForm.city, portfolio: editForm.portfolio,
    }
    // Only serialize as JSON if at least one field has content
    const hasData = Object.values(data).some(v => !!v)
    if (hasData) {
      payload.original_text = JSON.stringify(data)
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else if (st === 'job_intention') {
    const data = {
      intention_position: editForm.intention_position, intention_city: editForm.intention_city,
      intention_salary: editForm.intention_salary, intention_type: editForm.intention_type,
    }
    const hasData = Object.values(data).some(v => !!v)
    if (hasData) {
      payload.original_text = JSON.stringify(data)
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else if (st === 'education') {
    const data = {
      school: editForm.school, degree: editForm.degree, major: editForm.major,
      gpa: editForm.gpa, period: editForm.period, courses: editForm.courses,
    }
    const hasData = Object.values(data).some(v => !!v)
    if (hasData) {
      payload.original_text = JSON.stringify(data)
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else if (st === 'project' || st === 'internship' || st === 'work_experience') {
    payload.star_s = editForm.situation; payload.star_t = editForm.task
    payload.star_a = editForm.action; payload.star_r = editForm.result
    const data = {
      title: editForm.title, period: editForm.period, role: editForm.role, tech_stack: editForm.tech_stack,
      situation: editForm.situation, task: editForm.task, action: editForm.action, result: editForm.result,
    }
    const hasData = Object.values(data).some(v => !!v)
    if (hasData) {
      payload.original_text = JSON.stringify(data)
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else if (st === 'skill') {
    const hasData = editForm.skills.length > 0 || editForm.skill_category || editForm.skill_level
    if (hasData) {
      payload.original_text = JSON.stringify({
        skills: editForm.skills, skill_category: editForm.skill_category, skill_level: editForm.skill_level,
      })
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else if (st === 'certificate') {
    if (editForm.certificates.length > 0) {
      payload.original_text = JSON.stringify({ certificates: editForm.certificates })
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else if (st === 'self_evaluation') {
    if (editForm.self_eval_text) {
      payload.original_text = JSON.stringify({ self_eval_text: editForm.self_eval_text })
    } else {
      payload.original_text = editForm.original_text || sec.original_text || ''
    }
  } else {
    payload.original_text = editForm.original_text || ''
  }
  return payload
}

// Snapshot of form state when loaded, used to detect actual changes
let formSnapshot = ''

function snapshotForm() {
  formSnapshot = JSON.stringify(editForm)
}

function isFormDirty() {
  return JSON.stringify(editForm) !== formSnapshot
}

// ── 保存 ──
async function handleSaveSection() {
  if (!currentSection.value || !currentDraft.value) return
  saving.value = true
  const savingSection = currentSection.value
  const draftId = currentDraft.value.id
  try {
    const payload = buildSectionPayload()
    const sectionId = savingSection.id || 0
    const res = await resumeApi.updateSection(draftId, sectionId, payload)
    if (res.code === 0 && res.data) {
      const idx = currentDraft.value.sections.findIndex((s) => s.id === savingSection.id)
      if (idx !== -1) currentDraft.value.sections[idx] = { ...currentDraft.value.sections[idx], ...res.data }
      else if (sectionId === 0) currentDraft.value.sections.push(res.data)
      if (currentSection.value?.id === savingSection.id) {
        const updated = currentDraft.value.sections.find((s) => s.id === (res.data.id || savingSection.id))
        if (updated) currentSection.value = updated
      }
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
    const res = await resumeApi.updateSection(currentDraft.value.id, 0, {
      section_type: sectionType,
      order_index: (currentDraft.value.sections?.length || 0),
    })
    if (res.code === 0 && res.data) {
      currentDraft.value.sections.push(res.data)
      currentSection.value = res.data
      loadSectionToForm()
      clearAriResults()
    }
  } catch (err) { console.error('添加模块失败', err) }
  finally { saving.value = false }
}

// ── AI 润色（单模块） ──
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
    // 确保有内容可优化
    if (!payload.original_text.trim()) {
      payload.original_text = buildSectionPayload().original_text || ''
    }
    const res = await resumeApi.optimizeSection(currentDraft.value.id, sec.id, payload)
    if (res.code === 0 && res.data) {
      optimizedText.value = res.data.optimized_text || ''
      optimizeSuggestions.value = res.data.suggestions || []
    }
  } catch (err) { console.error('AI 润色失败', err); optimizedText.value = 'AI 润色失败，请稍后重试。' }
  finally { optimizing.value = false }
}

// ── AI 润色（全量 — 逐模块调用） ──
async function handleOptimizeAll() {
  if (!currentDraft.value || optimizingAll.value) return
  const sections = currentDraft.value.sections || []
  if (!sections.length) return

  // 先保存当前编辑内容
  if (currentSection.value && isFormDirty()) {
    await handleSaveSection()
    // 重新获取最新数据
    try {
      const refreshed = await resumeApi.getDraft(currentDraft.value.id)
      if (refreshed.code === 0 && refreshed.data) {
        currentDraft.value = refreshed.data
      }
    } catch {}
  }

  const targetSections = currentDraft.value.sections || []
  if (!targetSections.length) return

  optimizingAll.value = true
  allOptimizeResults.value = []
  allOptimizePartial.value = false
  optimizeProgress.total = targetSections.length
  optimizeProgress.current = 0
  optimizeProgress.label = '准备中...'

  let successCount = 0

  for (const sec of targetSections) {
    optimizeProgress.current++
    optimizeProgress.label = `正在优化 ${getSectionMeta(sec.section_type).displayName}...`

    try {
      // 构建该模块的优化请求
      let originalText = sec.original_text || ''
      // 对于结构化模块，构建文本描述
      if (sec.section_type === 'basic_info') {
        try {
          const parsed = JSON.parse(sec.original_text || '{}')
          originalText = [parsed.name, parsed.position, parsed.phone, parsed.email].filter(Boolean).join(' | ')
        } catch { originalText = sec.original_text || '' }
      }
      if (!originalText.trim()) {
        // 对空模块标记为跳过
        allOptimizeResults.value.push({
          section_type: sec.section_type,
          section_id: sec.id,
          optimized_text: '',
          suggestions: ['该模块暂无内容，跳过优化'],
        })
        continue
      }

      const payload = {
        original_text: originalText,
        star_s: sec.star_s || null,
        star_t: sec.star_t || null,
        star_a: sec.star_a || null,
        star_r: sec.star_r || null,
      }

      const res = await resumeApi.optimizeSection(currentDraft.value.id, sec.id, payload)
      if (res.code === 0 && res.data) {
        const result = {
          section_type: sec.section_type,
          section_id: sec.id,
          optimized_text: res.data.optimized_text || '',
          suggestions: res.data.suggestions || [],
        }
        allOptimizeResults.value.push(result)
        if (result.optimized_text) successCount++
      } else {
        allOptimizeResults.value.push({
          section_type: sec.section_type,
          section_id: sec.id,
          optimized_text: '',
          suggestions: ['优化失败：' + (res.message || '未知错误')],
        })
      }
    } catch (err) {
      allOptimizeResults.value.push({
        section_type: sec.section_type,
        section_id: sec.id,
        optimized_text: '',
        suggestions: ['优化异常：' + (err.message || '网络错误')],
      })
    }
  }

  if (successCount < targetSections.length) {
    allOptimizePartial.value = true
  }

  optimizingAll.value = false
}

function adoptOptimizedText() {
  if (!currentSection.value) return
  const sec = currentSection.value
  const isStar = sec.section_type === 'project' || sec.section_type === 'internship' || sec.section_type === 'work_experience'

  currentSection.value = { ...sec, optimized_text: optimizedText.value }

  if (isStar) {
    editForm.action = optimizedText.value
    editForm.original_text = optimizedText.value
  } else {
    editForm.original_text = optimizedText.value
  }

  clearAriResults()
  handleSaveSection()
}

function adoptOneOptimization(result) {
  // 在整个 sections 中找到对应模块并更新
  const section = (currentDraft.value?.sections || []).find(s => s.id === result.section_id)
  if (section) {
    section.optimized_text = result.optimized_text
    // 如果正好是当前选中的模块，更新 editForm
    if (currentSection.value?.id === section.id) {
      const isStar = section.section_type === 'project' || section.section_type === 'internship' || section.section_type === 'work_experience'
      if (isStar) {
        editForm.action = result.optimized_text
        editForm.original_text = result.optimized_text
      } else {
        editForm.original_text = result.optimized_text
      }
      handleSaveSection()
    } else {
      // 后台保存 optimized_text
      resumeApi.updateSection(currentDraft.value.id, section.id, {
        section_type: section.section_type,
        original_text: section.original_text,
        star_s: section.star_s, star_t: section.star_t, star_a: section.star_a, star_r: section.star_r,
      }).catch(() => {})
    }
  }
  // 从结果列表移除
  allOptimizeResults.value = allOptimizeResults.value.filter(r => r.section_id !== result.section_id)
}

async function adoptAllOptimizations() {
  for (const result of allOptimizeResults.value) {
    adoptOneOptimization(result)
  }
  // 重新加载草稿
  if (currentDraft.value) {
    try {
      const refreshed = await resumeApi.getDraft(currentDraft.value.id)
      if (refreshed.code === 0 && refreshed.data) {
        currentDraft.value = refreshed.data
      }
    } catch {}
  }
  allOptimizeResults.value = []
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
const pdfExporting = ref(false)
async function handlePrintPdf() {
  if (!currentDraft.value) return
  pdfExporting.value = true
  try {
    const blob = await resumeApi.downloadPdf(currentDraft.value.id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `简历_${currentDraft.value.version || currentDraft.value.id}.pdf`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch {
    alert('PDF 导出失败，请稍后重试')
  } finally {
    pdfExporting.value = false
  }
}

// ── 技能管理 ──
function addSkill() { showSkillInput.value = true; nextTick(() => skillInputRef.value?.focus()) }
function addSkillConfirm() { if (newSkill.value.trim()) { editForm.skills.push(newSkill.value.trim()); newSkill.value = '' } showSkillInput.value = false }
function removeSkill(index) { editForm.skills.splice(index, 1) }

// ── 证书管理 ──
function addCertificate() { editForm.certificates.push({ name: '', level: '', time: '' }) }
function removeCertificate(index) { editForm.certificates.splice(index, 1) }

// ── 清空 AI 结果 ──
function clearAriResults() { optimizedText.value = ''; optimizeSuggestions.value = []; riskResult.value = null }

// ── 初始化 ──
loadDrafts()
</script>

<style scoped>
/* ── 打印样式 ── */
@media print {
  nav, header, aside, footer { display: none !important; }
  .app-shell > :not(main) { display: none !important; }
  .page-shell { max-width: none !important; padding: 0 !important; }
  button, .btn-primary, .btn-secondary { display: none !important; }
  .rounded-\[24px\].border-amber-200,
  .rounded-\[24px\].border-secondary-200 { display: none !important; }
  .surface-panel { border: none !important; box-shadow: none !important; }
  #resume-preview {
    max-width: none !important;
    box-shadow: none !important;
    margin: 0 !important;
    padding: 20mm !important;
    font-size: 13px !important;
    line-height: 1.6 !important;
    border: none !important;
    border-radius: 0 !important;
  }
  .flex.flex-col.gap-4.sm\:flex-row.sm\:items-end.sm\:justify-between { display: none !important; }
  .border-b.border-surface-200.bg-surface-50 { display: none !important; }
}

.resume-a4 {
  border: 1px solid rgba(221, 227, 236, 0.6);
  border-radius: 8px;
}

@page {
  size: A4;
  margin: 15mm;
}
</style>
