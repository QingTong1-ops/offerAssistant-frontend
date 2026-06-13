<template>
  <div class="admin">
    <!-- 顶部栏 -->
    <header class="topbar">
      <div class="topbar-inner">
        <div class="flex items-center gap-3">
          <span class="logo-dot"></span>
          <span class="topbar-title">管理后台</span>
          <span class="topbar-sub">系统管理与数据概览</span>
        </div>
        <div class="flex items-center gap-2">
          <button class="tb-btn-out" @click="handleLogout">
            <Icon icon="mdi:logout" />退出
          </button>
        </div>
      </div>
    </header>

    <!-- 主内容 -->
    <main class="main">
      <!-- Tab 切换 -->
      <nav class="tabs">
        <button v-for="tab in adminTabs" :key="tab.key"
          :class="['tab', { active: currentTab === tab.key }]"
          @click="switchTab(tab.key)">
          <Icon :icon="tab.icon" />
          {{ tab.label }}
        </button>
      </nav>

      <!-- ═══════════ 数据面板 ═══════════ -->
      <section v-if="currentTab === 'dashboard'" class="sec">
        <!-- 加载骨架 -->
        <div v-if="loadingStats" class="dash-loading">
          <div class="dash-skel-grid">
            <div v-for="i in 3" :key="i" class="dash-skel-card">
              <div class="dash-skel-bar"></div>
              <div class="dash-skel-icon"></div>
              <div class="dash-skel-val"></div>
              <div class="dash-skel-label"></div>
            </div>
          </div>
        </div>

        <template v-else>
          <!-- 页面标题 -->
          <div class="dash-header">
            <div>
              <h2>数据概览</h2>
              <p>系统运行状态与核心指标一览</p>
            </div>
          </div>

          <!-- 统计卡片 -->
          <div class="dash-stat-grid">
            <div v-for="s in dashboardStats" :key="s.label" class="dash-stat-card">
              <div class="dash-stat-accent" :style="{ background: s.color }"></div>
              <div class="dash-stat-body">
                <div class="dash-stat-icon" :style="{ background: s.dot, color: s.color }">
                  <Icon :icon="s.icon" />
                </div>
                <div class="dash-stat-info">
                  <span class="dash-stat-value">{{ s.value }}</span>
                  <span class="dash-stat-label">{{ s.label }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 用户表格卡片 -->
          <div class="dash-card">
            <div class="sec-head">
              <div class="flex items-center gap-2">
                <Icon icon="mdi:account-group" class="text-surface-500" />
                <h3>用户列表</h3>
                <span class="count">{{ userTotal }} 人</span>
                <span v-if="!userList.length" class="dash-empty-hint">暂无数据</span>
              </div>
            </div>
            <div class="relative mb-4">
              <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-300 text-sm" />
              <input v-model="userKeyword" type="text" placeholder="搜索用户名、手机号或邮箱..." class="qry !pl-9"
                @input="onUserSearch" />
            </div>
            <div v-if="userList.length" class="tbl-wrap">
              <table class="tbl">
                <thead>
                  <tr>
                    <th>ID</th><th>手机号</th><th>邮箱</th><th>姓名</th>
                    <th class="lg">学校</th><th class="lg">目标岗位</th><th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="u in userList" :key="u.id">
                    <td><code>{{ u.id }}</code></td>
                    <td>{{ u.phone || '-' }}</td>
                    <td class="muted">{{ u.email || '-' }}</td>
                    <td class="fw">{{ u.name || '-' }}</td>
                    <td class="muted lg">{{ u.school || '-' }}</td>
                    <td class="lg"><span v-if="u.target_position" class="tag">{{ u.target_position }}</span><span v-else class="muted">-</span></td>
                    <td><span class="dot-badge" :class="u.is_active ? 'on' : 'off'">{{ u.is_active ? '正常' : '禁用' }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-if="userList.length" class="pager">
              <span>共 {{ userTotal }} 条</span>
              <div class="flex items-center gap-1">
                <button class="pager-edge" :disabled="userPage <= 1" @click="userPage = 1; loadUsers()"><Icon icon="mdi:page-first" /></button>
                <button :disabled="userPage <= 1" @click="userPage--; loadUsers()"><Icon icon="mdi:chevron-left" /></button>
                <span class="px-2 text-xs">{{ userPage }}/{{ Math.ceil(userTotal / userSize) || 1 }}</span>
                <button :disabled="userPage >= Math.ceil(userTotal / userSize)" @click="userPage++; loadUsers()"><Icon icon="mdi:chevron-right" /></button>
                <button class="pager-edge" :disabled="userPage >= Math.ceil(userTotal / userSize)" @click="userPage = Math.ceil(userTotal / userSize); loadUsers()"><Icon icon="mdi:page-last" /></button>
                <input v-model="pageJumpInput.user" class="pager-jump" placeholder="页码" @keydown.enter="handlePageJump('user', userPage, Math.ceil(userTotal / userSize) || 1, loadUsers)" />
              </div>
            </div>
          </div>

          <!-- 学期设置卡片 -->
          <div class="dash-card">
            <div class="sec-head">
              <div class="flex items-center gap-2">
                <span class="dash-semester-icon">
                  <Icon icon="mdi:calendar-edit" />
                </span>
                <div>
                  <h3>学期设置</h3>
                  <p class="dash-semester-hint">设置当前教学学期，供系统全局引用</p>
                </div>
              </div>
            </div>
            <div class="dash-semester-form">
              <input v-model="semester" type="text" placeholder="学期，如 2026-2027学年第一学期" class="inp dash-semester-inp" @keydown.enter="handleUpdateSemester" />
              <button class="btn-pri-sm" :disabled="!semester" @click="handleUpdateSemester">
                <Icon icon="mdi:check" />更新学期
              </button>
            </div>
          </div>
        </template>
      </section>

      <!-- ═══════════ 题库管理 ═══════════ -->
      <section v-if="currentTab === 'questions'" class="sec">
        <div class="sec-head">
          <div class="flex items-center gap-2">
            <h3>题库管理</h3>
            <span v-if="questionTotal" class="count">{{ questionTotal }} 题</span>
          </div>
          <button class="btn-pri-sm" @click="openQuestionDialog()">
            <Icon icon="mdi:plus" />创建题目
          </button>
        </div>

        <!-- 筛选 -->
        <div class="filter-bar">
          <div class="relative flex-1 min-w-[200px]">
            <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-300 text-sm" />
            <input v-model="questionKeyword" type="text" placeholder="搜索标题..." class="qry !pl-9"
              @input="onQuestionSearch" @keydown.enter="immediateQuestionSearch" />
          </div>
          <select v-model="questionDirectionFilter" class="sel" @change="immediateQuestionSearch">
            <option value="">方向</option>
            <option value="后端">后端</option><option value="前端">前端</option><option value="算法">算法</option>
          </select>
          <select v-model="questionCategoryFilter" class="sel" @change="immediateQuestionSearch">
            <option value="">分类</option>
            <option v-for="cat in allCategories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <select v-model="questionDifficultyFilter" class="sel" @change="immediateQuestionSearch">
            <option value="">难度</option>
            <option value="easy">简单</option><option value="medium">中等</option><option value="hard">困难</option>
          </select>
          <select v-model="questionTypeFilter" class="sel" @change="immediateQuestionSearch">
            <option value="">题型</option>
            <option value="choice">选择题</option><option value="practice">实操题</option>
          </select>
        </div>

        <!-- 加载 -->
        <div v-if="loadingQuestions" class="loading">
          <Icon icon="mdi:loading" class="animate-spin" />加载题目...
        </div>

        <!-- 列表 -->
        <div v-else-if="questionList.length" class="tbl-wrap">
          <table class="tbl">
            <thead>
              <tr><th>ID</th><th>标题</th><th>方向</th><th>分类</th><th>难度</th><th>题型</th><th>分值</th><th></th></tr>
            </thead>
            <tbody>
              <tr v-for="q in questionList" :key="q.id">
                <td><code>{{ q.id }}</code></td>
                <td class="fw max-w-[260px] truncate">{{ q.title }}</td>
                <td><span class="tag t-pri">{{ q.direction }}</span></td>
                <td><span class="tag">{{ q.category }}</span></td>
                <td><span class="tag" :class="diffTag(q.difficulty)">{{ diffText(q.difficulty) }}</span></td>
                <td class="muted">{{ q.question_type === 'choice' ? '选择题' : '实操题' }}</td>
                <td class="muted">{{ q.score || '-' }}</td>
                <td>
                  <div class="row-acts">
                    <button class="act" @click="openQuestionDialog(q)"><Icon icon="mdi:pencil-outline" /></button>
                    <button class="act del" @click="confirmDeleteQuestion(q)"><Icon icon="mdi:delete-outline" /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty">
          <Icon :icon="hasQuestionFilters ? 'mdi:filter-outline' : 'mdi:help-circle-outline'" />
          <p>{{ hasQuestionFilters ? '没有匹配的题目' : '暂无题目，点击"创建题目"开始' }}</p>
        </div>

        <div v-if="questionTotal" class="pager">
          <span>共 {{ questionTotal }} 条</span>
          <div class="flex items-center gap-1">
            <button class="pager-edge" :disabled="questionPage <= 1" @click="questionPage = 1; loadQuestions()"><Icon icon="mdi:page-first" /></button>
            <button :disabled="questionPage <= 1" @click="questionPage--; loadQuestions()"><Icon icon="mdi:chevron-left" /></button>
            <span class="px-2 text-xs">{{ questionPage }}/{{ totalQuestionPages || 1 }}</span>
            <button :disabled="questionPage >= totalQuestionPages" @click="questionPage++; loadQuestions()"><Icon icon="mdi:chevron-right" /></button>
            <button class="pager-edge" :disabled="questionPage >= totalQuestionPages" @click="questionPage = totalQuestionPages; loadQuestions()"><Icon icon="mdi:page-last" /></button>
            <input v-model="pageJumpInput.question" class="pager-jump" placeholder="页码" @keydown.enter="handlePageJump('question', questionPage, totalQuestionPages || 1, loadQuestions)" />
          </div>
        </div>
      </section>

      <!-- ═══════════ 门槛管理 ═══════════ -->
      <section v-if="currentTab === 'requirements'" class="sec">
        <div class="sec-head">
          <div class="flex items-center gap-2">
            <h3>岗位门槛管理</h3>
            <span v-if="totalRequirements" class="count">{{ totalRequirements }} 条</span>
          </div>
          <button class="btn-pri-sm" @click="openRequirementDialog()">
            <Icon icon="mdi:plus" />创建门槛
          </button>
        </div>

        <div class="filter-bar">
          <div class="relative flex-1 min-w-[200px]">
            <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-300 text-sm" />
            <input v-model="requirementKeyword" type="text" placeholder="搜索岗位 / 方向 / 梯度..." class="qry !pl-9"
              @input="onRequirementSearch" />
          </div>
        </div>

        <div v-if="loadingRequirements" class="loading">
          <Icon icon="mdi:loading" class="animate-spin" />加载中...
        </div>
        <div v-else-if="paginatedRequirements.length" class="tbl-wrap">
          <table class="tbl">
            <thead>
              <tr><th>ID</th><th>岗位名称</th><th>方向</th><th>梯度</th><th></th></tr>
            </thead>
            <tbody>
              <tr v-for="r in paginatedRequirements" :key="r.id">
                <td><code>{{ r.id }}</code></td>
                <td class="fw">{{ r.position_name || r.title || '-' }}</td>
                <td><span class="tag t-pri">{{ r.direction || '-' }}</span></td>
                <td><span class="tag" :class="tierCls(r.company_tier || r.tier)">{{ r.company_tier || r.tier || '-' }}</span></td>
                <td>
                  <div class="row-acts">
                    <button class="act" @click="openRequirementDialog(r)"><Icon icon="mdi:pencil-outline" /></button>
                    <button class="act del" @click="confirmDeleteRequirement(r)"><Icon icon="mdi:delete-outline" /></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty">
          <Icon :icon="requirementKeyword ? 'mdi:filter-outline' : 'mdi:target'" />
          <p>{{ requirementKeyword ? '没有匹配的门槛' : '暂无门槛数据' }}</p>
        </div>

        <div v-if="totalRequirements" class="pager">
          <span>共 {{ totalRequirements }} 条</span>
          <div class="flex items-center gap-1">
            <button class="pager-edge" :disabled="requirementPage <= 1" @click="requirementPage = 1; refreshRequirements()"><Icon icon="mdi:page-first" /></button>
            <button :disabled="requirementPage <= 1" @click="requirementPage--; refreshRequirements()"><Icon icon="mdi:chevron-left" /></button>
            <span class="px-2 text-xs">{{ requirementPage }}/{{ totalRequirementPages || 1 }}</span>
            <button :disabled="requirementPage >= totalRequirementPages" @click="requirementPage++; refreshRequirements()"><Icon icon="mdi:chevron-right" /></button>
            <button class="pager-edge" :disabled="requirementPage >= totalRequirementPages" @click="requirementPage = totalRequirementPages; refreshRequirements()"><Icon icon="mdi:page-last" /></button>
            <input v-model="pageJumpInput.requirement" class="pager-jump" placeholder="页码" @keydown.enter="handlePageJump('requirement', requirementPage, totalRequirementPages || 1, refreshRequirements)" />
          </div>
        </div>
      </section>

      <!-- ═══════════ 社区管理 ═══════════ -->
      <section v-if="currentTab === 'community'" class="sec">
        <!-- 子Tab：pill 风格 -->
        <div class="sub-tabs-bar">
          <button :class="['pill-tab', { on: communitySubTab === 'categories' }]" @click="communitySubTab = 'categories'">
            <Icon icon="mdi:shape-outline" /><span>分类管理</span>
          </button>
          <button :class="['pill-tab', { on: communitySubTab === 'posts' }]" @click="communitySubTab = 'posts'; loadCommunityPosts()">
            <Icon icon="mdi:post-outline" /><span>帖子管理</span>
          </button>
        </div>

        <!-- ═══ 分类管理 ═══ -->
        <div v-if="communitySubTab === 'categories'">
          <div class="sec-head">
            <div class="flex items-center gap-2">
              <Icon icon="mdi:shape-outline" class="text-surface-400" />
              <h3>帖子分类</h3>
              <span v-if="categoryList.length" class="count">{{ categoryList.length }} 个</span>
            </div>
            <button class="btn-pri-sm" @click="openCategoryDialog()">
              <Icon icon="mdi:plus" />创建分类
            </button>
          </div>

          <!-- 加载骨架 -->
          <div v-if="loadingCategories" class="cat-grid">
            <div v-for="i in 3" :key="i" class="cat-card skeleton" />
          </div>

          <!-- 分类卡片网格 -->
          <div v-else-if="categoryList.length" class="cat-grid">
            <div v-for="(c, idx) in categoryList" :key="c.id" :class="['cat-card', { off: c.is_active === false }]">
              <div class="cat-card-top">
                <span class="cat-dot" :style="{ background: catColors[idx % catColors.length] }"></span>
                <div class="cat-card-badges">
                  <span class="cat-badge" :class="c.is_active !== false ? 'on' : 'off'">{{ c.is_active !== false ? '启用' : '禁用' }}</span>
                </div>
              </div>
              <div class="cat-card-body">
                <h4>{{ c.name }}</h4>
                <p v-if="c.description">{{ c.description }}</p>
                <p v-else class="muted-italic">暂无描述</p>
              </div>
              <div class="cat-card-foot">
                <span class="cat-sort"><Icon icon="mdi:sort" class="text-xs" /> 排序 {{ c.sort_order ?? 0 }}</span>
                <div class="row-acts">
                  <button class="act" title="编辑" @click="openCategoryDialog(c)"><Icon icon="mdi:pencil-outline" /></button>
                  <button class="act del" title="删除" @click="confirmDeleteCategory(c)"><Icon icon="mdi:delete-outline" /></button>
                </div>
              </div>
            </div>
            <!-- 新增入口卡片 -->
            <div class="cat-card add" @click="openCategoryDialog()">
              <Icon icon="mdi:plus-circle-outline" />
              <span>新建分类</span>
            </div>
          </div>

          <div v-else class="empty-state-card" @click="openCategoryDialog()">
            <div class="empty-icon-ring"><Icon icon="mdi:shape-outline" /></div>
            <h4>暂无分类</h4>
            <p>点击此处或上方按钮创建第一个帖子分类</p>
          </div>
        </div>

        <!-- ═══ 帖子管理 ═══ -->
        <div v-if="communitySubTab === 'posts'">
          <div class="sec-head">
            <div class="flex items-center gap-2">
              <Icon icon="mdi:post-outline" class="text-surface-400" />
              <h3>全部帖子</h3>
              <span v-if="communityPostTotal" class="count">{{ communityPostTotal }} 条</span>
            </div>
          </div>
          <div class="filter-bar">
            <div class="relative flex-1 min-w-[180px]">
              <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-300 text-sm" />
              <input v-model="communityPostKeyword" type="text" placeholder="搜索帖子标题..." class="qry !pl-9 !rounded-xl" @input="onCommunityPostSearch" @keydown.enter="immediateCommunityPostSearch" />
            </div>
            <select v-model="communityPostCategoryFilter" class="sel !rounded-xl" @change="communityPostPage = 1">
              <option value="">全部分类</option>
              <option v-for="c in categoryList" :key="c.id" :value="c.name">{{ c.name }}</option>
            </select>
          </div>

          <div v-if="loadingCommunityPosts" class="loading"><Icon icon="mdi:loading" class="animate-spin" />加载帖子...</div>

          <div v-else-if="communityPostList.length" class="tbl-wrap">
            <table class="tbl enhanced">
              <thead>
                <tr><th style="width:40px"></th><th style="width:60px">ID</th><th>标题</th><th style="width:100px">作者</th><th style="width:90px">分类</th><th style="width:50px" class="lg">回复</th><th style="width:70px">状态</th><th style="width:130px">时间</th><th style="width:90px"></th></tr>
              </thead>
              <tbody>
                <template v-for="p in communityPostList" :key="p.id">
                  <tr :class="{ 'row-pinned': p.is_pinned, 'row-expanded': expandedPostId === p.id, 'row-deleted': p.is_deleted }">
                    <td>
                      <button
                        class="act expand-btn"
                        :class="{ expanded: expandedPostId === p.id }"
                        :title="expandedPostId === p.id ? '收起评论' : '展开评论'"
                        @click="toggleExpandPost(p.id)"
                      >
                        <Icon :icon="expandedPostId === p.id ? 'mdi:chevron-down' : 'mdi:chevron-right'" />
                      </button>
                    </td>
                    <td><code>{{ p.id }}</code></td>
                    <td class="fw">
                      <div class="post-title-line">
                        <span v-if="p.is_pinned" class="marker pin"><Icon icon="mdi:pin" class="text-xs" />置顶</span>
                        <span v-if="p.is_essence" class="marker essence"><Icon icon="mdi:star" class="text-xs" />精华</span>
                        <span class="post-title-text">{{ p.title }}</span>
                      </div>
                    </td>
                    <td>
                      <div class="user-mini">
                        <span class="user-avatar-sm">{{ (p.author_name || p.user_id || '?').charAt(0) }}</span>
                        <span class="muted text-xs">{{ p.author_name || p.user_id || '-' }}</span>
                      </div>
                    </td>
                    <td><span class="tag soft">{{ p.category_name || '-' }}</span></td>
                    <td class="muted lg text-center">{{ p.comment_count ?? 0 }}</td>
                    <td>
                      <template v-if="p.is_deleted">
                        <span class="status-dot red"></span><span class="text-xs" style="color:#dc2626;">已删除</span>
                      </template>
                      <template v-else>
                        <span class="status-dot green"></span><span class="text-xs">正常</span>
                      </template>
                    </td>
                    <td class="muted text-xs">{{ formatDate(p.created_at) }}</td>
                    <td>
                      <div class="row-acts">
                        <button class="act" :class="{ active: p.is_pinned }" :title="p.is_pinned ? '取消置顶' : '置顶'" @click="handleTogglePin(p)"><Icon icon="mdi:pin-outline" /></button>
                        <button class="act" :class="{ active: p.is_essence }" :title="p.is_essence ? '取消精华' : '设为精华'" @click="handleToggleEssence(p)"><Icon icon="mdi:star-outline" /></button>
                        <button v-if="!p.is_deleted" class="act del" title="删除帖子" @click="confirmDeleteCommunityPost(p)"><Icon icon="mdi:delete-outline" /></button>
                      </div>
                    </td>
                  </tr>
                  <!-- 展开的评论区域 -->
                  <tr v-if="expandedPostId === p.id" class="comment-expand-row">
                    <td colspan="9">
                      <div class="comment-expand-panel">
                        <div v-if="loadingExpandedComments" class="loading" style="padding: 20px 0;">
                          <Icon icon="mdi:loading" class="animate-spin" />加载评论中...
                        </div>
                        <template v-else>
                          <div class="comment-expand-head">
                            <span class="comment-expand-count">共 {{ expandedComments.length }} 条评论</span>
                            <button class="act" title="收起" @click="expandedPostId = null; expandedComments = []; expandedCommentsError = ''">
                              <Icon icon="mdi:close" />
                            </button>
                          </div>
                          <div v-if="expandedCommentsError" class="empty" style="padding: 24px 0; color: #dc2626;">
                            <Icon icon="mdi:alert-circle-outline" style="font-size: 24px; margin-bottom: 8px;" />
                            <p style="color: #dc2626; font-size: 13px;">{{ expandedCommentsError }}</p>
                          </div>
                          <div v-else-if="!expandedCommentTree.length" class="empty" style="padding: 24px 0;">
                            <p>暂无评论</p>
                          </div>
                          <div v-else class="comment-expand-list">
                            <div v-for="c in expandedCommentTree" :key="c.id" class="comment-expand-item">
                              <div class="comment-expand-main">
                                <div class="user-mini mb-1">
                                  <span class="user-avatar-sm">{{ (c.user_name || c.user_id || '?').charAt(0) }}</span>
                                  <span class="text-xs fw">{{ c.user_name || c.user_id || '-' }}</span>
                                  <span class="text-xs muted">{{ formatDate(c.created_at) }}</span>
                                  <span v-if="c._isOrphan" class="text-xs muted italic ml-1">（回复已删除评论）</span>
                                </div>
                                <p class="comment-expand-text">{{ c.content }}</p>
                                <button
                                  class="act del"
                                  title="删除评论"
                                  style="position:absolute;top:8px;right:8px;"
                                  :disabled="deletingCommentId === c.id"
                                  @click="handleDeleteComment(c.id)"
                                >
                                  <Icon v-if="deletingCommentId === c.id" icon="mdi:loading" class="animate-spin text-xs" />
                                  <Icon v-else icon="mdi:delete-outline" class="text-xs" />
                                </button>
                              </div>
                              <!-- 嵌套回复 -->
                              <div v-if="c.replies?.length" class="comment-expand-replies">
                                <div v-for="r in c.replies" :key="r.id" class="comment-expand-item reply">
                                  <div class="comment-expand-main reply">
                                    <div class="user-mini mb-1">
                                      <span class="user-avatar-sm" style="width:22px;height:22px;font-size:10px;">{{ (r.user_name || r.user_id || '?').charAt(0) }}</span>
                                      <span class="text-xs fw">{{ r.user_name || r.user_id || '-' }}</span>
                                      <span class="text-xs muted">{{ formatDate(r.created_at) }}</span>
                                    </div>
                                    <p class="comment-expand-text reply">{{ r.content }}</p>
                                    <button
                                      class="act del"
                                      title="删除回复"
                                      style="position:absolute;top:4px;right:6px;"
                                      :disabled="deletingCommentId === r.id"
                                      @click="handleDeleteComment(r.id)"
                                    >
                                      <Icon v-if="deletingCommentId === r.id" icon="mdi:loading" class="animate-spin text-xs" />
                                      <Icon v-else icon="mdi:delete-outline" class="text-xs" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </template>
                      </div>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-state-card">
            <div class="empty-icon-ring"><Icon icon="mdi:post-outline" /></div>
            <h4>暂无帖子</h4>
            <p>社区中还没有任何帖子内容</p>
          </div>

          <div v-if="communityPostTotal" class="pager">
            <span>{{ communityPostTotal }} 条帖子</span>
            <div class="flex items-center gap-1">
              <button class="pager-edge" :disabled="communityPostPage <= 1" @click="communityPostPage = 1; loadCommunityPosts()"><Icon icon="mdi:page-first" /></button>
              <button :disabled="communityPostPage <= 1" @click="communityPostPage--; loadCommunityPosts()"><Icon icon="mdi:chevron-left" /></button>
              <span class="page-indicator">{{ communityPostPage }} / {{ communityPostTotalPages || 1 }}</span>
              <button :disabled="communityPostPage >= communityPostTotalPages" @click="communityPostPage++; loadCommunityPosts()"><Icon icon="mdi:chevron-right" /></button>
              <button class="pager-edge" :disabled="communityPostPage >= communityPostTotalPages" @click="communityPostPage = communityPostTotalPages; loadCommunityPosts()"><Icon icon="mdi:page-last" /></button>
              <input v-model="pageJumpInput.communityPost" class="pager-jump" placeholder="页码" @keydown.enter="handlePageJump('communityPost', communityPostPage, communityPostTotalPages || 1, loadCommunityPosts)" />
            </div>
          </div>
        </div>
      </section>

      <!-- ═══════════ 反馈管理 ═══════════ -->
      <section v-if="currentTab === 'feedback'" class="sec">
        <!-- 统计卡片：可点击筛选 -->
        <div class="fb-stats-row">
          <div v-for="fs in feedbackStatsCards" :key="fs.key"
            :class="['fb-stat-card', { active: feedbackStatusFilter === fs.key }]"
            @click="feedbackStatusFilter = feedbackStatusFilter === fs.key ? '' : fs.key; feedbackPage = 1; loadFeedbackList()">
            <div class="fb-stat-icon" :style="{ background: fs.dot, color: fs.color }">
              <Icon :icon="fs.icon" />
            </div>
            <div class="fb-stat-info">
              <b>{{ fs.value }}</b>
              <span>{{ fs.label }}</span>
            </div>
            <div v-if="feedbackStatusFilter === fs.key" class="fb-stat-check">
              <Icon icon="mdi:check-circle" />
            </div>
          </div>
        </div>

        <!-- 列表头 -->
        <div class="sec-head" style="margin-top: 4px;">
          <div class="flex items-center gap-2">
            <Icon icon="mdi:message-alert-outline" class="text-surface-400" />
            <h3>反馈列表</h3>
            <span v-if="feedbackTotal" class="count">{{ feedbackTotal }} 条</span>
          </div>
        </div>

        <div class="filter-bar">
          <div class="relative flex-1 min-w-[180px]">
            <Icon icon="mdi:search" class="absolute left-3 top-1/2 -translate-y-1/2 text-surface-300 text-sm" />
            <input v-model="feedbackKeyword" type="text" placeholder="搜索反馈标题..." class="qry !pl-9 !rounded-xl" @input="onFeedbackSearch" />
          </div>
          <select v-model="feedbackTypeFilter" class="sel !rounded-xl" @change="feedbackPage = 1; loadFeedbackList()">
            <option value="">全部类型</option>
            <option value="bug">Bug</option>
            <option value="feature">功能建议</option>

            <option value="experience">使用体验</option>
            <option value="other">其他</option>
          </select>
        </div>

        <div v-if="loadingFeedbackList" class="loading"><Icon icon="mdi:loading" class="animate-spin" />加载反馈...</div>

        <div v-else-if="feedbackList.length" class="tbl-wrap">
          <table class="tbl enhanced">
            <thead>
              <tr><th style="width:50px">ID</th><th style="width:80px">用户</th><th style="width:90px">类型</th><th>标题</th><th style="width:80px">状态</th><th style="width:120px">时间</th><th style="width:50px"></th></tr>
            </thead>
            <tbody>
              <tr v-for="fb in feedbackList" :key="fb.id" class="fb-row" @click="openFeedbackDetail(fb)">
                <td><code>{{ fb.id }}</code></td>
                <td>
                  <span class="text-xs fw">{{ fb.user?.name || fb.user?.phone || fb.user?.email || fb.user_id || '-' }}</span>
                </td>
                <td>
                  <span class="fb-type-tag" :class="'t-' + (fb.type || 'other')">
                    <Icon :icon="feedbackTypeIcon(fb.type)" class="text-xs" />
                    {{ feedbackTypeText(fb.type) }}
                  </span>
                </td>
                <td class="fw">
                  <div class="max-w-[220px] truncate">{{ fb.title }}</div>
                </td>
                <td>
                  <span class="fb-status-badge" :class="'s-' + (fb.status || 'pending')">
                    {{ feedbackStatusText(fb.status) }}
                  </span>
                </td>
                <td class="muted text-xs">{{ formatDate(fb.created_at) }}</td>
                <td>
                  <button class="act" title="查看详情" @click.stop="openFeedbackDetail(fb)"><Icon icon="mdi:arrow-right-circle-outline" /></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty-state-card">
          <div class="empty-icon-ring"><Icon icon="mdi:message-alert-outline" /></div>
          <h4>暂无反馈</h4>
          <p>用户还没有提交任何反馈</p>
        </div>

        <div v-if="feedbackTotal" class="pager">
          <span>{{ feedbackTotal }} 条反馈</span>
          <div class="flex items-center gap-1">
            <button class="pager-edge" :disabled="feedbackPage <= 1" @click="feedbackPage = 1; loadFeedbackList()"><Icon icon="mdi:page-first" /></button>
            <button :disabled="feedbackPage <= 1" @click="feedbackPage--; loadFeedbackList()"><Icon icon="mdi:chevron-left" /></button>
            <span class="page-indicator">{{ feedbackPage }} / {{ feedbackTotalPages || 1 }}</span>
            <button :disabled="feedbackPage >= feedbackTotalPages" @click="feedbackPage++; loadFeedbackList()"><Icon icon="mdi:chevron-right" /></button>
            <button class="pager-edge" :disabled="feedbackPage >= feedbackTotalPages" @click="feedbackPage = feedbackTotalPages; loadFeedbackList()"><Icon icon="mdi:page-last" /></button>
            <input v-model="pageJumpInput.feedback" class="pager-jump" placeholder="页码" @keydown.enter="handlePageJump('feedback', feedbackPage, feedbackTotalPages || 1, loadFeedbackList)" />
          </div>
        </div>
      </section>
    </main>

    <!-- ═══════════ 题目弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showQuestionDialog" class="modal-mask" @click.self="showQuestionDialog = false">
          <div class="modal modal-lg">
            <div class="modal-hd">
              <div>
                <h2>{{ editingQuestion ? '编辑题目' : '创建新题目' }}</h2>
                <p>{{ editingQuestion ? '修改已有题目信息' : '向题库中添加一道新题目' }}</p>
              </div>
              <button class="modal-x" @click="showQuestionDialog = false"><Icon icon="mdi:close" /></button>
            </div>
            <div class="modal-bd">
              <fieldset><legend>基本信息</legend>
                <div class="grid-2">
                  <label>方向 <i>*</i>
                    <select v-model="questionForm.direction" class="inp">
                      <option value="后端">后端</option><option value="前端">前端</option><option value="算法">算法</option>
                    </select>
                  </label>
                  <label>分类 <i>*</i>
                    <select v-model="questionForm.category" class="inp">
                      <option v-for="cat in allCategories" :key="cat" :value="cat">{{ cat }}</option>
                    </select>
                  </label>
                </div>
              </fieldset>
              <fieldset><legend>题目配置</legend>
                <div class="grid-3">
                  <label>题型
                    <select v-model="questionForm.question_type" class="inp">
                      <option value="choice">选择题</option><option value="practice">实操题</option>
                    </select>
                  </label>
                  <label>难度
                    <select v-model="questionForm.difficulty" class="inp">
                      <option value="easy">简单</option><option value="medium">中等</option><option value="hard">困难</option>
                    </select>
                  </label>
                  <label>分值<input v-model.number="questionForm.score" type="number" class="inp" /></label>
                </div>
              </fieldset>
              <fieldset><legend>题目内容</legend>
                <label>题目标题 <i>*</i>
                  <textarea v-model="questionForm.title" class="inp" rows="3" placeholder="请输入题目内容..."></textarea>
                </label>
                <label>考察维度<input v-model="questionForm.dimension" class="inp" placeholder="网络基础 / 数据结构 / ..." /></label>
              </fieldset>
              <fieldset v-if="questionForm.question_type === 'choice'">
                <legend>选项设置</legend>
                <select v-model.number="optionCount" class="inp w-auto mb-4">
                  <option v-for="n in 6" :key="n" :value="n + 1">{{ n + 1 }} 个选项</option>
                </select>
                <div class="flex flex-col gap-3">
                  <div v-for="i in optionCount" :key="i" class="flex items-center gap-3">
                    <span class="opt-letter" :class="letterCls(i-1)">{{ optLetters[i-1] }}</span>
                    <input v-model="questionOptions[i-1]" class="inp flex-1" :placeholder="`选项 ${optLetters[i-1]} 内容`" />
                  </div>
                </div>
              </fieldset>
              <fieldset><legend>答案</legend>
                <label>正确答案 <i>*</i>
                  <input v-model="questionForm.answer" class="inp" :placeholder="questionForm.question_type === 'choice' ? 'A / B / C ...' : '参考答案或关键要点'" />
                </label>
                <p class="hint">{{ questionForm.question_type === 'choice' ? '输入正确选项字母，如：A' : '输入参考答案或关键评分要点' }}</p>
              </fieldset>
            </div>
            <div class="modal-ft">
              <button class="btn-sec" @click="showQuestionDialog = false">取消</button>
              <button class="btn-pri" @click="handleSaveQuestion" :disabled="savingQuestion">
                <Icon icon="mdi:content-save-outline" />{{ editingQuestion ? '保存修改' : '创建题目' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════ 门槛弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showRequirementDialog" class="modal-mask" @click.self="showRequirementDialog = false">
          <div class="modal">
            <div class="modal-hd">
              <div>
                <h2>{{ editingRequirement ? '编辑门槛' : '创建门槛' }}</h2>
                <p>设置岗位招聘要求</p>
              </div>
              <button class="modal-x" @click="showRequirementDialog = false"><Icon icon="mdi:close" /></button>
            </div>
            <div class="modal-bd flex flex-col gap-4">
              <label>方向 <i>*</i>
                <select v-model="requirementForm.direction" class="inp">
                  <option value="" disabled>请选择方向</option>
                  <option value="后端">后端</option><option value="前端">前端</option><option value="算法">算法</option>
                  <option value="数据">数据</option><option value="客户端">客户端</option>
                </select>
              </label>
              <label>岗位名称 <i>*</i><input v-model="requirementForm.position_name" class="inp" placeholder="后端开发工程师" /></label>
              <label>企业梯度
                <select v-model="requirementForm.company_tier" class="inp">
                  <option value="" disabled>请选择梯度</option>
                  <option value="大厂">大厂</option><option value="中厂">中厂</option><option value="小厂">小厂</option><option value="初创">初创</option>
                </select>
              </label>
            </div>
            <div class="modal-ft">
              <button class="btn-sec" @click="showRequirementDialog = false">取消</button>
              <button class="btn-pri" @click="handleSaveRequirement" :disabled="savingRequirement">
                <Icon icon="mdi:content-save-outline" />{{ editingRequirement ? '保存修改' : '创建门槛' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════ 分类弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCategoryDialog" class="modal-mask" @click.self="showCategoryDialog = false">
          <div class="modal">
            <div class="modal-hd">
              <div>
                <h2>{{ editingCategory ? '编辑分类' : '创建分类' }}</h2>
                <p>管理社区帖子分类</p>
              </div>
              <button class="modal-x" @click="showCategoryDialog = false"><Icon icon="mdi:close" /></button>
            </div>
            <div class="modal-bd flex flex-col gap-4">
              <label>分类名称 <i>*</i><input v-model="categoryForm.name" class="inp" placeholder="如：经验分享" /></label>
              <label>描述<input v-model="categoryForm.description" class="inp" placeholder="分类描述（可选）" /></label>
              <label>排序<input v-model.number="categoryForm.sort_order" type="number" class="inp" placeholder="数字越小越靠前" /></label>
              <label class="flex items-center gap-2">
                <input v-model="categoryForm.is_active" type="checkbox" class="w-4 h-4" /> 启用
              </label>
            </div>
            <div class="modal-ft">
              <button class="btn-sec" @click="showCategoryDialog = false">取消</button>
              <button class="btn-pri" @click="handleSaveCategory">
                <Icon icon="mdi:content-save-outline" />{{ editingCategory ? '保存修改' : '创建分类' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════ 反馈详情弹窗 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showFeedbackDetail" class="modal-mask">
          <div class="modal modal-lg">
            <div class="modal-hd" :class="'fb-hd-' + (feedbackDetail?.status || 'pending')">
              <div class="flex items-center gap-3">
                <span class="fb-hd-icon"><Icon :icon="feedbackTypeIcon(feedbackDetail?.type)" /></span>
                <div>
                  <h2>{{ feedbackDetail?.title || '反馈详情' }}</h2>
                  <p>
                    <code>#{{ feedbackDetail?.id }}</code>
                    <span class="dot-sep"></span>
                    <Icon icon="mdi:account-outline" class="text-xs" style="color:#94a3b8" />
                    <span class="text-xs fw">{{ feedbackDetail?.user?.name || feedbackDetail?.user?.phone || feedbackDetail?.user?.email || feedbackDetail?.user_id || '-' }}</span>
                    <span class="dot-sep"></span>
                    <span class="fb-status-badge sm" :class="'s-' + (feedbackDetail?.status || 'pending')">{{ feedbackStatusText(feedbackDetail?.status) }}</span>
                    <span class="dot-sep"></span>
                    <span class="text-xs muted">{{ formatDate(feedbackDetail?.created_at) }}</span>
                  </p>
                </div>
              </div>
              <button class="modal-x" @click="showFeedbackDetail = false"><Icon icon="mdi:close" /></button>
            </div>
            <div class="modal-bd fb-detail-body">
              <div v-if="loadingFeedbackDetail" class="loading"><Icon icon="mdi:loading" class="animate-spin" />加载详情...</div>
              <template v-else-if="feedbackDetail">
                <div class="fb-detail-content">
                  <!-- 类型 & 优先级标签 -->
                  <div class="fb-tags-row">
                    <span class="fb-type-tag" :class="'t-' + (feedbackDetail.type || 'other')">
                      <Icon :icon="feedbackTypeIcon(feedbackDetail.type)" class="text-xs" />{{ feedbackTypeText(feedbackDetail.type) }}
                    </span>
                    <span class="text-xs muted" style="margin-left:auto;">提交于 {{ formatDate(feedbackDetail.created_at) }}</span>
                  </div>

                  <!-- 内容 -->
                  <div class="fb-section">
                    <p class="fb-section-title"><Icon icon="mdi:text-box-outline" />问题描述</p>
                    <div class="fb-text-block">{{ feedbackDetail.content || feedbackDetail.description || '无详细描述' }}</div>
                  </div>

                  <!-- 已回复 -->
                  <div v-if="feedbackDetail.reply" class="fb-section">
                    <p class="fb-section-title" style="color:#16a34a;"><Icon icon="mdi:check-circle" />管理员回复</p>
                    <div class="fb-text-block reply">{{ feedbackDetail.reply }}</div>
                  </div>

                  <!-- 处理操作 -->
                  <div class="fb-section">
                    <p class="fb-section-title"><Icon icon="mdi:cog-outline" />处理操作</p>

                    <p class="fb-sub-label">状态流转</p>
                    <div class="fb-status-flow">
                      <div v-for="(s, i) in feedbackStatusOptions" :key="s.value" class="fb-flow-step"
                        :class="[feedbackDetail.status === s.value ? 'current current--' + s.value : '', { done: statusDone(s.value) }]"
                        @click="handleUpdateFeedbackStatus(s.value)">
                        <span class="flow-dot">
                          <Icon v-if="statusDone(s.value)" icon="mdi:check" class="text-xs" />
                          <Icon v-else-if="feedbackDetail.status === s.value && s.value === 'resolved'" icon="mdi:check" class="text-xs" />
                          <Icon v-else-if="feedbackDetail.status === s.value && s.value === 'declined'" icon="mdi:close" class="text-xs" />
                        </span>
                        <span class="flow-label">{{ s.label }}</span>
                        <span v-if="i < feedbackStatusOptions.length - 1" class="flow-line"></span>
                      </div>
                    </div>

                    <p class="fb-sub-label">发送回复</p>
                    <textarea v-model="feedbackReplyText" class="inp fb-reply-input" rows="3" placeholder="输入回复内容发送给用户..."></textarea>
                    <div class="flex justify-end mt-3">
                      <button class="btn-pri-sm" :disabled="!feedbackReplyText || savingFeedbackReply" @click="handleReplyFeedback">
                        <Icon v-if="savingFeedbackReply" icon="mdi:loading" class="animate-spin" />
                        <Icon v-else icon="mdi:send-outline" />
                        {{ savingFeedbackReply ? '发送中...' : '发送回复' }}
                      </button>
                    </div>
                  </div>
                </div>
              </template>
            </div>
            <div class="modal-ft">
              <button class="btn-sec" @click="showFeedbackDetail = false">关闭</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ═══════════ 删除确认 ═══════════ -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showDeleteDialog" class="modal-mask" @click.self="!deleting && (showDeleteDialog = false)">
          <div class="modal modal-sm">
            <div class="modal-hd warn">
              <div>
                <h2>确认删除</h2>
                <p>此操作不可撤销</p>
              </div>
            </div>
            <div class="modal-bd">
              <div class="del-info">
                <span class="del-type">{{ deleteTargetType === 'question' ? '题目' : deleteTargetType === 'requirement' ? '门槛' : deleteTargetType === 'category' ? '分类' : deleteTargetType === 'communityPost' ? '帖子' : '评论' }}</span>
                <span v-if="deleteTargetId" class="del-id">#{{ deleteTargetId }}</span>
                <p class="del-title">{{ deleteTargetTitle }}</p>
                <div v-if="deleteTargetType === 'question'" class="flex flex-wrap gap-1 mt-2">
                  <span v-if="deleteTargetDirection" class="tag t-pri sm">{{ deleteTargetDirection }}</span>
                  <span v-if="deleteTargetCategory" class="tag sm">{{ deleteTargetCategory }}</span>
                  <span v-if="deleteTargetDifficulty" class="tag sm" :class="diffTag(deleteTargetDifficulty)">{{ diffText(deleteTargetDifficulty) }}</span>
                </div>
                <div v-if="deleteTargetType === 'requirement'" class="flex flex-wrap gap-1 mt-2">
                  <span v-if="deleteTargetDirection" class="tag t-pri sm">{{ deleteTargetDirection }}</span>
                  <span v-if="deleteTargetTier" class="tag sm" :class="tierCls(deleteTargetTier)">{{ deleteTargetTier }}</span>
                </div>
              </div>
              <div class="del-warn">
                <Icon icon="mdi:alert" />删除后将无法恢复，相关数据也会被清除。请确认这是你想要的操作。
              </div>
            </div>
            <div class="modal-ft">
              <button class="btn-sec" :disabled="deleting" @click="showDeleteDialog = false">取消</button>
              <button class="btn-del" :disabled="deleting" @click="executeDelete">
                <Icon v-if="deleting" icon="mdi:loading" class="animate-spin" />
                <Icon v-else icon="mdi:delete-outline" />
                {{ deleting ? '删除中...' : '确认删除' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Toast -->
    <Teleport to="body">
      <Transition name="toast">
        <div v-if="toast.show" class="toast-wrap">
          <div :class="['toast', toast.type === 'success' ? 'toast-ok' : 'toast-err']">
            <Icon :icon="toast.type === 'success' ? 'mdi:check-circle' : 'mdi:alert-circle'" />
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
import { getAdminDashboard, getUserList, getUserStats, updateSemester, createQuestion, updateQuestion, deleteQuestion, getAdminQuestions, getCategories, createCategory, updateCategory, deleteCategory, getAdminPostList, adminDeletePost, togglePinPost, toggleEssencePost, adminDeleteComment, getAdminFeedbackList, getAdminFeedbackDetail, updateFeedbackStatus, replyFeedback, getFeedbackStats } from '@/api/admin'
import { getJobRequirements, createJobRequirement, updateJobRequirement, deleteJobRequirement } from '@/api/jobRequirements'

const router = useRouter()
const auth = useAuthStore()

// ── Tab ──
const currentTab = ref('dashboard')
const adminTabs = [
  { key: 'dashboard', label: '数据面板', icon: 'mdi:view-dashboard-outline' },
  { key: 'questions', label: '题库管理', icon: 'mdi:head-question-outline' },
  { key: 'requirements', label: '门槛管理', icon: 'mdi:target' },
  { key: 'community', label: '社区管理', icon: 'mdi:forum-outline' },
  { key: 'feedback', label: '反馈管理', icon: 'mdi:message-alert-outline' },
]
const loadedTabs = reactive({ questions: false, requirements: false, community: false, feedback: false })
const switchTab = (key) => {
  currentTab.value = key
  if (key === 'dashboard') { loadDashboard(); loadUsers() }
  if (key === 'questions' && !loadedTabs.questions) { loadedTabs.questions = true; loadQuestions() }
  if (key === 'requirements' && !loadedTabs.requirements) { loadedTabs.requirements = true; loadRequirements() }
  if (key === 'community' && !loadedTabs.community) { loadedTabs.community = true; loadCategories(); loadCommunityPosts() }
  if (key === 'feedback' && !loadedTabs.feedback) { loadedTabs.feedback = true; loadFeedbackStats(); loadFeedbackList() }
}

// ── Toast ──
const toast = reactive({ show: false, message: '', type: 'success' })
let toastTimer = null
const showToast = (message, type = 'success') => {
  toast.message = message; toast.type = type; toast.show = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.show = false }, 3000)
}

// ── 加载 ──
const loadingStats = ref(false)
const loadingQuestions = ref(false)
const loadingRequirements = ref(false)

// ═══════════ Dashboard ═══════════
const dashboardStats = ref([
  { label: '注册用户数', value: '0', icon: 'mdi:account-multiple', dot: '#eef4ff', color: '#315fd6' },
  { label: '题库总数', value: '0', icon: 'mdi:head-question-outline', dot: '#fff7e8', color: '#d88d14' },
  { label: '门槛总数', value: '0', icon: 'mdi:target', dot: '#ecf8f5', color: '#16a34a' },
])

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
      getAdminDashboard(), getUserStats(),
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
  } catch (err) { console.error('加载面板失败', err) }
  finally { loadingStats.value = false }
}

const loadUsers = async () => {
  try {
    const params = { page: userPage.value, size: userSize.value }
    if (userKeyword.value) params.keyword = userKeyword.value
    const res = await getUserList(params)
    const data = res.data || res
    userList.value = data.items || data || []
    userTotal.value = data.total || userList.value.length
  } catch (err) { console.error('加载用户列表失败', err) }
}

const handleUpdateSemester = async () => {
  if (!semester.value) return
  try { await updateSemester({ semester: semester.value }); showToast('学期更新成功'); semester.value = '' }
  catch { showToast('学期更新失败', 'error') }
}

// ═══════════ Questions ═══════════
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

const filteredQuestions = computed(() => {
  let list = allQuestions.value
  const kw = questionKeyword.value.trim().toLowerCase()
  if (kw) list = list.filter(q => (q.title || '').toLowerCase().includes(kw))
  if (questionDirectionFilter.value) list = list.filter(q => q.direction === questionDirectionFilter.value)
  if (questionCategoryFilter.value) list = list.filter(q => q.category === questionCategoryFilter.value)
  if (questionDifficultyFilter.value) list = list.filter(q => q.difficulty === questionDifficultyFilter.value)
  if (questionTypeFilter.value) list = list.filter(q => q.question_type === questionTypeFilter.value)
  return list
})
const questionList = computed(() => filteredQuestions.value.slice((questionPage.value - 1) * questionPageSize, questionPage.value * questionPageSize))
const questionTotal = computed(() => filteredQuestions.value.length)
const totalQuestionPages = computed(() => Math.max(1, Math.ceil(filteredQuestions.value.length / questionPageSize)))
const allCategories = computed(() => {
  const cats = new Set(); allQuestions.value.forEach(q => { if (q.category) cats.add(q.category) }); return [...cats].sort()
})
const hasQuestionFilters = computed(() => !!(questionKeyword.value || questionDirectionFilter.value || questionCategoryFilter.value || questionDifficultyFilter.value || questionTypeFilter.value))
const activeFilterChips = computed(() => {
  const chips = []
  if (questionDirectionFilter.value) chips.push({ key: 'direction', label: `方向：${questionDirectionFilter.value}` })
  if (questionCategoryFilter.value) chips.push({ key: 'category', label: `分类：${questionCategoryFilter.value}` })
  if (questionDifficultyFilter.value) chips.push({ key: 'difficulty', label: `难度：${diffText(questionDifficultyFilter.value)}` })
  if (questionTypeFilter.value) chips.push({ key: 'type', label: questionTypeFilter.value === 'choice' ? '选择题' : '实操题' })
  if (questionKeyword.value) chips.push({ key: 'keyword', label: `"${questionKeyword.value}"` })
  return chips
})
const removeFilter = (key) => {
  const map = { direction: questionDirectionFilter, category: questionCategoryFilter, difficulty: questionDifficultyFilter, type: questionTypeFilter, keyword: questionKeyword }
  map[key].value = ''; questionPage.value = 1
}
const clearQuestionFilters = () => {
  questionKeyword.value = questionDirectionFilter.value = questionCategoryFilter.value = questionDifficultyFilter.value = questionTypeFilter.value = ''
  questionPage.value = 1
}
const onQuestionSearch = () => {
  clearTimeout(questionSearchTimer); searchDebouncing.value = true
  questionSearchTimer = setTimeout(() => { searchDebouncing.value = false; questionPage.value = 1 }, 300)
}
const immediateQuestionSearch = () => { clearTimeout(questionSearchTimer); searchDebouncing.value = false; questionPage.value = 1 }

const diffText = (d) => ({ easy: '简单', medium: '中等', hard: '困难' })[d] || d
const diffTag = (d) => ({ easy: 't-grn', medium: 't-amb', hard: 't-red' })[d] || ''

const showQuestionDialog = ref(false)
const editingQuestion = ref(null)
const questionForm = reactive({ direction: '后端', category: '', question_type: 'choice', difficulty: 'medium', title: '', options: '', answer: '', score: 10, dimension: '' })
const optLetters = ['A','B','C','D','E','F','G']
const optionCount = ref(4)
const questionOptions = ref(['','','','','','',''])
const letterCls = (i) => ['bg-blue-50 text-blue-700','bg-green-50 text-green-700','bg-amber-50 text-amber-700','bg-rose-50 text-rose-700','bg-purple-50 text-purple-700','bg-cyan-50 text-cyan-700','bg-pink-50 text-pink-700'][i] || ''

const loadQuestions = async () => {
  loadingQuestions.value = true
  try {
    const size = 100; let allItems = []; let p = 1
    while (true) {
      const res = await getAdminQuestions({ page: p, size })
      const batch = res.data?.items || res.data || res.items || res || []
      if (!Array.isArray(batch) || !batch.length) break
      allItems.push(...batch); if (batch.length < size) break; p++
    }
    allQuestions.value = allItems
  } catch { showToast('题库加载失败', 'error'); allQuestions.value = [] }
  finally { loadingQuestions.value = false }
}

const openQuestionDialog = (q) => {
  if (q) {
    editingQuestion.value = q
    Object.assign(questionForm, { direction: q.direction || '后端', category: q.category || allCategories.value[0] || '', question_type: q.question_type || 'choice', difficulty: q.difficulty || 'medium', title: q.title || '', answer: q.answer || '', score: q.score || 10, dimension: q.dimension || '', options: q.options || '' })
    if (q.options) {
      try {
        const parsed = typeof q.options === 'string' ? JSON.parse(q.options) : q.options
        const keys = Object.keys(parsed)
        optionCount.value = Math.min(Math.max(keys.length, 2), 7)
        questionOptions.value = optLetters.map((_, i) => { const raw = parsed[keys[i]] || ''; return String(raw).replace(/^[A-G]\.\s*/, '') })
      } catch { optionCount.value = 4; questionOptions.value = ['','','','','','',''] }
    } else { optionCount.value = 4; questionOptions.value = ['','','','','','',''] }
  } else {
    editingQuestion.value = null
    Object.assign(questionForm, { direction: '后端', category: allCategories.value[0] || '', question_type: 'choice', difficulty: 'medium', title: '', options: '', answer: '', score: 10, dimension: '' })
    optionCount.value = 4; questionOptions.value = ['','','','','','','']
  }
  showQuestionDialog.value = true
}

const savingQuestion = ref(false)

const handleSaveQuestion = async () => {
  if (savingQuestion.value) return
  savingQuestion.value = true
  try {
    const data = { ...questionForm }
    if (questionForm.question_type === 'choice') {
      const opts = {}; let has = false
      for (let i = 0; i < optionCount.value; i++) { if (questionOptions.value[i]?.trim()) { opts[optLetters[i]] = questionOptions.value[i].trim(); has = true } }
      data.options = has ? JSON.stringify(opts) : null
    } else { data.options = data.options || null }
    data.dimension = data.dimension || null
    if (editingQuestion.value) {
      const updated = await updateQuestion(editingQuestion.value.id, data)
      const fresh = (updated.data || updated)
      const idx = allQuestions.value.findIndex(q => q.id === editingQuestion.value.id)
      if (idx >= 0) allQuestions.value[idx] = { ...allQuestions.value[idx], ...data, ...(fresh || {}) }
      showToast('题目更新成功')
    } else {
      const created = await createQuestion(data)
      const fresh = (created.data || created)
      if (fresh?.id) { allQuestions.value.unshift(fresh) }
      else { loadQuestions() }
      showToast('题目创建成功')
    }
    showQuestionDialog.value = false
  } catch { showToast('保存失败', 'error') }
  finally { savingQuestion.value = false }
}

// ── 删除 ──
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
  deleteTargetType.value = 'question'; deleteTargetId.value = q.id; deleteTargetTitle.value = q.title || '未知题目'
  deleteTargetDirection.value = q.direction || ''; deleteTargetCategory.value = q.category || ''; deleteTargetDifficulty.value = q.difficulty || ''; deleteTargetTier.value = ''
  pendingDelete = () => handleDeleteQuestion(q.id); showDeleteDialog.value = true
}
const handleDeleteQuestion = async (id) => { try { await deleteQuestion(id); allQuestions.value = allQuestions.value.filter(q => q.id !== id); showToast('题目已删除') } catch { showToast('删除失败', 'error') } }

const confirmDeleteRequirement = (r) => {
  deleteTargetType.value = 'requirement'; deleteTargetId.value = r.id; deleteTargetTitle.value = r.position_name || r.title || '未知门槛'
  deleteTargetDirection.value = r.direction || ''; deleteTargetCategory.value = ''; deleteTargetDifficulty.value = ''
  deleteTargetTier.value = r.company_tier || r.tier || ''
  pendingDelete = () => handleDeleteRequirement(r.id); showDeleteDialog.value = true
}
const executeDelete = async () => {
  deleting.value = true
  try {
    if (pendingDelete) await pendingDelete()
  } catch (e) {
    console.error('删除失败:', e)
    showToast('删除失败，请检查网络或权限', 'error')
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

const filteredRequirements = computed(() => {
  let list = allRequirements.value
  const kw = requirementKeyword.value.trim().toLowerCase()
  if (kw) list = list.filter(r => (r.position_name||'').toLowerCase().includes(kw) || (r.title||'').toLowerCase().includes(kw) || (r.direction||'').toLowerCase().includes(kw) || (r.company_tier||'').toLowerCase().includes(kw) || (r.tier||'').toLowerCase().includes(kw))
  return list
})
const paginatedRequirements = computed(() => filteredRequirements.value.slice((requirementPage.value - 1) * requirementPageSize, requirementPage.value * requirementPageSize))
const totalRequirements = computed(() => filteredRequirements.value.length)
const totalRequirementPages = computed(() => Math.max(1, Math.ceil(filteredRequirements.value.length / requirementPageSize)))
const onRequirementSearch = () => { clearTimeout(requirementSearchTimer); requirementSearchTimer = setTimeout(() => { requirementPage.value = 1 }, 300) }
const tierCls = (t) => ({ '大厂':'t-red', '中厂':'t-amb', '小厂':'t-blue', '初创':'t-grn' })[t] || ''

const loadRequirements = async () => {
  if (allRequirements.value.length) return
  loadingRequirements.value = true
  try { const res = await getJobRequirements(); allRequirements.value = res.data || res || [] }
  catch { allRequirements.value = [] }
  finally { loadingRequirements.value = false }
}
const refreshRequirements = async () => {
  loadingRequirements.value = true
  try { const res = await getJobRequirements(); allRequirements.value = res.data || res || [] }
  catch {}
  finally { loadingRequirements.value = false }
}
const openRequirementDialog = (r) => {
  if (r) { editingRequirement.value = r; Object.assign(requirementForm, { direction: r.direction || '', position_name: r.position_name || r.title || '', company_tier: r.company_tier || r.tier || '' }) }
  else { editingRequirement.value = null; Object.assign(requirementForm, { direction: '', position_name: '', company_tier: '' }) }
  showRequirementDialog.value = true
}
const savingRequirement = ref(false)

const handleSaveRequirement = async () => {
  if (savingRequirement.value) return
  savingRequirement.value = true
  try {
    if (editingRequirement.value) {
      const updated = await updateJobRequirement(editingRequirement.value.id, { ...requirementForm })
      const fresh = (updated.data || updated)
      const idx = allRequirements.value.findIndex(r => r.id === editingRequirement.value.id)
      if (idx >= 0) allRequirements.value[idx] = { ...allRequirements.value[idx], ...requirementForm, ...(fresh || {}) }
      showToast('门槛更新成功')
    } else {
      const created = await createJobRequirement({ ...requirementForm })
      const fresh = (created.data || created)
      if (fresh?.id) { allRequirements.value.unshift(fresh) }
      else { refreshRequirements() }
      showToast('门槛创建成功')
    }
    showRequirementDialog.value = false
  } catch { showToast('保存失败', 'error') }
  finally { savingRequirement.value = false }
}
const handleDeleteRequirement = async (id) => { try { await deleteJobRequirement(id); allRequirements.value = allRequirements.value.filter(r => r.id !== id); showToast('门槛已删除') } catch { showToast('删除失败', 'error') } }

// ═══════════ Community ═══════════
const communitySubTab = ref('categories')
const loadingCategories = ref(false)
const loadingCommunityPosts = ref(false)
const categoryList = ref([])
const allCommunityPosts = ref([])
const communityPostPage = ref(1)
const communityPostPageSize = 20
const communityPostKeyword = ref('')
const communityPostCategoryFilter = ref('')
let communityPostSearchTimer = null

const filteredCommunityPosts = computed(() => {
  let list = allCommunityPosts.value
  const kw = communityPostKeyword.value.trim().toLowerCase()
  if (kw) list = list.filter(p => (p.title || '').toLowerCase().includes(kw))
  if (communityPostCategoryFilter.value) list = list.filter(p => p.category_name === communityPostCategoryFilter.value)
  return list
})
const communityPostList = computed(() => filteredCommunityPosts.value.slice((communityPostPage.value - 1) * communityPostPageSize, communityPostPage.value * communityPostPageSize))
const communityPostTotal = computed(() => filteredCommunityPosts.value.length)
const communityPostTotalPages = computed(() => Math.max(1, Math.ceil(filteredCommunityPosts.value.length / communityPostPageSize)))

// ── 帖子评论展开 ──
const expandedPostId = ref(null)
const expandedComments = ref([])
const expandedCommentsError = ref('')
const loadingExpandedComments = ref(false)
const deletingCommentId = ref(null)

const toggleExpandPost = async (postId) => {
  if (expandedPostId.value === postId) {
    expandedPostId.value = null
    expandedComments.value = []
    expandedCommentsError.value = ''
    return
  }
  expandedPostId.value = postId
  expandedCommentsError.value = ''
  loadingExpandedComments.value = true
  try {
    // 直接用 fetch 调客户端同一个接口，带上 admin_token
    const token = localStorage.getItem('admin_token')
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers['Authorization'] = `Bearer ${token}`
    const url = `/api/community/posts/${postId}/comments?page=1&size=100`
    const response = await fetch(url, { headers })
    if (!response.ok) {
      const text = await response.text().catch(() => '')
      throw new Error(`HTTP ${response.status}: ${text}`)
    }
    const json = await response.json()
    // 兼容不同后端返回格式
    if (json.code === 0 && json.data) {
      expandedComments.value = json.data.items || json.data || []
    } else if (Array.isArray(json)) {
      expandedComments.value = json
    } else if (json.items) {
      expandedComments.value = json.items
    } else {
      expandedComments.value = []
    }
  } catch (e) {
    expandedComments.value = []
    expandedCommentsError.value = '评论加载失败：' + (e.message || '网络错误')
    console.error('加载评论失败:', e)
  } finally {
    loadingExpandedComments.value = false
  }
}

// 评论树（嵌套结构）
const expandedCommentTree = computed(() => {
  const list = expandedComments.value || []
  const roots = list.filter(c => !c.parent_id)
  const replies = list.filter(c => c.parent_id)
  const result = roots.map(r => ({
    ...r,
    replies: replies.filter(re => re.parent_id === r.id),
  }))
  // 孤儿回复
  const matchedIds = new Set()
  result.forEach(r => r.replies.forEach(re => matchedIds.add(re.id)))
  const orphans = replies.filter(re => !matchedIds.has(re.id))
  for (const o of orphans) {
    result.push({ ...o, replies: [], _isOrphan: true })
  }
  return result
})

const handleDeleteComment = async (commentId) => {
  if (!confirm('确定要删除这条评论吗？')) return
  deletingCommentId.value = commentId
  try {
    await adminDeleteComment(commentId)
    expandedComments.value = expandedComments.value.filter(c => c.id !== commentId)
    // 更新帖子的评论计数
    const post = allCommunityPosts.value.find(p => p.id === expandedPostId.value)
    if (post && post.comment_count > 0) post.comment_count -= 1
    showToast('评论已删除')
  } catch { showToast('删除失败', 'error') }
  finally { deletingCommentId.value = null }
}

const onCommunityPostSearch = () => {
  clearTimeout(communityPostSearchTimer)
  communityPostSearchTimer = setTimeout(() => { communityPostPage.value = 1 }, 300)
}
const immediateCommunityPostSearch = () => {
  clearTimeout(communityPostSearchTimer)
  communityPostPage.value = 1
}

const loadCategories = async () => {
  loadingCategories.value = true
  try {
    const res = await getCategories()
    const data = res.data || res
    categoryList.value = Array.isArray(data) ? data : (data.items || data.categories || [])
  } catch (e) { console.error('加载分类失败', e); categoryList.value = [] }
  finally { loadingCategories.value = false }
}

const showCategoryDialog = ref(false)
const editingCategory = ref(null)
const categoryForm = reactive({ name: '', description: '', sort_order: 0, is_active: true })

const openCategoryDialog = (c) => {
  if (c) {
    editingCategory.value = c
    Object.assign(categoryForm, { name: c.name || '', description: c.description || '', sort_order: c.sort_order ?? 0, is_active: c.is_active !== false })
  } else {
    editingCategory.value = null
    Object.assign(categoryForm, { name: '', description: '', sort_order: 0, is_active: true })
  }
  showCategoryDialog.value = true
}

const handleSaveCategory = async () => {
  try {
    const data = { ...categoryForm }
    if (editingCategory.value) {
      await updateCategory(editingCategory.value.id, data)
      showToast('分类更新成功')
    } else {
      await createCategory(data)
      showToast('分类创建成功')
    }
    showCategoryDialog.value = false
    loadCategories()
  } catch { showToast('保存失败', 'error') }
}

const confirmDeleteCategory = (c) => {
  deleteTargetType.value = 'category'
  deleteTargetId.value = c.id
  deleteTargetTitle.value = c.name || '未知分类'
  deleteTargetDirection.value = ''
  deleteTargetCategory.value = ''
  deleteTargetDifficulty.value = ''
  deleteTargetTier.value = ''
  pendingDelete = () => handleDeleteCategory(c.id)
  showDeleteDialog.value = true
}

const handleDeleteCategory = async (id) => {
  try { await deleteCategory(id); showToast('分类已删除'); loadCategories() }
  catch { showToast('删除失败', 'error') }
}

// ── 管理员删除帖子追踪（sessionStorage，不改后端）──
const getDeletedPostIds = () => {
  try { return new Set(JSON.parse(sessionStorage.getItem('admin_deleted_posts') || '[]')) }
  catch { return new Set() }
}
const markPostDeleted = (id) => {
  const ids = getDeletedPostIds()
  ids.add(id)
  try { sessionStorage.setItem('admin_deleted_posts', JSON.stringify([...ids])) } catch {}
}

const loadCommunityPosts = async () => {
  loadingCommunityPosts.value = true
  try {
    const deletedIds = getDeletedPostIds()
    let allItems = []
    let page = 1
    const pageSize = 100
    while (true) {
      const res = await getAdminPostList({ page, size: pageSize })
      const payload = res.data || res
      const batch = Array.isArray(payload) ? payload : (payload?.items || payload?.records || [])
      if (!batch.length) break
      // 过滤掉 admin 已手动删除的帖子
      const filtered = batch.filter(p => !deletedIds.has(p.id))
      allItems.push(...filtered)
      if (batch.length < pageSize) break
      page++
    }
    allCommunityPosts.value = allItems
  } catch (e) { console.error('加载帖子失败', e); allCommunityPosts.value = [] }
  finally { loadingCommunityPosts.value = false }
}

const handleTogglePin = async (p) => {
  try {
    await togglePinPost(p.id)
    p.is_pinned = !p.is_pinned
    showToast(p.is_pinned ? '已置顶' : '已取消置顶')
  } catch { showToast('操作失败', 'error') }
}

const handleToggleEssence = async (p) => {
  try {
    await toggleEssencePost(p.id)
    p.is_essence = !p.is_essence
    showToast(p.is_essence ? '已设为精华' : '已取消精华')
  } catch { showToast('操作失败', 'error') }
}

const confirmDeleteCommunityPost = (p) => {
  deleteTargetType.value = 'communityPost'
  deleteTargetId.value = p.id
  deleteTargetTitle.value = p.title || '未知帖子'
  deleteTargetDirection.value = ''
  deleteTargetCategory.value = ''
  deleteTargetDifficulty.value = ''
  deleteTargetTier.value = ''
  pendingDelete = () => handleDeleteCommunityPost(p.id)
  showDeleteDialog.value = true
}

const handleDeleteCommunityPost = async (id) => {
  try {
    const res = await adminDeletePost(id, { reason: '管理员删除' })
    if (res && res.code === 0) {
      showToast('帖子已删除')
      // 记录到 sessionStorage + 从列表中移除
      markPostDeleted(id)
      allCommunityPosts.value = allCommunityPosts.value.filter(p => p.id !== id)
    } else {
      throw new Error(res?.message || '未知错误')
    }
  } catch (e) {
    console.error('管理员删帖失败:', e)
    throw e
  }
}

// ═══════════ Feedback ═══════════
const loadingFeedbackStats = ref(false)
const loadingFeedbackList = ref(false)
const loadingFeedbackDetail = ref(false)
const savingFeedbackStatus = ref(false)
const savingFeedbackReply = ref(false)
const feedbackList = ref([])
const feedbackTotal = ref(0)
const feedbackPage = ref(1)
const feedbackPageSize = 20
const feedbackKeyword = ref('')
const feedbackStatusFilter = ref('')
const feedbackTypeFilter = ref('')
const feedbackDetail = ref(null)
const feedbackReplyText = ref('')
const showFeedbackDetail = ref(false)
let feedbackSearchTimer = null

const feedbackStatsCards = ref([
  { key: 'pending', label: '待处理', value: '0', icon: 'mdi:clock-outline', dot: '#fff7e8', color: '#d88d14' },
  { key: 'reviewing', label: '处理中', value: '0', icon: 'mdi:progress-check', dot: '#eef4ff', color: '#315fd6' },
  { key: 'resolved', label: '已解决', value: '0', icon: 'mdi:check-circle-outline', dot: '#f0fdf4', color: '#16a34a' },
  { key: 'declined', label: '已拒绝', value: '0', icon: 'mdi:cancel-outline', dot: '#fef2f2', color: '#dc2626' },
])

const feedbackTotalPages = computed(() => Math.max(1, Math.ceil(feedbackTotal.value / feedbackPageSize)))
const feedbackStatusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'reviewing', label: '处理中' },
  { value: 'resolved', label: '已解决' },
  { value: 'declined', label: '已拒绝' },
]

const onFeedbackSearch = () => {
  clearTimeout(feedbackSearchTimer)
  feedbackSearchTimer = setTimeout(() => { feedbackPage.value = 1; loadFeedbackList() }, 400)
}

const loadFeedbackStats = async () => {
  loadingFeedbackStats.value = true
  try {
    const res = await getFeedbackStats()
    const data = res.data || res
    if (data) {
      feedbackStatsCards.value = [
        { ...feedbackStatsCards.value[0], value: data.pending ?? data.total_pending ?? '0' },
        { ...feedbackStatsCards.value[1], value: data.reviewing ?? data.total_reviewing ?? '0' },
        { ...feedbackStatsCards.value[2], value: data.resolved ?? data.total_resolved ?? '0' },
        { ...feedbackStatsCards.value[3], value: data.declined ?? data.total_declined ?? '0' },
      ]
    }
  } catch { /* stats are optional */ }
  finally { loadingFeedbackStats.value = false }
}

const loadFeedbackList = async () => {
  loadingFeedbackList.value = true
  try {
    const params = { page: feedbackPage.value, size: feedbackPageSize }
    if (feedbackKeyword.value) params.keyword = feedbackKeyword.value
    if (feedbackStatusFilter.value) params.status = feedbackStatusFilter.value
    if (feedbackTypeFilter.value) params.type = feedbackTypeFilter.value
    const res = await getAdminFeedbackList(params)
    const data = res.data || res
    feedbackList.value = data.items || data || []
    feedbackTotal.value = data.total || feedbackList.value.length
    // 批量补全用户信息
    enrichFeedbackUsers()
  } catch { feedbackList.value = [] }
  finally { loadingFeedbackList.value = false }
}

async function enrichFeedbackUsers() {
  const items = feedbackList.value.filter(fb => !fb.user)
  if (!items.length) return
  const results = await Promise.allSettled(
    items.map(fb => getAdminFeedbackDetail(fb.id))
  )
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      const detail = r.value.data || r.value
      if (detail?.user) {
        const fb = feedbackList.value.find(f => f.id === items[i].id)
        if (fb) fb.user = detail.user
      }
    }
  })
}

const openFeedbackDetail = async (fb) => {
  showFeedbackDetail.value = true
  feedbackDetail.value = fb
  feedbackReplyText.value = ''
  loadingFeedbackDetail.value = true
  try {
    const res = await getAdminFeedbackDetail(fb.id)
    const detail = res.data || res
    feedbackDetail.value = detail
    if (detail?.reply) feedbackReplyText.value = detail.reply
    // 把详情中的用户信息回写到列表项
    if (detail?.user) {
      const idx = feedbackList.value.findIndex(f => f.id === fb.id)
      if (idx >= 0) feedbackList.value[idx] = { ...feedbackList.value[idx], user: detail.user }
    }
  } catch { /* use the list item data */ }
  finally { loadingFeedbackDetail.value = false }
}

const handleUpdateFeedbackStatus = async (status) => {
  if (!feedbackDetail.value) return
  savingFeedbackStatus.value = true
  try {
    await updateFeedbackStatus(feedbackDetail.value.id, { status })
    feedbackDetail.value.status = status
    showToast('状态已更新')
    loadFeedbackList()
    loadFeedbackStats()
  } catch { showToast('更新失败', 'error') }
  finally { savingFeedbackStatus.value = false }
}

const handleReplyFeedback = async () => {
  if (!feedbackDetail.value || !feedbackReplyText.value) return
  savingFeedbackReply.value = true
  try {
    await replyFeedback(feedbackDetail.value.id, { reply: feedbackReplyText.value })
    feedbackDetail.value.reply = feedbackReplyText.value
    showToast('回复已发送')
  } catch { showToast('回复失败', 'error') }
  finally { savingFeedbackReply.value = false }
}

const feedbackTypeText = (t) => ({ bug: 'Bug', feature: '功能建议', experience: '使用体验', other: '其他' })[t] || t || '-'
const feedbackTypeCls = (t) => ({ bug: 't-red', feature: 't-blue', experience: 't-purple', other: '' })[t] || ''
const feedbackStatusText = (s) => ({ pending: '待处理', reviewing: '处理中', resolved: '已解决', declined: '已拒绝' })[s] || s || '-'
const feedbackStatusCls = (s) => ({ pending: 't-amb', reviewing: 't-blue', resolved: 't-grn', declined: 't-red' })[s] || ''
const formatDate = (d) => {
  if (!d) return '-'
  const dt = new Date(d)
  if (isNaN(dt.getTime())) return d
  return dt.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }) + ' ' + dt.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

// ── 辅助函数 ──
const catColors = ['#315fd6', '#16a34a', '#d88d14', '#dc2626', '#8b5cf6', '#0891b2', '#e11d48', '#65a30d']

const avatarColor = (name) => {
  const colors = ['#315fd6','#16a34a','#d88d14','#dc2626','#8b5cf6','#0891b2','#e11d48']
  let hash = 0
  for (let i = 0; i < String(name).length; i++) hash = String(name).charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

const feedbackTypeIcon = (t) => ({ bug: 'mdi:bug-outline', feature: 'mdi:lightbulb-outline', experience: 'mdi:star-outline', other: 'mdi:dots-horizontal-circle-outline' })[t] || 'mdi:dots-horizontal-circle-outline'

const statusDone = (status) => {
  const order = { pending: 0, reviewing: 1, resolved: 2, declined: 2 }
  const current = feedbackDetail.value?.status || 'reviewing'
  return order[status] < order[current]
}

// ── 跳页 ──
const pageJumpInput = reactive({ user: '', question: '', requirement: '', communityPost: '', feedback: '' })

function handlePageJump(section, pageRef, totalPages, loadFn) {
  const val = parseInt(pageJumpInput[section], 10)
  if (isNaN(val) || val < 1 || val > totalPages) { pageJumpInput[section] = ''; return }
  pageRef.value = val
  pageJumpInput[section] = ''
  if (loadFn) loadFn()
}

// ── Auth ──
const handleLogout = () => { auth.adminLogout(); router.push('/admin/login') }

onMounted(() => { loadDashboard(); loadUsers() })
</script>

<style scoped>
/* ═══════════ 全局重置 ═══════════ */
.admin { min-height: 100vh; background: #fafbfc; color: #1e293b; }

/* ═══════════ 顶部栏 ═══════════ */
.topbar { position: sticky; top: 0; z-index: 30; background: rgba(255,255,255,0.8); backdrop-filter: blur(12px); border-bottom: 1px solid #e8ecf2; }
.topbar-inner { max-width: 1280px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; height: 52px; }
.logo-dot { width: 8px; height: 8px; border-radius: 50%; background: #315fd6; box-shadow: 0 0 0 4px rgba(49,95,214,0.12); }
.topbar-title { font-weight: 700; font-size: 15px; letter-spacing: -0.02em; }
.topbar-sub { font-size: 12px; color: #94a3b8; margin-left: 12px; padding-left: 12px; border-left: 1px solid #e8ecf2; display: none; }
@media (min-width: 640px) { .topbar-sub { display: inline; } }
.tb-btn { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #475569; padding: 6px 14px; border-radius: 8px; transition: background 0.15s; border: none; background: transparent; cursor: pointer; }
.tb-btn:hover { background: #f1f5f9; }
.tb-btn-out { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #dc2626; padding: 6px 14px; border-radius: 8px; transition: background 0.15s; border: none; background: transparent; cursor: pointer; }
.tb-btn-out:hover { background: #fef2f2; }

/* ═══════════ 主体 ═══════════ */
.main { max-width: 1280px; margin: 0 auto; padding: 28px 32px 60px; }
.sec { animation: fadeIn 0.35s ease; }

/* ═══════════ Tab ═══════════ */
.tabs { display: flex; gap: 4px; margin-bottom: 32px; padding: 4px; background: #f1f5f9; border-radius: 12px; width: fit-content; }
.tab { display: inline-flex; align-items: center; gap: 7px; padding: 7px 18px; font-size: 13px; font-weight: 500; color: #64748b; border-radius: 9px; background: transparent; border: none; cursor: pointer; transition: all 0.2s; }
.tab:hover { color: #334155; }
.tab.active { background: #fff; color: #0f172a; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }

/* ═══════════ 数据面板 ═══════════ */
.dash-header { margin-bottom: 28px; }
.dash-header h2 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 4px; color: #0f172a; }
.dash-header p { font-size: 13px; color: #94a3b8; margin: 0; }

/* 加载骨架 */
.dash-loading { padding: 12px 0 40px; }
.dash-skel-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.dash-skel-card { background: #fff; border: 1px solid #e8ecf2; border-radius: 16px; padding: 24px; overflow: hidden; }
.dash-skel-bar { height: 4px; background: #f1f5f9; margin: -24px -24px 20px; }
.dash-skel-icon { width: 44px; height: 44px; border-radius: 12px; background: #f1f5f9; margin-bottom: 16px; }
.dash-skel-val { width: 60%; height: 24px; background: #f1f5f9; border-radius: 6px; margin-bottom: 8px; }
.dash-skel-label { width: 40%; height: 14px; background: #f1f5f9; border-radius: 4px; animation: shimmer 1.5s infinite; }
.dash-skel-card .dash-skel-val,
.dash-skel-card .dash-skel-icon { animation: shimmer 1.5s infinite; }

/* 统计卡片 */
.dash-stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 28px; }
.dash-stat-card { background: #fff; border: 1px solid #e8ecf2; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04); transition: all 0.25s; }
.dash-stat-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); transform: translateY(-2px); border-color: #dce4f0; }
.dash-stat-accent { height: 4px; }
.dash-stat-body { display: flex; align-items: center; gap: 16px; padding: 22px 24px 20px; }
.dash-stat-icon { width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
.dash-stat-info { min-width: 0; }
.dash-stat-value { display: block; font-size: 28px; font-weight: 700; letter-spacing: -0.03em; line-height: 1; color: #0f172a; }
.dash-stat-label { display: block; font-size: 12px; color: #94a3b8; margin-top: 4px; }

/* 通用卡片 */
.dash-card { background: #fff; border: 1px solid #e8ecf2; border-radius: 16px; padding: 20px 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.03); margin-bottom: 20px; }
.dash-card .sec-head { margin-bottom: 16px; }
.dash-card .pager { margin-top: 16px; }
.dash-empty-hint { font-size: 11px; color: #cbd5e1; }

/* 学期设置 */
.dash-semester-icon { width: 36px; height: 36px; border-radius: 10px; background: #f0fdf4; color: #16a34a; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
.dash-semester-hint { font-size: 11px; color: #94a3b8; margin: 2px 0 0; }
.dash-semester-form { display: flex; gap: 12px; align-items: center; }
.dash-semester-inp { flex: 1; max-width: 420px; }

/* 响应式 */
@media (max-width: 900px) {
  .dash-stat-grid { grid-template-columns: 1fr; }
  .dash-skel-grid { grid-template-columns: 1fr; }
  .dash-semester-form { flex-direction: column; align-items: stretch; }
  .dash-semester-inp { max-width: none; }
}

/* ═══════════ 分割线 ═══════════ */
.divider { border: none; border-top: 1px solid #e8ecf2; margin: 28px 0; }

/* ═══════════ 区域标题 ═══════════ */
.sec-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.sec-head h3 { font-size: 16px; font-weight: 600; margin: 0; }
.count { font-size: 11px; color: #94a3b8; background: #f1f5f9; padding: 2px 8px; border-radius: 999px; font-weight: 500; }

/* ═══════════ 筛选栏 ═══════════ */
.filter-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 20px; }
.qry { height: 36px; padding: 0 12px; font-size: 13px; border: 1px solid #e8ecf2; border-radius: 8px; background: #fff; outline: none; width: 100%; box-sizing: border-box; color: #334155; }
.qry:focus { border-color: #93b7ff; box-shadow: 0 0 0 3px rgba(49,95,214,0.06); }
.qry::placeholder { color: #cbd5e1; }
.sel { height: 36px; padding: 0 28px 0 10px; font-size: 12px; border: 1px solid #e8ecf2; border-radius: 8px; background: #fff; outline: none; color: #475569; cursor: pointer; appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath fill='%2394a3b8' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 8px center; }
.sel:focus { border-color: #93b7ff; }
/* ═══════════ 表格 ═══════════ */
.tbl-wrap { overflow-x: auto; }
.tbl { width: 100%; border-collapse: collapse; font-size: 13px; }
.tbl th { text-align: left; padding: 10px 12px; font-weight: 500; color: #94a3b8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #e8ecf2; white-space: nowrap; }
.tbl td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.tbl tbody tr:hover { background: #f8fafc; }
.tbl code { font-size: 11px; color: #94a3b8; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
.muted { color: #94a3b8; }
.fw { font-weight: 500; }
.lg { display: none; }
@media (min-width: 1024px) { .lg { display: table-cell; } }

/* 表格标签 */
.tag { display: inline-block; font-size: 11px; font-weight: 500; color: #475569; background: #f1f5f9; padding: 2px 8px; border-radius: 6px; }
.tag.sm { font-size: 10px; padding: 1px 6px; }
.t-pri { color: #315fd6; background: #eef4ff; }
.t-grn { color: #16a34a; background: #f0fdf4; }
.t-amb { color: #d88d14; background: #fff7e8; }
.t-red { color: #dc2626; background: #fef2f2; }
.t-blue { color: #2563eb; background: #eff6ff; }
.t-purple { color: #7c3aed; background: #faf5ff; }

/* 状态点 */
.dot-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 500; padding: 2px 10px; border-radius: 999px; }
.dot-badge::before { content: ''; width: 6px; height: 6px; border-radius: 50%; }
.dot-badge.on { color: #16a34a; background: #f0fdf4; }
.dot-badge.on::before { background: #16a34a; }
.dot-badge.off { color: #dc2626; background: #fef2f2; }
.dot-badge.off::before { background: #dc2626; }

/* 行操作按钮 */
.row-acts { display: flex; gap: 2px; }
.act { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border: none; background: transparent; color: #94a3b8; cursor: pointer; border-radius: 6px; font-size: 15px; transition: all 0.15s; }
.act:hover { background: #f1f5f9; color: #475569; }
.act.del:hover { background: #fef2f2; color: #dc2626; }

/* ═══════════ 分页 ═══════════ */
.pager { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; font-size: 12px; color: #94a3b8; }
.pager button { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 1px solid #e8ecf2; border-radius: 6px; background: #fff; color: #64748b; cursor: pointer; font-size: 16px; transition: all 0.15s; }
.pager button:hover:not(:disabled) { border-color: #cbd5e1; color: #334155; }
.pager button:disabled { opacity: 0.3; cursor: default; }
.pager-edge { font-size: 18px !important; }
.pager-jump { width: 48px; height: 28px; padding: 0 4px; font-size: 12px; text-align: center; border: 1px solid #e8ecf2; border-radius: 6px; background: #fff; color: #334155; outline: none; box-sizing: border-box; }
.pager-jump:focus { border-color: #93b7ff; box-shadow: 0 0 0 3px rgba(49,95,214,0.06); }
.pager-jump::placeholder { color: #cbd5e1; font-size: 10px; }

/* ═══════════ 内联表单 ═══════════ */
.inline-form { display: flex; align-items: center; gap: 12px; }
.inp { width: 100%; height: 40px; padding: 0 14px; font-size: 13px; border: 1px solid #e8ecf2; border-radius: 10px; background: #fff; outline: none; color: #334155; box-sizing: border-box; }
.inp:focus { border-color: #93b7ff; box-shadow: 0 0 0 3px rgba(49,95,214,0.06); }
.inp::placeholder { color: #cbd5e1; }
textarea.inp { height: auto; padding: 10px 14px; resize: vertical; }

/* 按钮 */
.btn-pri { display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 20px; font-size: 13px; font-weight: 600; color: #fff; background: #315fd6; border: none; border-radius: 10px; cursor: pointer; transition: all 0.2s; }
.btn-pri:hover { background: #2851c0; }
.btn-pri-sm { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 16px; font-size: 12px; font-weight: 600; color: #fff; background: #315fd6; border: none; border-radius: 8px; cursor: pointer; transition: all 0.2s; }
.btn-pri-sm:hover { background: #2851c0; }
.btn-pri-sm:disabled { opacity: 0.4; cursor: default; }
.btn-sec { display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 20px; font-size: 13px; font-weight: 500; color: #475569; background: #fff; border: 1px solid #e8ecf2; border-radius: 10px; cursor: pointer; transition: all 0.2s; }
.btn-sec:hover { background: #f8fafc; border-color: #cbd5e1; }
.btn-del { display: inline-flex; align-items: center; gap: 7px; height: 40px; padding: 0 20px; font-size: 13px; font-weight: 600; color: #fff; background: #dc2626; border: none; border-radius: 10px; cursor: pointer; transition: all 0.2s; }
.btn-del:hover { background: #b91c1c; }
.btn-del:disabled { opacity: 0.5; cursor: default; }

/* ═══════════ 空状态 ═══════════ */
.empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; color: #cbd5e1; font-size: 36px; }
.empty p { font-size: 14px; color: #94a3b8; margin-top: 12px; }

/* ═══════════ 加载 ═══════════ */
.loading { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 60px 0; font-size: 14px; color: #94a3b8; }

/* ═══════════ 弹窗 ═══════════ */
.modal-mask { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(15,23,42,0.35); backdrop-filter: blur(4px); padding: 20px; }
.modal { width: 100%; max-width: 480px; background: #fff; border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,0.12); max-height: 90vh; display: flex; flex-direction: column; }
.modal-lg { max-width: 640px; }
.modal-sm { max-width: 400px; }
.modal-hd { display: flex; align-items: flex-start; justify-content: space-between; padding: 20px 24px 0; }
.modal-hd h2 { font-size: 18px; font-weight: 700; margin: 0 0 4px; }
.modal-hd p { font-size: 13px; color: #94a3b8; margin: 0; }
.modal-hd.warn { padding-bottom: 16px; border-bottom: 1px solid #fecaca; background: #fff5f5; margin-bottom: 0; border-radius: 16px 16px 0 0; padding-top: 16px; margin: -1px -1px 0; }
.modal-x { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: none; background: none; color: #94a3b8; cursor: pointer; border-radius: 8px; font-size: 20px; flex-shrink: 0; }
.modal-x:hover { background: #f1f5f9; color: #475569; }
.modal-bd { padding: 20px 24px; overflow-y: auto; flex: 1; }
.modal-ft { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid #f1f5f9; }

.modal-bd label { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 4px; }
.modal-bd label i { color: #dc2626; font-style: normal; }
.modal-bd fieldset { border: none; padding: 0; margin-bottom: 24px; }
.modal-bd legend { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #f1f5f9; width: 100%; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
.hint { font-size: 11px; color: #cbd5e1; margin-top: 4px; }
.w-auto { width: auto !important; }

.opt-letter { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 8px; font-size: 13px; font-weight: 700; flex-shrink: 0; }

/* 删除弹窗 */
.del-info { background: #f8fafc; border: 1px solid #e8ecf2; border-radius: 10px; padding: 14px; }
.del-type { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; background: #eef4ff; color: #315fd6; padding: 2px 8px; border-radius: 4px; }
.del-id { font-size: 11px; color: #94a3b8; margin-left: 8px; }
.del-title { font-size: 14px; font-weight: 600; margin-top: 8px; }
.del-warn { display: flex; align-items: flex-start; gap: 8px; margin-top: 14px; font-size: 12px; color: #dc2626; background: #fff5f5; border-radius: 10px; padding: 12px; line-height: 1.5; }

/* ═══════════ Toast ═══════════ */
.toast-wrap { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); z-index: 70; }
.toast { display: flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 10px; font-size: 13px; font-weight: 500; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
.toast-ok { background: #16a34a; color: #fff; }
.toast-err { background: #dc2626; color: #fff; }

/* ═══════════ 过渡 ═══════════ */
.modal-enter-active, .modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-enter-from .modal-lg, .modal-enter-from .modal-sm { transform: scale(0.96) translateY(8px); }

.toast-enter-active { transition: all 0.3s ease; }
.toast-leave-active { transition: all 0.2s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

/* ═══════════ 子Tab（Pill 风格） ═══════════ */
.sub-tabs-bar { display: flex; gap: 6px; margin-bottom: 28px; }
.pill-tab { display: inline-flex; align-items: center; gap: 7px; padding: 8px 22px; font-size: 13px; font-weight: 500; color: #64748b; background: #fff; border: 1px solid #e8ecf2; border-radius: 999px; cursor: pointer; transition: all 0.2s; }
.pill-tab:hover { border-color: #c5d4fd; color: #315fd6; background: #fafbff; }
.pill-tab.on { background: #315fd6; color: #fff; border-color: #315fd6; font-weight: 600; box-shadow: 0 2px 8px rgba(49,95,214,0.25); }

/* ═══════════ 分类卡片网格 ═══════════ */
.cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.cat-card { background: #fff; border: 1px solid #e8ecf2; border-radius: 14px; padding: 20px; transition: all 0.2s; cursor: default; display: flex; flex-direction: column; gap: 14px; }
.cat-card:hover { border-color: #c5d4fd; box-shadow: 0 4px 16px rgba(0,0,0,0.04); transform: translateY(-1px); }
.cat-card.off { opacity: 0.55; }
.cat-card.add { border-style: dashed; border-color: #cbd5e1; cursor: pointer; align-items: center; justify-content: center; color: #94a3b8; min-height: 160px; }
.cat-card.add:hover { border-color: #315fd6; color: #315fd6; background: #fafbff; }
.cat-card.add .icon { font-size: 28px; }
.cat-card.add span { font-size: 13px; font-weight: 500; }
.cat-card.skeleton { min-height: 140px; background: linear-gradient(90deg, #f1f5f9 25%, #e8ecf2 50%, #f1f5f9 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-color: transparent; }
.cat-card-top { display: flex; align-items: center; justify-content: space-between; }
.cat-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.cat-badge { font-size: 10px; font-weight: 600; padding: 2px 10px; border-radius: 999px; }
.cat-badge.on { background: #f0fdf4; color: #16a34a; }
.cat-badge.off { background: #fef2f2; color: #dc2626; }
.cat-card-body h4 { font-size: 15px; font-weight: 600; margin: 0; color: #1e293b; }
.cat-card-body p { font-size: 12px; color: #94a3b8; margin: 6px 0 0; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cat-card-body .muted-italic { font-style: italic; }
.cat-card-foot { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
.cat-sort { font-size: 11px; color: #cbd5e1; display: flex; align-items: center; gap: 4px; }

/* ═══════════ 增强表格 ═══════════ */
.tbl.enhanced { border-collapse: separate; border-spacing: 0; }
.tbl.enhanced thead th { background: #f8fafc; font-size: 10px; font-weight: 700; letter-spacing: 0.06em; padding: 10px 14px; border-bottom: 2px solid #e8ecf2; }
.tbl.enhanced tbody td { padding: 12px 14px; border-bottom: 1px solid #f1f5f9; }
.tbl.enhanced tbody tr { transition: background 0.15s; }
.tbl.enhanced tbody tr:hover { background: #fafcff; }
.tbl.enhanced tbody tr.row-pinned { background: #fefce8; }
.tbl.enhanced tbody tr.row-pinned:hover { background: #fef9c3; }
.tbl.enhanced tbody tr.row-deleted { opacity: 0.5; }
.post-title-line { display: flex; align-items: center; gap: 6px; }
.post-title-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 280px; display: inline-block; }
.marker { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; font-weight: 600; padding: 1px 7px; border-radius: 4px; white-space: nowrap; flex-shrink: 0; }
.marker.pin { background: #fef2f2; color: #dc2626; }
.marker.essence { background: #fff7e8; color: #d88d14; }
.user-mini { display: flex; align-items: center; gap: 8px; }
.user-avatar-sm { width: 26px; height: 26px; border-radius: 50%; background: #eef4ff; color: #315fd6; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
.status-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; flex-shrink: 0; }
.status-dot.green { background: #16a34a; box-shadow: 0 0 0 3px rgba(22,163,74,0.12); }
.status-dot.red { background: #dc2626; box-shadow: 0 0 0 3px rgba(220,38,38,0.12); }
.tag.soft { background: #f8fafc; color: #64748b; border: 1px solid #e8ecf2; }
.row-acts .act.active { color: #315fd6; background: #eef4ff; }

/* ═══════════ 反馈统计卡片 ═══════════ */
.fb-stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.fb-stat-card { background: #fff; border: 1px solid #e8ecf2; border-radius: 14px; padding: 18px 20px; display: flex; align-items: center; gap: 14px; cursor: pointer; transition: all 0.2s; position: relative; }
.fb-stat-card:hover { border-color: #c5d4fd; box-shadow: 0 4px 12px rgba(0,0,0,0.04); }
.fb-stat-card.active { border-color: #315fd6; background: #fafbff; box-shadow: 0 0 0 3px rgba(49,95,214,0.08); }
.fb-stat-icon { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.fb-stat-info b { display: block; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
.fb-stat-info span { font-size: 11px; color: #94a3b8; }
.fb-stat-check { position: absolute; top: 10px; right: 12px; color: #315fd6; font-size: 16px; }

/* ═══════════ 反馈列表增强 ═══════════ */
.fb-row { cursor: pointer; transition: all 0.15s; }
.fb-row:hover { background: #fafcff !important; }
.fb-type-tag { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 500; padding: 3px 10px; border-radius: 6px; white-space: nowrap; }
.fb-type-tag.t-bug { background: #fef2f2; color: #dc2626; }
.fb-type-tag.t-feature { background: #eff6ff; color: #2563eb; }
.fb-type-tag.t-improvement { background: #fff7e8; color: #d88d14; }
.fb-type-tag.t-experience { background: #faf5ff; color: #7c3aed; }
.fb-type-tag.t-other { background: #f1f5f9; color: #64748b; }
.fb-status-badge { display: inline-block; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
.fb-status-badge.s-pending { background: #fff7e8; color: #b45309; }
.fb-status-badge.s-reviewing { background: #eef4ff; color: #315fd6; }
.fb-status-badge.s-resolved { background: #f0fdf4; color: #16a34a; }
.fb-status-badge.s-declined { background: #fef2f2; color: #dc2626; }
.fb-status-badge.sm { font-size: 10px; padding: 2px 8px; }
/* ═══════════ 反馈详情弹窗 ═══════════ */
.modal-xl { max-width: 900px; }
.fb-hd-icon { width: 36px; height: 36px; border-radius: 10px; background: #eef4ff; color: #315fd6; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
.fb-hd-pending { border-bottom: 3px solid #f59e0b; }
.fb-hd-reviewing { border-bottom: 3px solid #315fd6; }
.fb-hd-resolved { border-bottom: 3px solid #16a34a; }
.fb-hd-declined { border-bottom: 3px solid #dc2626; }
.dot-sep { width: 3px; height: 3px; border-radius: 50%; background: #cbd5e1; display: inline-block; margin: 0 6px; vertical-align: middle; }

.fb-detail-body { padding: 0; }
.fb-detail-content { padding: 24px; }
.fb-tags-row { display: flex; align-items: center; gap: 8px; margin-bottom: 20px; }
.fb-section { margin-bottom: 24px; }
.fb-section-title { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; margin: 0 0 10px; }
.fb-text-block { background: #f8fafc; border: 1px solid #e8ecf2; border-radius: 10px; padding: 14px 16px; font-size: 14px; color: #334155; line-height: 1.7; white-space: pre-wrap; }
.fb-text-block.reply { background: #f0fdf4; border-color: #bbf7d0; }
.fb-sub-label { font-size: 11px; font-weight: 600; color: #64748b; margin: 0 0 8px; }

.fb-status-flow { display: flex; align-items: center; flex-wrap: wrap; margin-bottom: 20px; gap: 0; }
.fb-flow-step { display: flex; align-items: center; gap: 6px; cursor: pointer; flex-shrink: 0; }
.fb-flow-step .flow-dot { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #e8ecf2; background: #fff; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
.fb-flow-step.current .flow-dot { border-color: #315fd6; background: #eef4ff; box-shadow: 0 0 0 4px rgba(49,95,214,0.1); color: #315fd6; }
.fb-flow-step.current--resolved .flow-dot { border-color: #16a34a; background: #16a34a; color: #fff; }
.fb-flow-step.current--declined .flow-dot { border-color: #dc2626; background: #dc2626; color: #fff; }
.fb-flow-step.done .flow-dot { border-color: #16a34a; background: #16a34a; color: #fff; }
.fb-flow-step:hover .flow-dot { border-color: #315fd6; transform: scale(1.1); }
.fb-flow-step .flow-label { font-size: 10px; color: #94a3b8; white-space: nowrap; }
.fb-flow-step.current .flow-label { color: #315fd6; font-weight: 600; font-size: 11px; }
.fb-flow-step.current--resolved .flow-label { color: #16a34a; }
.fb-flow-step.current--declined .flow-label { color: #dc2626; }
.fb-flow-step.done .flow-label { color: #16a34a; }
.fb-flow-step .flow-line { width: 18px; height: 1.5px; background: #e8ecf2; margin: 0 2px; flex-shrink: 0; }
.fb-flow-step.done .flow-line { background: #16a34a; }
.fb-reply-input { border-radius: 10px; }

/* ═══════════ 空状态卡片 ═══════════ */
.empty-state-card { background: #fff; border: 2px dashed #e8ecf2; border-radius: 16px; padding: 48px 24px; text-align: center; cursor: pointer; transition: all 0.2s; }
.empty-state-card:hover { border-color: #c5d4fd; background: #fafbff; }
.empty-icon-ring { width: 56px; height: 56px; border-radius: 50%; background: #f1f5f9; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; font-size: 26px; color: #94a3b8; }
.empty-state-card h4 { font-size: 15px; font-weight: 600; margin: 0 0 6px; color: #334155; }
.empty-state-card p { font-size: 13px; color: #94a3b8; margin: 0; }

/* ═══════════ 筛选芯片 ═══════════ */
.filter-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 500; padding: 3px 10px; background: #eef4ff; color: #315fd6; border-radius: 999px; cursor: pointer; transition: all 0.15s; }
.filter-chip:hover { background: #dce6fd; }
.page-indicator { font-size: 12px; color: #64748b; padding: 0 6px; }

/* ═══════════ 其他 ═══════════ */
.rounded-xl { border-radius: 12px !important; }
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes pulse-dot { 0%, 100% { box-shadow: 0 0 0 3px rgba(220,38,38,0.2); } 50% { box-shadow: 0 0 0 8px rgba(220,38,38,0.05); } }

/* ═══════════ 帖子展开按钮 ═══════════ */
.expand-btn { transition: transform 0.2s; }
.expand-btn.expanded { color: #315fd6; background: #eef4ff; }

/* ═══════════ 评论展开行 ═══════════ */
.comment-expand-row { background: #f8fafc; }
.comment-expand-row td { padding: 0 !important; border-bottom: 2px solid #e8ecf2 !important; }
.comment-expand-panel { padding: 16px 20px; }
.comment-expand-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid #e8ecf2; }
.comment-expand-count { font-size: 12px; font-weight: 600; color: #475569; }
.comment-expand-list { display: flex; flex-direction: column; gap: 0; }
.comment-expand-item { position: relative; }
.comment-expand-main { position: relative; padding: 10px 14px; background: #fff; border: 1px solid #e8ecf2; border-radius: 10px; margin-bottom: 0; }
.comment-expand-main.reply { background: #fafcff; border-color: #e8ecf2; }
.comment-expand-text { font-size: 13px; color: #334155; line-height: 1.6; margin: 4px 0 0; white-space: pre-wrap; }
.comment-expand-text.reply { font-size: 12px; color: #475569; }
.comment-expand-replies { margin-left: 32px; padding-left: 16px; border-left: 2px solid rgba(49, 95, 214, 0.12); display: flex; flex-direction: column; gap: 6px; margin-top: 6px; margin-bottom: 6px; }
.comment-expand-item + .comment-expand-item { margin-top: 8px; }
</style>
