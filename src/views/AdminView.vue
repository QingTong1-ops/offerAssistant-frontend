<template>
  <div class="app-shell">
    <!-- 顶部栏 -->
    <header class="sticky top-0 z-30 border-b border-surface-200 bg-white/85 backdrop-blur-lg">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50">
            <Icon icon="mdi:shield-account" class="text-xl text-rose-600" />
          </div>
          <div>
            <h1 class="text-lg font-bold leading-tight text-surface-900">管理后台</h1>
            <p class="text-xs text-surface-400">系统管理与数据概览</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button class="btn-tonal text-xs" @click="goHome">
            <Icon icon="mdi:home-outline" class="text-base" />
            返回首页
          </button>
          <button class="rounded-xl px-4 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50" @click="handleLogout">
            <Icon icon="mdi:logout" class="mr-1 text-base" />
            退出管理
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <!-- 页面标题与标签切换 -->
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-bold text-surface-900">{{ currentTabLabel }}</h2>
          <p class="mt-1 text-sm text-surface-500">{{ currentTabDesc }}</p>
        </div>
        <div class="flex rounded-2xl bg-surface-100 p-1.5" role="tablist">
          <button
            v-for="tab in adminTabs"
            :key="tab.key"
            class="tab-btn rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300"
            :class="currentTab === tab.key
              ? 'bg-white text-surface-900 shadow-sm'
              : 'text-surface-500 hover:text-surface-700'"
            @click="switchTab(tab.key)"
          >
            <Icon :icon="tab.icon" class="mr-1.5 text-base" />
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- ═══════════ 数据面板 ═══════════ -->
      <section v-if="currentTab === 'dashboard'" class="space-y-8">
        <!-- 加载遮罩 -->
        <div v-if="loadingStats" class="flex items-center justify-center py-16">
          <Icon icon="mdi:loading" class="animate-spin text-2xl text-primary-500" />
          <span class="ml-3 text-sm text-surface-500">加载面板数据...</span>
        </div>

        <template v-else>
          <!-- 核心指标卡片 -->
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="(stat, idx) in dashboardStats" :key="stat.label" :class="['stat-card surface-panel px-5 py-5', `stagger-${idx + 1}`]">
              <div class="flex items-start justify-between">
                <div class="flex h-11 w-11 items-center justify-center rounded-2xl" :class="stat.iconBg">
                  <Icon :icon="stat.icon" :class="['text-xl', stat.iconColor]" />
                </div>
                <span v-if="stat.trend" class="rounded-full px-2 py-0.5 text-[11px] font-medium" :class="stat.trendClass">{{ stat.trend }}</span>
              </div>
              <p class="mt-4 text-3xl font-bold text-surface-900 tracking-tight">{{ stat.value }}</p>
              <p class="mt-2 text-sm text-surface-500">{{ stat.label }}</p>
            </div>
          </div>

          <!-- 用户列表 -->
          <div v-if="userList.length" class="surface-panel overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
              <div class="flex items-center gap-3">
                <Icon icon="mdi:account-group" class="text-xl text-primary-500" />
                <h3 class="text-lg font-semibold text-surface-900">用户列表</h3>
                <span class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-500">{{ userTotal }} 人</span>
              </div>
              <div class="flex gap-3">
                <div class="relative">
                  <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input
                    v-model="userKeyword"
                    type="text"
                    placeholder="搜索手机号 / 邮箱 / 姓名..."
                    class="input-field !rounded-xl !py-2.5 !pl-9 !pr-9 !text-sm"
                    @input="onUserSearch"
                  />
                  <button v-if="userKeyword" class="absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600" @click="userKeyword = ''; onUserSearch()">
                    <Icon icon="mdi:close-circle" class="text-sm" />
                  </button>
                </div>
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-y border-surface-100 bg-surface-50/50 text-surface-500">
                    <th class="py-3 pl-6 pr-2 font-medium">ID</th>
                    <th class="px-2 py-3 font-medium">手机号</th>
                    <th class="px-2 py-3 font-medium">邮箱</th>
                    <th class="px-2 py-3 font-medium">姓名</th>
                    <th class="hidden px-2 py-3 font-medium lg:table-cell">学校</th>
                    <th class="hidden px-2 py-3 font-medium lg:table-cell">目标岗位</th>
                    <th class="px-2 py-3 pr-6 font-medium">状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="u in userList"
                    :key="u.id"
                    class="border-b border-surface-50 transition-colors hover:bg-surface-50/60"
                  >
                    <td class="py-3.5 pl-6 pr-2">
                      <span class="rounded-full bg-surface-100 px-2 py-0.5 text-xs font-mono text-surface-500">{{ u.id }}</span>
                    </td>
                    <td class="px-2 py-3.5 text-surface-700">{{ u.phone || '-' }}</td>
                    <td class="px-2 py-3.5 text-surface-600">{{ u.email || '-' }}</td>
                    <td class="px-2 py-3.5 font-medium text-surface-900">{{ u.name || '-' }}</td>
                    <td class="hidden px-2 py-3.5 text-surface-600 lg:table-cell">{{ u.school || '-' }}</td>
                    <td class="hidden px-2 py-3.5 lg:table-cell">
                      <span v-if="u.target_position" class="info-tag">{{ u.target_position }}</span>
                      <span v-else class="text-surface-400">-</span>
                    </td>
                    <td class="px-2 py-3.5 pr-6">
                      <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium" :class="u.is_active ? 'bg-green-50 text-green-700' : 'bg-rose-50 text-rose-700'">
                        <span class="h-1.5 w-1.5 rounded-full" :class="u.is_active ? 'bg-green-500' : 'bg-rose-500'"></span>
                        {{ u.is_active ? '正常' : '已禁用' }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="flex items-center justify-between border-t border-surface-100 px-6 py-4 text-sm text-surface-500">
              <span>共 {{ userTotal }} 条记录</span>
              <div class="flex items-center gap-1">
                <button :disabled="userPage <= 1" class="rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-surface-100 disabled:opacity-40" @click="userPage--; loadUsers()">
                  <Icon icon="mdi:chevron-left" class="text-base" />
                </button>
                <span class="min-w-[60px] text-center text-xs">{{ userPage }} / {{ Math.ceil(userTotal / userSize) || 1 }}</span>
                <button :disabled="userPage >= Math.ceil(userTotal / userSize)" class="rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-surface-100 disabled:opacity-40" @click="userPage++; loadUsers()">
                  <Icon icon="mdi:chevron-right" class="text-base" />
                </button>
              </div>
            </div>
          </div>

          <!-- 学期更新 -->
          <div class="surface-panel px-6 py-6">
            <div class="flex items-center gap-3 mb-5">
              <Icon icon="mdi:calendar-edit" class="text-xl text-accent-500" />
              <h3 class="text-lg font-semibold text-surface-900">更新学期</h3>
            </div>
            <div class="flex flex-wrap items-center gap-4">
              <input v-model="semester" type="text" placeholder="例如：2026-2027学年第一学期" class="input-field max-w-md" />
              <button class="btn-primary px-5 py-2.5 text-sm" :disabled="!semester" @click="handleUpdateSemester">
                <Icon icon="mdi:check" class="text-base" />
                更新学期
              </button>
            </div>
          </div>
        </template>
      </section>

      <!-- ═══════════ 题库管理 ═══════════ -->
      <section v-if="currentTab === 'questions'" class="space-y-6">
        <!-- 顶部操作栏 -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <Icon icon="mdi:head-question-outline" class="text-xl text-primary-500" />
            <h3 class="text-lg font-semibold text-surface-900">题库管理</h3>
            <span v-if="questionTotal" class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-500">{{ questionTotal }} 题</span>
          </div>
          <button class="btn-primary px-4 py-2.5 text-sm" @click="openQuestionDialog()">
            <Icon icon="mdi:plus" class="text-base" />
            创建题目
          </button>
        </div>

        <!-- 搜索与筛选栏 -->
        <div class="surface-panel px-5 py-4">
          <!-- 第一行：搜索栏 -->
          <div class="flex flex-wrap items-center gap-3">
            <!-- 关键词搜索 -->
            <div class="relative flex-1 min-w-[220px]">
              <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
              <input
                v-model="questionKeyword"
                type="text"
                placeholder="搜索题目标题..."
                class="input-field !rounded-xl !py-2.5 !pl-9 text-sm"
                :class="questionKeyword ? '!pr-20' : '!pr-9'"
                @input="onQuestionSearch"
                @keydown.enter="immediateQuestionSearch"
              />
              <div v-if="questionKeyword" class="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                <span v-if="searchDebouncing" class="mr-1">
                  <Icon icon="mdi:loading" class="animate-spin text-xs text-primary-400" />
                </span>
                <button class="rounded-lg p-1 text-surface-400 hover:text-surface-600" @click="questionKeyword = ''; immediateQuestionSearch()">
                  <Icon icon="mdi:close-circle" class="text-base" />
                </button>
              </div>
            </div>

            <!-- 搜索按钮 -->
            <button class="btn-tonal !rounded-xl px-4 py-2.5 text-sm" @click="immediateQuestionSearch">
              <Icon icon="mdi:search" class="text-base" />
              搜索
            </button>

            <!-- 清除筛选 -->
            <button
              v-if="hasQuestionFilters"
              class="flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
              @click="clearQuestionFilters"
            >
              <Icon icon="mdi:filter-remove" class="text-sm" />
              清除全部
            </button>
          </div>

          <!-- 第二行：筛选下拉 -->
          <div class="mt-3 flex flex-wrap items-center gap-2.5 border-t border-surface-100 pt-3">
            <span class="text-[11px] font-medium text-surface-400 mr-0.5">
              <Icon icon="mdi:filter-variant" class="text-sm mr-0.5" />筛选
            </span>

            <!-- 方向 -->
            <select v-model="questionDirectionFilter" class="input-field !w-auto !rounded-xl !py-2 !text-xs !pr-8" @change="immediateQuestionSearch">
              <option value="">方向</option>
              <option value="后端">后端</option>
              <option value="前端">前端</option>
              <option value="算法">算法</option>
            </select>

            <!-- 分类 -->
            <select v-model="questionCategoryFilter" class="input-field !w-auto !rounded-xl !py-2 !text-xs !pr-8" @change="immediateQuestionSearch">
              <option value="">分类</option>
              <option v-for="cat in allCategories" :key="cat" :value="cat">{{ cat }}</option>
            </select>

            <!-- 难度 -->
            <select v-model="questionDifficultyFilter" class="input-field !w-auto !rounded-xl !py-2 !text-xs !pr-8" @change="immediateQuestionSearch">
              <option value="">难度</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>

            <!-- 题型 -->
            <select v-model="questionTypeFilter" class="input-field !w-auto !rounded-xl !py-2 !text-xs !pr-8" @change="immediateQuestionSearch">
              <option value="">题型</option>
              <option value="choice">选择题</option>
              <option value="practice">实操题</option>
            </select>

            <!-- 激活标签 -->
            <template v-if="activeFilterChips.length">
              <span class="mx-1 h-4 w-px bg-surface-200"></span>
              <span
                v-for="chip in activeFilterChips"
                :key="chip.key"
                class="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700"
              >
                {{ chip.label }}
                <button class="text-primary-400 hover:text-primary-600" @click="removeFilter(chip.key)">
                  <Icon icon="mdi:close" class="text-[10px]" />
                </button>
              </span>
              <span class="text-xs text-surface-400">
                <span class="font-semibold text-surface-700">{{ questionTotal }}</span> 条结果
              </span>
            </template>
          </div>
        </div>

        <!-- 加载中 -->
        <div v-if="loadingQuestions" class="flex items-center justify-center py-16">
          <Icon icon="mdi:loading" class="animate-spin text-2xl text-primary-500" />
          <span class="ml-3 text-sm text-surface-500">加载题目...</span>
        </div>

        <!-- 题目列表 -->
        <div v-else-if="questionList.length" class="space-y-3">
          <div
            v-for="(q, idx) in questionList"
            :key="q.id"
            :class="['question-card surface-panel flex flex-col gap-4 px-5 py-5 transition-all duration-300 sm:flex-row sm:items-center sm:justify-between', `stagger-${Math.min(idx + 1, 6)}`]"
          >
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="flex-shrink-0 rounded-md bg-surface-100 px-1.5 py-0.5 text-[10px] font-mono text-surface-400">#{{ q.id }}</span>
                <p class="truncate text-sm font-semibold text-surface-900">{{ q.title }}</p>
              </div>
              <div class="mt-2.5 flex flex-wrap gap-1.5">
                <span class="info-tag !bg-primary-50 !text-primary-600 !border-primary-100">{{ q.direction }}</span>
                <span class="info-tag">{{ q.category }}</span>
                <span :class="['info-tag', difficultyTagClass(q.difficulty)]">{{ getDifficultyText(q.difficulty) }}</span>
                <span class="info-tag">{{ q.question_type === 'choice' ? '选择题' : '实操题' }}</span>
                <span v-if="q.score" class="info-tag">{{ q.score }}分</span>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-2 self-end sm:self-center">
              <button class="btn-tonal !rounded-xl px-3 py-1.5 text-xs" @click="openQuestionDialog(q)">
                <Icon icon="mdi:pencil-outline" class="text-sm" />
                编辑
              </button>
              <button class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 transition-all hover:bg-rose-50 hover:shadow-sm" @click="confirmDeleteQuestion(q)">
                <Icon icon="mdi:delete-outline" class="text-sm" />
                删除
              </button>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="surface-subtle flex flex-col items-center justify-center py-16">
          <div class="flex h-16 w-16 items-center justify-center rounded-full bg-surface-50">
            <Icon :icon="hasQuestionFilters ? 'mdi:filter-outline' : 'mdi:help-circle-outline'" class="text-3xl text-surface-300" />
          </div>
          <p class="mt-4 text-sm font-medium text-surface-500">
            {{ hasQuestionFilters ? '没有匹配的题目' : '暂无题目数据' }}
          </p>
          <p class="mt-1 text-xs text-surface-400">
            {{ hasQuestionFilters ? '尝试调整筛选条件，或清除筛选查看全部' : '点击"创建题目"开始添加题库内容' }}
          </p>
          <button v-if="hasQuestionFilters" class="btn-tonal mt-4 text-xs" @click="clearQuestionFilters">
            <Icon icon="mdi:filter-remove" class="text-sm" />
            清除筛选
          </button>
        </div>

        <!-- 分页 -->
        <div v-if="questionTotal" class="flex items-center justify-between text-sm text-surface-500">
          <span>共 {{ questionTotal }} 条</span>
          <div class="flex items-center gap-1">
            <button :disabled="questionPage <= 1" class="rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-surface-100 disabled:opacity-40" @click="questionPage--">
              <Icon icon="mdi:chevron-left" class="text-base" />
            </button>
            <span class="min-w-[60px] text-center text-xs">{{ questionPage }} / {{ totalQuestionPages || 1 }}</span>
            <button :disabled="questionPage >= totalQuestionPages" class="rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-surface-100 disabled:opacity-40" @click="questionPage++">
              <Icon icon="mdi:chevron-right" class="text-base" />
            </button>
          </div>
        </div>
      </section>

      <!-- ═══════════ 门槛管理 ═══════════ -->
      <section v-if="currentTab === 'requirements'" class="space-y-6">
        <!-- 顶部操作栏 -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <Icon icon="mdi:target" class="text-xl text-secondary-500" />
            <h3 class="text-lg font-semibold text-surface-900">岗位门槛管理</h3>
            <span v-if="totalRequirements" class="rounded-full bg-surface-100 px-2.5 py-0.5 text-xs text-surface-500">{{ totalRequirements }} 条</span>
          </div>
          <button class="btn-primary px-4 py-2.5 text-sm" @click="openRequirementDialog()">
            <Icon icon="mdi:plus" class="text-base" />
            创建门槛
          </button>
        </div>

        <!-- 搜索栏 -->
        <div class="surface-panel px-5 py-4">
          <div class="flex flex-wrap items-center gap-3">
            <div class="relative flex-1 min-w-[220px]">
              <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
              <input
                v-model="requirementKeyword"
                type="text"
                placeholder="搜索岗位名称 / 方向 / 梯度..."
                class="input-field !rounded-xl !py-2.5 !pl-9 text-sm"
                :class="requirementKeyword ? '!pr-9' : '!pr-4'"
                @input="onRequirementSearch"
              />
              <button v-if="requirementKeyword" class="absolute right-2 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600" @click="requirementKeyword = ''; requirementPage = 1">
                <Icon icon="mdi:close-circle" class="text-sm" />
              </button>
            </div>
            <span v-if="requirementKeyword" class="text-xs text-surface-400">
              找到 <span class="font-semibold text-surface-700">{{ totalRequirements }}</span> 条
            </span>
          </div>
        </div>

        <!-- 加载中 -->
        <div v-if="loadingRequirements" class="flex items-center justify-center py-16">
          <Icon icon="mdi:loading" class="animate-spin text-2xl text-primary-500" />
          <span class="ml-3 text-sm text-surface-500">加载门槛数据...</span>
        </div>

        <!-- 门槛列表 -->
        <div v-else-if="paginatedRequirements.length" class="space-y-3">
          <div
            v-for="(r, idx) in paginatedRequirements"
            :key="r.id"
            :class="['surface-panel flex flex-col gap-4 px-5 py-5 transition-all duration-300 sm:flex-row sm:items-center sm:justify-between', `stagger-${Math.min(idx + 1, 6)}`]"
          >
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2">
                <span class="flex-shrink-0 rounded-md bg-surface-100 px-1.5 py-0.5 text-[10px] font-mono text-surface-400">#{{ r.id }}</span>
                <p class="text-sm font-semibold text-surface-900">{{ r.position_name || r.title || '-' }}</p>
              </div>
              <div class="mt-2.5 flex flex-wrap gap-1.5">
                <span class="info-tag !bg-primary-50 !text-primary-600 !border-primary-100">{{ r.direction || '-' }}</span>
                <span :class="['info-tag', tierTagClass(r.company_tier || r.tier)]">{{ r.company_tier || r.tier || '-' }}</span>
                <span v-if="r.description" class="info-tag !bg-surface-100 !text-surface-500 line-clamp-1">{{ r.description }}</span>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-2 self-end sm:self-center">
              <button class="btn-tonal !rounded-xl px-3 py-1.5 text-xs" @click="openRequirementDialog(r)">
                <Icon icon="mdi:pencil-outline" class="text-sm" />
                编辑
              </button>
              <button class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 transition-all hover:bg-rose-50 hover:shadow-sm" @click="confirmDeleteRequirement(r)">
                <Icon icon="mdi:delete-outline" class="text-sm" />
                删除
              </button>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="surface-subtle flex flex-col items-center justify-center py-16">
          <div class="flex h-16 w-16 items-center justify-center rounded-full bg-surface-50">
            <Icon :icon="requirementKeyword ? 'mdi:filter-outline' : 'mdi:target'" class="text-3xl text-surface-300" />
          </div>
          <p class="mt-4 text-sm font-medium text-surface-500">
            {{ requirementKeyword ? '没有匹配的门槛' : '暂无门槛数据' }}
          </p>
          <p class="mt-1 text-xs text-surface-400">添加岗位门槛要求，帮助用户明确学习目标</p>
        </div>

        <!-- 分页 -->
        <div v-if="totalRequirements" class="flex items-center justify-between text-sm text-surface-500">
          <span>共 {{ totalRequirements }} 条</span>
          <div class="flex items-center gap-1">
            <button :disabled="requirementPage <= 1" class="rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-surface-100 disabled:opacity-40" @click="requirementPage--">
              <Icon icon="mdi:chevron-left" class="text-base" />
            </button>
            <span class="min-w-[60px] text-center text-xs">{{ requirementPage }} / {{ totalRequirementPages || 1 }}</span>
            <button :disabled="requirementPage >= totalRequirementPages" class="rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-surface-100 disabled:opacity-40" @click="requirementPage++">
              <Icon icon="mdi:chevron-right" class="text-base" />
            </button>
          </div>
        </div>
      </section>
    </main>

    <!-- ═══════════ 题目编辑弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showQuestionDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" @click.self="showQuestionDialog = false">
          <div class="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-[28px] bg-white shadow-lift">
            <div class="h-full max-h-[90vh] overflow-y-auto">
              <div class="sticky top-0 z-10 flex items-center justify-between border-b border-surface-100 bg-white/95 px-6 py-4 backdrop-blur-sm md:px-8">
                <div class="flex items-center gap-3">
                  <div class="flex h-9 w-9 items-center justify-center rounded-xl" :class="editingQuestion ? 'bg-primary-50' : 'bg-secondary-50'">
                    <Icon :icon="editingQuestion ? 'mdi:pencil' : 'mdi:plus'" :class="['text-lg', editingQuestion ? 'text-primary-600' : 'text-secondary-600']" />
                  </div>
                  <div>
                    <h3 class="text-lg font-bold text-surface-900">{{ editingQuestion ? '编辑题目' : '创建新题目' }}</h3>
                    <p class="text-xs text-surface-400">{{ editingQuestion ? '修改已有题目信息' : '向题库中添加一道新题目' }}</p>
                  </div>
                </div>
                <button class="flex h-9 w-9 items-center justify-center rounded-full text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600" @click="showQuestionDialog = false">
                  <Icon icon="mdi:close" class="text-xl" />
                </button>
              </div>

              <div class="px-6 py-6 md:px-8">
                <div class="mb-6">
                  <p class="text-xs font-semibold uppercase tracking-wider text-surface-400 mb-4">基本信息</p>
                  <div class="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">方向 <span class="text-rose-400">*</span></label>
                      <select v-model="questionForm.direction" class="input-field !rounded-xl">
                        <option value="后端">后端</option>
                        <option value="前端">前端</option>
                        <option value="算法">算法</option>
                      </select>
                    </div>
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">分类 <span class="text-rose-400">*</span></label>
                      <select v-model="questionForm.category" class="input-field !rounded-xl">
                        <option v-for="cat in allCategories" :key="cat" :value="cat">{{ cat }}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div class="mb-6">
                  <p class="text-xs font-semibold uppercase tracking-wider text-surface-400 mb-4">题目配置</p>
                  <div class="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">题型</label>
                      <select v-model="questionForm.question_type" class="input-field !rounded-xl">
                        <option value="choice">选择题</option>
                        <option value="practice">实操题</option>
                      </select>
                    </div>
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">难度</label>
                      <select v-model="questionForm.difficulty" class="input-field !rounded-xl">
                        <option value="easy">简单</option>
                        <option value="medium">中等</option>
                        <option value="hard">困难</option>
                      </select>
                    </div>
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">分值</label>
                      <input v-model.number="questionForm.score" type="number" class="input-field !rounded-xl" placeholder="10" />
                    </div>
                  </div>
                </div>

                <div class="mb-6">
                  <p class="text-xs font-semibold uppercase tracking-wider text-surface-400 mb-4">题目内容</p>
                  <div class="space-y-4">
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">题目标题 <span class="text-rose-400">*</span></label>
                      <textarea v-model="questionForm.title" class="textarea-field !min-h-[80px] !rounded-xl" placeholder="请输入题目内容..."></textarea>
                    </div>
                    <div>
                      <label class="mb-1.5 block text-xs font-medium text-surface-600">考察维度</label>
                      <input v-model="questionForm.dimension" class="input-field !rounded-xl" placeholder="网络基础 / 数据结构 / ..." />
                    </div>
                  </div>
                </div>

                <div v-if="questionForm.question_type === 'choice'" class="mb-6">
                  <div class="flex items-center justify-between mb-4">
                    <p class="text-xs font-semibold uppercase tracking-wider text-surface-400">选项设置</p>
                    <select v-model.number="optionCount" class="input-field !w-auto !rounded-xl !py-1.5 !text-xs">
                      <option v-for="n in 6" :key="n" :value="n + 1">{{ n + 1 }} 个选项</option>
                    </select>
                  </div>
                  <div class="space-y-3">
                    <div v-for="i in optionCount" :key="i" class="flex items-center gap-3">
                      <span class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold" :class="optionLabelColors[i - 1]">{{ optionLabels[i - 1] }}</span>
                      <input v-model="questionOptions[i - 1]" class="input-field !flex-1 !rounded-xl" :placeholder="`选项 ${optionLabels[i - 1]} 内容`" />
                    </div>
                  </div>
                </div>

                <div>
                  <p class="text-xs font-semibold uppercase tracking-wider text-surface-400 mb-4">答案</p>
                  <div>
                    <label class="mb-1.5 block text-xs font-medium text-surface-600">正确答案 <span class="text-rose-400">*</span></label>
                    <input v-model="questionForm.answer" class="input-field !rounded-xl" :placeholder="questionForm.question_type === 'choice' ? 'A / B / C ...' : '参考答案或关键要点'" />
                    <p class="mt-1 text-[11px] text-surface-400">
                      {{ questionForm.question_type === 'choice' ? '输入正确选项字母，如：A' : '输入参考答案或关键评分要点' }}
                    </p>
                  </div>
                </div>

                <div class="mt-8 flex justify-end gap-3 border-t border-surface-100 pt-5">
                  <button class="btn-secondary px-5 py-2.5 text-sm" @click="showQuestionDialog = false">取消</button>
                  <button class="btn-primary px-5 py-2.5 text-sm" @click="handleSaveQuestion">
                    <Icon icon="mdi:content-save-outline" class="text-base" />
                    {{ editingQuestion ? '保存修改' : '创建题目' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════ 门槛编辑弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showRequirementDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" @click.self="showRequirementDialog = false">
          <div class="w-full max-w-lg rounded-[28px] bg-white shadow-lift">
            <div class="flex items-center justify-between border-b border-surface-100 px-6 py-4 md:px-8">
              <div class="flex items-center gap-3">
                <div class="flex h-9 w-9 items-center justify-center rounded-xl" :class="editingRequirement ? 'bg-primary-50' : 'bg-secondary-50'">
                  <Icon :icon="editingRequirement ? 'mdi:pencil' : 'mdi:plus'" :class="['text-lg', editingRequirement ? 'text-primary-600' : 'text-secondary-600']" />
                </div>
                <div>
                  <h3 class="text-lg font-bold text-surface-900">{{ editingRequirement ? '编辑门槛' : '创建门槛' }}</h3>
                  <p class="text-xs text-surface-400">设置岗位招聘要求</p>
                </div>
              </div>
              <button class="flex h-9 w-9 items-center justify-center rounded-full text-surface-400 transition-colors hover:bg-surface-100 hover:text-surface-600" @click="showRequirementDialog = false">
                <Icon icon="mdi:close" class="text-xl" />
              </button>
            </div>
            <div class="px-6 py-6 md:px-8">
              <div class="space-y-4">
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">方向 <span class="text-rose-400">*</span></label>
                  <select v-model="requirementForm.direction" class="input-field !rounded-xl">
                    <option value="" disabled>请选择方向</option>
                    <option value="后端">后端</option>
                    <option value="前端">前端</option>
                    <option value="算法">算法</option>
                    <option value="数据">数据</option>
                    <option value="客户端">客户端</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">岗位名称 <span class="text-rose-400">*</span></label>
                  <input v-model="requirementForm.position_name" class="input-field !rounded-xl" placeholder="后端开发工程师" />
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-medium text-surface-600">企业梯度</label>
                  <select v-model="requirementForm.company_tier" class="input-field !rounded-xl">
                    <option value="" disabled>请选择梯度</option>
                    <option value="大厂">大厂</option>
                    <option value="中厂">中厂</option>
                    <option value="小厂">小厂</option>
                    <option value="初创">初创</option>
                  </select>
                </div>
              </div>
              <div class="mt-8 flex justify-end gap-3 border-t border-surface-100 pt-5">
                <button class="btn-secondary px-5 py-2.5 text-sm" @click="showRequirementDialog = false">取消</button>
                <button class="btn-primary px-5 py-2.5 text-sm" @click="handleSaveRequirement">
                  <Icon icon="mdi:content-save-outline" class="text-base" />
                  {{ editingRequirement ? '保存修改' : '创建门槛' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════ 删除确认弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showDeleteDialog" class="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm" @click.self="!deleting && (showDeleteDialog = false)">
          <div class="w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-lift">
            <!-- 头部 -->
            <div class="flex items-center gap-4 border-b border-rose-100 bg-rose-50/60 px-6 py-5">
              <div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-rose-100">
                <Icon icon="mdi:delete-alert-outline" class="text-2xl text-rose-600" />
              </div>
              <div>
                <h3 class="text-lg font-bold text-surface-900">确认删除</h3>
                <p class="text-xs text-rose-600 font-medium">此操作不可撤销</p>
              </div>
            </div>

            <!-- 内容 -->
            <div class="px-6 py-5">
              <!-- 删除对象信息 -->
              <div class="rounded-2xl border border-surface-200 bg-surface-50 p-4">
                <div class="flex items-center gap-2 mb-3">
                  <span class="rounded-lg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider" :class="deleteTargetType === 'question' ? 'bg-primary-50 text-primary-600' : 'bg-secondary-50 text-secondary-600'">
                    {{ deleteTargetType === 'question' ? '题目' : '门槛' }}
                  </span>
                  <span v-if="deleteTargetId" class="text-[11px] text-surface-400 font-mono">#{{ deleteTargetId }}</span>
                </div>
                <p class="text-sm font-semibold text-surface-900 leading-snug">{{ deleteTargetTitle }}</p>
                <!-- 题目额外信息 -->
                <div v-if="deleteTargetType === 'question'" class="mt-2.5 flex flex-wrap gap-1.5">
                  <span v-if="deleteTargetDirection" class="info-tag !bg-primary-50 !text-primary-600 !border-primary-100 !text-[10px]">{{ deleteTargetDirection }}</span>
                  <span v-if="deleteTargetCategory" class="info-tag !text-[10px]">{{ deleteTargetCategory }}</span>
                  <span v-if="deleteTargetDifficulty" class="info-tag !text-[10px]" :class="difficultyTagClass(deleteTargetDifficulty)">{{ getDifficultyText(deleteTargetDifficulty) }}</span>
                </div>
                <!-- 门槛额外信息 -->
                <div v-if="deleteTargetType === 'requirement'" class="mt-2.5 flex flex-wrap gap-1.5">
                  <span v-if="deleteTargetDirection" class="info-tag !bg-primary-50 !text-primary-600 !border-primary-100 !text-[10px]">{{ deleteTargetDirection }}</span>
                  <span v-if="deleteTargetTier" class="info-tag !text-[10px]" :class="tierTagClass(deleteTargetTier)">{{ deleteTargetTier }}</span>
                </div>
              </div>

              <!-- 警告文字 -->
              <div class="mt-4 flex items-start gap-2.5 rounded-xl bg-rose-50/70 px-4 py-3">
                <Icon icon="mdi:alert" class="mt-0.5 text-rose-500 flex-shrink-0" />
                <p class="text-xs leading-5 text-rose-700">删除后将无法恢复，相关的数据也会被清除。请确认这是你想要的操作。</p>
              </div>
            </div>

            <!-- 底部按钮 -->
            <div class="flex items-center justify-end gap-3 border-t border-surface-100 px-6 py-4">
              <button class="btn-secondary px-5 py-2.5 text-sm" :disabled="deleting" @click="showDeleteDialog = false">取消</button>
              <button
                class="flex items-center gap-2 rounded-2xl bg-rose-500 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-rose-600 hover:shadow-lg hover:shadow-rose-200 active:scale-[0.97] disabled:opacity-60"
                :disabled="deleting"
                @click="executeDelete"
              >
                <Icon v-if="deleting" icon="mdi:loading" class="animate-spin text-base" />
                <Icon v-else icon="mdi:delete-outline" class="text-base" />
                {{ deleting ? '删除中...' : '确认删除' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Toast 通知 -->
    <Teleport to="body">
      <Transition name="toast">
        <div v-if="toast.show" class="fixed bottom-8 left-1/2 z-[70] -translate-x-1/2">
          <div :class="['flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-medium shadow-lg', toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-rose-600 text-white']">
            <Icon :icon="toast.type === 'success' ? 'mdi:check-circle' : 'mdi:alert-circle'" class="text-lg" />
            {{ toast.message }}
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getAdminDashboard, getUserList, getUserStats, updateSemester, createQuestion, updateQuestion, deleteQuestion, getAdminQuestions } from '@/api/admin'
import { getJobRequirements, createJobRequirement, updateJobRequirement, deleteJobRequirement } from '@/api/jobRequirements'

const router = useRouter()
const auth = useAuthStore()

// ── Tab 状态 ──
const currentTab = ref('dashboard')
const adminTabs = [
  { key: 'dashboard', label: '数据面板', icon: 'mdi:view-dashboard-outline' },
  { key: 'questions', label: '题库管理', icon: 'mdi:head-question-outline' },
  { key: 'requirements', label: '门槛管理', icon: 'mdi:target' },
]

const currentTabLabel = computed(() => adminTabs.find(t => t.key === currentTab.value)?.label || '数据面板')
const currentTabDesc = computed(() => {
  const map = {
    dashboard: '用户管理、数据概览、学期设置',
    questions: '创建与维护题库，管理面试题目',
    requirements: '设置各方向岗位的招聘门槛要求',
  }
  return map[currentTab.value] || ''
})

const switchTab = (key) => {
  currentTab.value = key
  if (key === 'dashboard') { loadDashboard(); loadUsers() }
  if (key === 'questions') loadQuestions()
  if (key === 'requirements') loadRequirements()
}

// ── Toast ──
const toast = reactive({ show: false, message: '', type: 'success' })
let toastTimer = null
const showToast = (message, type = 'success') => {
  toast.message = message
  toast.type = type
  toast.show = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.show = false }, 3000)
}

// ── 加载状态 ──
const loadingStats = ref(false)
const loadingQuestions = ref(false)
const loadingRequirements = ref(false)

// ═══════════════════ Dashboard ═══════════════════
const dashboardStats = ref([
  { label: '注册用户数', value: '0', trend: '', trendClass: '', icon: 'mdi:account-multiple', iconBg: 'bg-primary-50', iconColor: 'text-primary-600' },
  { label: '题库总数', value: '0', trend: '', trendClass: '', icon: 'mdi:head-question-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-500' },
  { label: '门槛总数', value: '0', trend: '', trendClass: '', icon: 'mdi:target', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-600' },
])

// 用户数据
const userList = ref([])
const userTotal = ref(0)
const userPage = ref(1)
const userSize = ref(20)
const userKeyword = ref('')
const semester = ref('')
let userSearchTimer = null

const onUserSearch = () => {
  clearTimeout(userSearchTimer)
  userSearchTimer = setTimeout(() => { userPage.value = 1; loadUsers() }, 400)
}

const loadDashboard = async () => {
  loadingStats.value = true
  try {
    const [dashboard, stats, questions, reqRes] = await Promise.all([
      getAdminDashboard(),
      getUserStats(),
      getAdminQuestions({ page: 1, size: 1 }),
      getJobRequirements().catch(() => ({ data: [] })),
    ])
    const d = dashboard.data || dashboard
    const s = stats.data || stats
    const requirements = reqRes.data || reqRes || []
    if (Array.isArray(requirements) && requirements.length) allRequirements.value = requirements
    dashboardStats.value = [
      { ...dashboardStats.value[0], value: s.total_users ?? d.total_users ?? '0' },
      { ...dashboardStats.value[1], value: s.total_questions ?? d.total_questions ?? '0' },
      { ...dashboardStats.value[2], value: requirements.length || (s.total_requirements ?? d.total_requirements ?? '0') },
    ]
  } catch (err) {
    console.error('加载面板失败', err)
  } finally {
    loadingStats.value = false
  }
}

const loadUsers = async () => {
  try {
    const params = { page: userPage.value, size: userSize.value }
    if (userKeyword.value) params.keyword = userKeyword.value
    const res = await getUserList(params)
    const data = res.data || res
    userList.value = data.items || data || []
    userTotal.value = data.total || userList.value.length
  } catch (err) {
    console.error('加载用户列表失败', err)
  }
}

const handleUpdateSemester = async () => {
  if (!semester.value) return
  try {
    await updateSemester({ semester: semester.value })
    showToast('学期更新成功')
    semester.value = ''
  } catch (err) {
    showToast('学期更新失败', 'error')
  }
}

// ═══════════════════ Questions ═══════════════════
const allQuestions = ref([])
const questionPage = ref(1)
const questionPageSize = 20
const questionKeyword = ref('')
const questionDirectionFilter = ref('')
const questionCategoryFilter = ref('')
const questionDifficultyFilter = ref('')
const questionTypeFilter = ref('')
let questionSearchTimer = null
const searchDebouncing = ref(false)

// ── 客户端过滤 ──
const filteredQuestions = computed(() => {
  let list = allQuestions.value
  const kw = questionKeyword.value.trim().toLowerCase()
  if (kw) {
    list = list.filter(q => (q.title || '').toLowerCase().includes(kw))
  }
  if (questionDirectionFilter.value) {
    list = list.filter(q => q.direction === questionDirectionFilter.value)
  }
  if (questionCategoryFilter.value) {
    list = list.filter(q => q.category === questionCategoryFilter.value)
  }
  if (questionDifficultyFilter.value) {
    list = list.filter(q => q.difficulty === questionDifficultyFilter.value)
  }
  if (questionTypeFilter.value) {
    list = list.filter(q => q.question_type === questionTypeFilter.value)
  }
  return list
})

// ── 分页后的当前页数据 ──
const questionList = computed(() => {
  const start = (questionPage.value - 1) * questionPageSize
  return filteredQuestions.value.slice(start, start + questionPageSize)
})

const questionTotal = computed(() => filteredQuestions.value.length)
const totalQuestionPages = computed(() => Math.max(1, Math.ceil(filteredQuestions.value.length / questionPageSize)))

// 从实际数据中提取所有分类标签
const allCategories = computed(() => {
  const cats = new Set()
  allQuestions.value.forEach(q => { if (q.category) cats.add(q.category) })
  return [...cats].sort()
})

// 是否有激活的筛选
const hasQuestionFilters = computed(() => {
  return !!(questionKeyword.value || questionDirectionFilter.value || questionCategoryFilter.value || questionDifficultyFilter.value || questionTypeFilter.value)
})

// 激活的筛选标签
const activeFilterChips = computed(() => {
  const chips = []
  if (questionDirectionFilter.value) chips.push({ key: 'direction', label: `方向：${questionDirectionFilter.value}` })
  if (questionCategoryFilter.value) chips.push({ key: 'category', label: `分类：${questionCategoryFilter.value}` })
  if (questionDifficultyFilter.value) chips.push({ key: 'difficulty', label: `难度：${getDifficultyText(questionDifficultyFilter.value)}` })
  if (questionTypeFilter.value) chips.push({ key: 'type', label: `题型：${questionTypeFilter.value === 'choice' ? '选择题' : '实操题'}` })
  if (questionKeyword.value) chips.push({ key: 'keyword', label: `搜索："${questionKeyword.value}"` })
  return chips
})

const removeFilter = (key) => {
  switch (key) {
    case 'direction': questionDirectionFilter.value = ''; break
    case 'category': questionCategoryFilter.value = ''; break
    case 'difficulty': questionDifficultyFilter.value = ''; break
    case 'type': questionTypeFilter.value = ''; break
    case 'keyword': questionKeyword.value = ''; break
  }
  questionPage.value = 1
}

const clearQuestionFilters = () => {
  questionKeyword.value = ''
  questionDirectionFilter.value = ''
  questionCategoryFilter.value = ''
  questionDifficultyFilter.value = ''
  questionTypeFilter.value = ''
  questionPage.value = 1
}

const onQuestionSearch = () => {
  clearTimeout(questionSearchTimer)
  searchDebouncing.value = true
  questionSearchTimer = setTimeout(() => {
    searchDebouncing.value = false
    questionPage.value = 1
  }, 300)
}

const immediateQuestionSearch = () => {
  clearTimeout(questionSearchTimer)
  searchDebouncing.value = false
  questionPage.value = 1
}

const showQuestionDialog = ref(false)
const editingQuestion = ref(null)
const questionForm = reactive({
  direction: '后端', category: '', question_type: 'choice',
  difficulty: 'medium', title: '', options: '', answer: '', score: 10, dimension: '',
})
const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const optionCount = ref(4)
const questionOptions = ref(['', '', '', '', '', '', ''])

const optionLabelColors = [
  'bg-primary-50 text-primary-700',
  'bg-secondary-50 text-secondary-700',
  'bg-accent-50 text-accent-700',
  'bg-rose-50 text-rose-700',
  'bg-purple-50 text-purple-700',
  'bg-amber-50 text-amber-700',
  'bg-cyan-50 text-cyan-700',
]

const loadQuestions = async () => {
  loadingQuestions.value = true
  try {
    const size = 100
    let allItems = []
    let p = 1

    while (true) {
      const res = await getAdminQuestions({ page: p, size })
      const batch = res.data || res.items || res || []
      if (!Array.isArray(batch) || !batch.length) break
      allItems.push(...batch)
      if (batch.length < size) break
      p++
    }

    allQuestions.value = allItems
  } catch (err) {
    console.error('加载题库失败', err)
    showToast('题库加载失败，请刷新重试', 'error')
    allQuestions.value = []
  } finally {
    loadingQuestions.value = false
  }
}

const getDifficultyText = (d) => {
  const map = { easy: '简单', medium: '中等', hard: '困难' }
  return map[d] || d
}

const difficultyTagClass = (d) => {
  const map = {
    easy: '!bg-green-50 !text-green-600 !border-green-100',
    medium: '!bg-accent-50 !text-accent-600 !border-accent-100',
    hard: '!bg-rose-50 !text-rose-600 !border-rose-100',
  }
  return map[d] || ''
}

const openQuestionDialog = (q) => {
  if (q) {
    editingQuestion.value = q
    questionForm.direction = q.direction || '后端'
    questionForm.category = q.category || allCategories.value[0] || ''
    questionForm.question_type = q.question_type || 'choice'
    questionForm.difficulty = q.difficulty || 'medium'
    questionForm.title = q.title || ''
    questionForm.answer = q.answer || ''
    questionForm.score = q.score || 10
    questionForm.dimension = q.dimension || ''
    questionForm.options = q.options || ''
    if (q.options) {
      try {
        const parsed = typeof q.options === 'string' ? JSON.parse(q.options) : q.options
        const keys = Object.keys(parsed)
        optionCount.value = Math.min(Math.max(keys.length, 2), 7)
        questionOptions.value = optionLabels.map((_, i) => {
          const raw = parsed[keys[i]] || ''
          return String(raw).replace(/^[A-G]\.\s*/, '')
        })
      } catch {
        optionCount.value = 4
        questionOptions.value = ['', '', '', '', '', '', '']
      }
    } else {
      optionCount.value = 4
      questionOptions.value = ['', '', '', '', '', '', '']
    }
  } else {
    editingQuestion.value = null
    Object.assign(questionForm, {
      direction: '后端', category: allCategories.value[0] || '', question_type: 'choice',
      difficulty: 'medium', title: '', options: '', answer: '', score: 10, dimension: '',
    })
    optionCount.value = 4
    questionOptions.value = ['', '', '', '', '', '', '']
  }
  showQuestionDialog.value = true
}

const handleSaveQuestion = async () => {
  try {
    const data = { ...questionForm }
    if (questionForm.question_type === 'choice') {
      const opts = {}
      let hasContent = false
      for (let i = 0; i < optionCount.value; i++) {
        if (questionOptions.value[i]?.trim()) {
          opts[optionLabels[i]] = questionOptions.value[i].trim()
          hasContent = true
        }
      }
      data.options = hasContent ? JSON.stringify(opts) : null
    } else {
      data.options = data.options || null
    }
    data.dimension = data.dimension || null
    if (editingQuestion.value) {
      await updateQuestion(editingQuestion.value.id, data)
      showToast('题目更新成功')
    } else {
      await createQuestion(data)
      showToast('题目创建成功')
    }
    showQuestionDialog.value = false
    loadQuestions()
  } catch (err) {
    showToast('保存失败，请稍后重试', 'error')
  }
}

// ── 删除确认 ──
const showDeleteDialog = ref(false)
const deleting = ref(false)
const deleteTargetType = ref('question')
const deleteTargetId = ref(null)
const deleteTargetTitle = ref('')
const deleteTargetDirection = ref('')
const deleteTargetCategory = ref('')
const deleteTargetDifficulty = ref('')
const deleteTargetTier = ref('')
let pendingDelete = null

const confirmDeleteQuestion = (q) => {
  deleteTargetType.value = 'question'
  deleteTargetId.value = q.id
  deleteTargetTitle.value = q.title || '未知题目'
  deleteTargetDirection.value = q.direction || ''
  deleteTargetCategory.value = q.category || ''
  deleteTargetDifficulty.value = q.difficulty || ''
  deleteTargetTier.value = ''
  pendingDelete = () => handleDeleteQuestion(q.id)
  showDeleteDialog.value = true
}

const handleDeleteQuestion = async (id) => {
  try {
    await deleteQuestion(id)
    showToast('题目已删除')
    loadQuestions()
  } catch (err) {
    showToast('删除失败', 'error')
  }
}

const confirmDeleteRequirement = (r) => {
  deleteTargetType.value = 'requirement'
  deleteTargetId.value = r.id
  deleteTargetTitle.value = r.position_name || r.title || '未知门槛'
  deleteTargetDirection.value = r.direction || ''
  deleteTargetCategory.value = ''
  deleteTargetDifficulty.value = ''
  deleteTargetTier.value = r.company_tier || r.tier || ''
  pendingDelete = () => handleDeleteRequirement(r.id)
  showDeleteDialog.value = true
}

const executeDelete = async () => {
  deleting.value = true
  try {
    if (pendingDelete) await pendingDelete()
  } catch {
    // error handled in individual handlers
  } finally {
    deleting.value = false
    showDeleteDialog.value = false
    pendingDelete = null
  }
}

// ── Requirements ──
const allRequirements = ref([])
const requirementPage = ref(1)
const requirementPageSize = 10
const requirementKeyword = ref('')
const showRequirementDialog = ref(false)
const editingRequirement = ref(null)
const requirementForm = reactive({ direction: '', position_name: '', company_tier: '' })
let requirementSearchTimer = null

// 客户端过滤
const filteredRequirements = computed(() => {
  let list = allRequirements.value
  const kw = requirementKeyword.value.trim().toLowerCase()
  if (kw) {
    list = list.filter(r => {
      return (r.position_name || '').toLowerCase().includes(kw)
        || (r.title || '').toLowerCase().includes(kw)
        || (r.direction || '').toLowerCase().includes(kw)
        || (r.company_tier || '').toLowerCase().includes(kw)
        || (r.tier || '').toLowerCase().includes(kw)
    })
  }
  return list
})

// 分页
const paginatedRequirements = computed(() => {
  const start = (requirementPage.value - 1) * requirementPageSize
  return filteredRequirements.value.slice(start, start + requirementPageSize)
})

const totalRequirements = computed(() => filteredRequirements.value.length)
const totalRequirementPages = computed(() => Math.max(1, Math.ceil(filteredRequirements.value.length / requirementPageSize)))

const onRequirementSearch = () => {
  clearTimeout(requirementSearchTimer)
  requirementSearchTimer = setTimeout(() => { requirementPage.value = 1 }, 300)
}

const tierTagClass = (tier) => {
  const map = {
    '大厂': '!bg-rose-50 !text-rose-600 !border-rose-100',
    '中厂': '!bg-accent-50 !text-accent-600 !border-accent-100',
    '小厂': '!bg-blue-50 !text-blue-600 !border-blue-100',
    '初创': '!bg-green-50 !text-green-600 !border-green-100',
  }
  return map[tier] || '!bg-surface-100 !text-surface-500'
}

const loadRequirements = async () => {
  if (allRequirements.value.length) return // 已通过 dashboard 预加载
  loadingRequirements.value = true
  try {
    const res = await getJobRequirements()
    allRequirements.value = res.data || res || []
  } catch (err) {
    console.error('加载门槛失败', err)
    allRequirements.value = []
  } finally {
    loadingRequirements.value = false
  }
}

const openRequirementDialog = (r) => {
  if (r) {
    editingRequirement.value = r
    requirementForm.direction = r.direction || ''
    requirementForm.position_name = r.position_name || r.title || ''
    requirementForm.company_tier = r.company_tier || r.tier || ''
  } else {
    editingRequirement.value = null
    Object.assign(requirementForm, { direction: '', position_name: '', company_tier: '' })
  }
  showRequirementDialog.value = true
}

const refreshRequirements = async () => {
  loadingRequirements.value = true
  try {
    const res = await getJobRequirements()
    allRequirements.value = res.data || res || []
  } catch (err) {
    console.error('加载门槛失败', err)
  } finally {
    loadingRequirements.value = false
  }
}

const handleSaveRequirement = async () => {
  try {
    if (editingRequirement.value) {
      await updateJobRequirement(editingRequirement.value.id, { ...requirementForm })
      showToast('门槛更新成功')
    } else {
      await createJobRequirement({ ...requirementForm })
      showToast('门槛创建成功')
    }
    showRequirementDialog.value = false
    refreshRequirements()
  } catch (err) {
    showToast('保存失败，请稍后重试', 'error')
  }
}

const handleDeleteRequirement = async (id) => {
  try {
    await deleteJobRequirement(id)
    showToast('门槛已删除')
    refreshRequirements()
  } catch (err) {
    showToast('删除失败', 'error')
  }
}

// ── Auth ──
const handleLogout = () => {
  auth.adminLogout()
  router.push('/login')
}
const goHome = () => router.push('/')

onMounted(() => {
  loadDashboard()
  loadUsers()
  loadQuestions()
  loadRequirements()
})
</script>

<style scoped>
/* ── Tab 按钮 ── */
.tab-btn {
  white-space: nowrap;
}

.tab-btn:hover {
  transform: translateY(-0.5px);
}

/* ── 统计卡片 ── */
.stat-card {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
}

/* ── 题目卡片 ── */
.question-card {
  animation: fadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.question-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
}

/* ── 弹窗过渡 ── */
.modal-enter-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-enter-from {
  opacity: 0;
}

.modal-enter-from > div {
  transform: scale(0.95) translateY(12px);
  opacity: 0;
}

.modal-leave-to {
  opacity: 0;
}

.modal-leave-to > div {
  transform: scale(0.97);
  opacity: 0;
}

/* ── Toast ── */
.toast-enter-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-leave-active {
  transition: all 0.2s ease-in;
}

.toast-enter-from {
  opacity: 0;
  transform: translateY(16px) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ── 滚动条 ── */
.max-h-\[90vh\]::-webkit-scrollbar {
  width: 5px;
}

.max-h-\[90vh\]::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 8px;
}

.max-h-\[90vh\]::-webkit-scrollbar-thumb {
  background: rgba(221, 227, 236, 0.8);
  border-radius: 8px;
}

/* ── 表格 hover ── */
tbody tr {
  transition: background-color 0.15s ease;
}

/* ── stagger 动画 ── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.stagger-1 { animation-delay: 0.05s; }
.stagger-2 { animation-delay: 0.1s; }
.stagger-3 { animation-delay: 0.15s; }
.stagger-4 { animation-delay: 0.2s; }
.stagger-5 { animation-delay: 0.25s; }
.stagger-6 { animation-delay: 0.3s; }
</style>
