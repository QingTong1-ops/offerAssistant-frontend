<template>
  <div class="app-shell">
    <NavBar />

    <main class="page-shell py-10 md:py-12">
      <div>
        <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">个人中心</h1>
        <p class="mt-2 text-sm leading-6 text-surface-500">管理你的资料、能力画像和求职动态。</p>
      </div>

      <section class="mt-10 grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside class="space-y-6">
          <section class="surface-panel px-6 py-6">
            <div class="flex flex-col items-center text-center">
              <div class="relative group">
                <img :src="avatarSrc" alt="用户头像" class="h-24 w-24 rounded-full object-cover ring-4 ring-surface-100">
                <label class="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/35 opacity-0 transition-opacity group-hover:opacity-100" title="更换头像">
                  <iconify-icon icon="mdi:camera-plus" class="text-2xl text-white"></iconify-icon>
                  <input type="file" accept="image/*" class="hidden" @change="handleAvatarChange">
                </label>
                <div v-if="uploadingAvatar" class="absolute inset-0 flex items-center justify-center rounded-full bg-black/30">
                  <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-white"></iconify-icon>
                </div>
              </div>

              <h2 class="mt-5 text-2xl font-bold text-surface-900">{{ displayName }}</h2>
              <p class="mt-2 text-sm text-surface-500">{{ user.school || '未填写学校' }} · {{ user.degree || '未填写学历' }}</p>
              <div class="mt-4 flex flex-wrap justify-center gap-2">
                <span class="info-tag">{{ user.target_position || '目标岗位未设置' }}</span>
                <span class="info-tag">{{ user.target_city || '目标城市未设置' }}</span>
              </div>

              <div class="mt-6 flex flex-wrap justify-center gap-3">
                <button v-if="!editing" class="btn-primary px-4 py-2.5" @click="startEdit">编辑资料</button>
                <template v-else>
                  <button class="btn-primary px-4 py-2.5" @click="saveProfile">保存修改</button>
                  <button class="btn-secondary px-4 py-2.5" @click="cancelEdit">取消</button>
                </template>
              </div>

              <p v-if="savingMsg" class="mt-4 text-sm" :class="savingMsg.includes('成功') ? 'text-secondary-700' : 'text-rose-600'">{{ savingMsg }}</p>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">求职竞争力</p>
            <div class="mt-4">
              <div class="flex items-end justify-between gap-3">
                <div>
                  <p class="metric-label">综合指数</p>
                  <p class="mt-2 text-4xl font-bold text-surface-900">{{ stats.competitiveness }}</p>
                </div>
                <span :class="stats.competitivenessChange >= 0 ? 'text-secondary-700' : 'text-rose-600'" class="text-sm font-semibold">
                  {{ stats.competitivenessChange >= 0 ? '+' : '' }}{{ stats.competitivenessChange }}%
                </span>
              </div>
              <div class="mt-4 h-2 rounded-full bg-surface-200">
                <div class="h-2 rounded-full bg-primary-600" :style="{ width: `${Math.min(100, stats.competitiveness)}%` }"></div>
              </div>
            </div>

            <div class="section-divider mt-5 pt-5">
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">简历版本</p>
                  <p class="mt-1 text-sm text-surface-500">最近正在使用的简历版本。</p>
                </div>
                <span class="info-tag">{{ stats.resumeVersion }}</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">AI 面试</p>
                  <p class="mt-1 text-sm text-surface-500">累计已完成的模拟面试轮次。</p>
                </div>
                <span class="info-tag">{{ stats.aiInterviews }} 次</span>
              </div>
              <div class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">技能排名</p>
                  <p class="mt-1 text-sm text-surface-500">当前平台相对位置。</p>
                </div>
                <span class="info-tag">{{ stats.rank }}</span>
              </div>
            </div>
          </section>
        </aside>

        <div class="space-y-6">
          <!-- Tab 切换 -->
          <div class="flex gap-2">
            <button
              class="rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
              :class="profileTab === 'info' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
              @click="profileTab = 'info'"
            >
              个人信息
            </button>
            <button
              class="rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
              :class="profileTab === 'dashboard' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
              @click="profileTab = 'dashboard'; loadDashboard()"
            >
              求职看板
            </button>
            <button
              class="rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
              :class="profileTab === 'security' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
              @click="profileTab = 'security'"
            >
              账号安全
            </button>
            <button
              class="rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
              :class="profileTab === 'feedback' ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
              @click="profileTab = 'feedback'"
            >
              我的反馈
            </button>
          </div>

          <!-- 个人信息 Tab -->
          <template v-if="profileTab === 'info'">
          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-4 border-b border-surface-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="metric-label">资料信息</p>
                <h2 class="mt-2 text-2xl font-bold text-surface-900">个人档案</h2>
              </div>
            </div>

            <div v-if="editing" class="grid gap-4 pt-6 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">姓名</label>
                <input v-model="form.name" class="input-field" placeholder="请输入姓名">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学校</label>
                <input v-model="form.school" class="input-field" placeholder="请输入学校">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学校层次</label>
                <select v-model="form.school_tier" class="select-field">
                  <option value="">请选择</option>
                  <option value="985">985</option>
                  <option value="211">211</option>
                  <option value="双一流">双一流</option>
                  <option value="QS前100">QS 前 100</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学历</label>
                <select v-model="form.degree" class="select-field">
                  <option value="">请选择</option>
                  <option value="本科">本科</option>
                  <option value="硕士">硕士</option>
                  <option value="博士">博士</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">专业</label>
                <input v-model="form.major" class="input-field" placeholder="请输入专业">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">毕业年份</label>
                <input v-model="form.graduation_year" class="input-field" placeholder="如 2027">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标岗位</label>
                <input v-model="form.target_position" class="input-field" placeholder="请输入目标岗位">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标城市</label>
                <input v-model="form.target_city" class="input-field" placeholder="请输入目标城市">
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标公司层次</label>
                <select v-model="form.target_company_tier" class="select-field">
                  <option value="">请选择</option>
                  <option value="大厂">大厂</option>
                  <option value="中厂">中厂</option>
                  <option value="创业公司">创业公司</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">实习次数</label>
                <input v-model.number="form.internship_count" type="number" min="0" class="input-field" placeholder="请输入实习次数">
              </div>
            </div>

            <div v-else class="grid gap-5 pt-6 md:grid-cols-2">
              <div v-for="field in profileFields" :key="field.label" class="rounded-[22px] bg-surface-50 px-5 py-4">
                <p class="metric-label">{{ field.label }}</p>
                <p class="mt-3 text-base font-semibold text-surface-900">{{ field.value }}</p>
              </div>
            </div>
          </section>

          <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
            <div>
              <p class="metric-label">能力分析</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">{{ currentTrack.label }}</h2>
            </div>

            <div class="mt-6 grid gap-8 lg:grid-cols-2">
              <div>
                <p class="text-sm font-semibold text-surface-900">能力雷达</p>
                <div ref="radarChartRef" class="mt-4 h-72 w-full"></div>
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">成长趋势</p>
                <div ref="growthChartRef" class="mt-4 h-72 w-full"></div>
              </div>
            </div>
          </section>

          <section class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div class="surface-panel px-6 py-6">
              <p class="metric-label">最近活动</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">最近在平台上的动作</h2>
              <div class="mt-6">
                <div v-for="activity in activities" :key="activity.id" class="list-row">
                  <div class="flex gap-4">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="activity.iconBg">
                      <iconify-icon :icon="activity.icon" :class="['text-xl', activity.iconColor]"></iconify-icon>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ activity.title }}</p>
                      <p class="mt-1 text-sm leading-6 text-surface-500">{{ activity.description }}</p>
                    </div>
                  </div>
                  <span class="text-xs text-surface-400">{{ activity.time }}</span>
                </div>
              </div>
            </div>

            <div class="surface-panel px-6 py-6">
              <p class="metric-label">推荐课程</p>
              <h2 class="mt-2 text-2xl font-bold text-surface-900">围绕短板的下一步建议</h2>
              <div class="mt-6">
                <div v-for="course in courses" :key="course.title" class="list-row">
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ course.title }}</p>
                    <p class="mt-1 text-sm leading-6 text-surface-500">{{ course.desc }}</p>
                  </div>
                  <button class="btn-tonal shrink-0" @click="$router.push('/roadmap')">开始学习</button>
                </div>
              </div>
            </div>
          </section>
          </template>

          <!-- 求职看板 Tab -->
          <template v-if="profileTab === 'dashboard'">
            <!-- 诊断结果分类筛选 -->
            <section class="surface-panel px-6 py-5">
              <p class="text-sm font-semibold text-surface-900 mb-3">诊断结果分类筛选</p>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="track in tracks"
                  :key="track.label"
                  class="rounded-full px-4 py-2 text-sm font-medium transition-colors"
                  :class="selectedTrack === track.key ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                  @click="selectedTrack = track.key"
                >
                  {{ track.label }}
                </button>
              </div>
            </section>

            <section class="metric-strip mt-6">
              <div v-for="metric in dashboardMetrics" :key="metric.label" class="metric-item">
                <p class="metric-label">{{ metric.label }}</p>
                <p class="metric-value">{{ metric.value }}</p>
                <p class="mt-2 text-sm text-surface-500">{{ metric.desc }}</p>
              </div>
            </section>

            <section class="mt-10 rounded-[32px] bg-white px-6 py-8 md:px-8" style="border: 1px solid rgba(221, 227, 236, 0.6); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.02), 0 8px 24px rgba(15, 23, 42, 0.04);">
              <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div>
                  <h2 class="text-2xl font-bold text-surface-900" style="letter-spacing: -0.02em;">接下来最值得做的三件事</h2>
                  <div class="mt-6">
                    <div v-for="item in dashboardActions" :key="item.title" class="list-row">
                      <div class="flex gap-4">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-primary-700" style="background: linear-gradient(135deg, rgba(49, 95, 214, 0.1), rgba(49, 95, 214, 0.04));">{{ item.index }}</span>
                        <div>
                          <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                          <p class="mt-1 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                        </div>
                      </div>
                      <span class="info-tag">{{ item.tag }}</span>
                    </div>
                  </div>
                </div>

                <aside class="surface-subtle px-5 py-5">
                  <p class="text-sm font-semibold text-surface-900">看板说明</p>
                  <p class="mt-4 text-sm leading-7 text-surface-600 text-pretty">
                    诊断匹配度、面试评分变化和路径完成度会随你的使用自动更新。结构上不再默认所有内容都变成卡片，而是保留主次清晰的阅读区域。
                  </p>
                </aside>
              </div>
            </section>

            <!-- 诊断历史 -->
            <section v-if="diagnosisHistory.length" class="mt-10 rounded-[32px] bg-white px-6 py-8 md:px-8" style="border: 1px solid rgba(221, 227, 236, 0.6);">
              <h2 class="text-xl font-bold text-surface-900">诊断历史</h2>
              <p class="mt-1 text-sm leading-6 text-surface-500">最近几次能力诊断的得分和关键结论。</p>
              <div class="mt-5">
                <div v-for="r in diagnosisHistory" :key="r.id" class="list-row">
                  <div>
                    <div class="flex flex-wrap items-center gap-2">
                      <p class="text-sm font-semibold text-surface-900">综合匹配度 {{ r.overall_score }}%</p>
                      <span :class="['rounded-full px-2.5 py-0.5 text-xs font-medium', r.overall_score >= 70 ? 'bg-secondary-50 text-secondary-700' : r.overall_score >= 50 ? 'bg-accent-50 text-accent-600' : 'bg-rose-50 text-rose-600']">
                        {{ r.overall_score >= 70 ? '良好' : r.overall_score >= 50 ? '一般' : '待提升' }}
                      </span>
                    </div>
                    <p class="mt-1 text-xs text-surface-500">
                      {{ r.created_at?.slice(0, 10) || '' }}
                      · {{ r.target_position || '' }}
                      · {{ r.gap_count_critical || 0 }} 项关键缺口
                      · 建议 {{ r.suggested_weeks || '—' }} 周冲刺
                    </p>
                  </div>
                  <router-link :to="`/diagnose/report/${r.id}`" class="btn-tonal shrink-0 text-xs">查看详情</router-link>
                </div>
              </div>
            </section>
          </template>

          <!-- 账号安全 Tab -->
          <template v-if="profileTab === 'security'">
            <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
              <h2 class="text-xl font-bold text-surface-900">账号安全</h2>
              <p class="mt-1 text-sm leading-6 text-surface-500">管理你的登录方式：邮箱和手机号。</p>

              <div class="section-divider mt-6 pt-6 space-y-5">
                <!-- 邮箱 -->
                <div class="list-row">
                  <div class="flex items-center gap-4">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
                      <iconify-icon icon="mdi:email-outline" class="text-xl"></iconify-icon>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">绑定邮箱</p>
                      <p class="mt-1 text-sm text-surface-500">{{ user.email || '未绑定' }}</p>
                    </div>
                  </div>
                  <button
                    class="btn-tonal shrink-0 text-sm"
                    @click="startBindEmail"
                  >
                    {{ user.email ? '换绑' : '绑定' }}
                  </button>
                </div>

                <!-- 手机号 -->
                <div class="list-row">
                  <div class="flex items-center gap-4">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary-50 text-secondary-700">
                      <iconify-icon icon="mdi:cellphone" class="text-xl"></iconify-icon>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">绑定手机号</p>
                      <p class="mt-1 text-sm text-surface-500">{{ user.phone || '未绑定' }}</p>
                    </div>
                  </div>
                  <button
                    class="btn-tonal shrink-0 text-sm"
                    :disabled="!user.email"
                    :title="!user.email ? '请先绑定邮箱' : ''"
                    @click="startBindPhone"
                  >
                    {{ user.phone ? '换绑' : '绑定' }}
                  </button>
                </div>
              </div>

              <!-- 绑定邮箱表单 -->
              <div v-if="showBindEmail" class="section-divider mt-6 pt-6">
                <p class="text-sm font-semibold text-surface-900 mb-4">{{ user.email ? '换绑邮箱' : '绑定邮箱' }}</p>
                <div class="space-y-4">
                  <div>
                    <label class="mb-2 block text-sm font-medium text-surface-700">新邮箱地址</label>
                    <input v-model="bindEmailForm.email" type="email" class="input-field" placeholder="请输入新邮箱">
                  </div>
                  <div>
                    <label class="mb-2 block text-sm font-medium text-surface-700">验证码</label>
                    <div class="flex gap-3">
                      <input v-model="bindEmailForm.code" type="text" class="input-field flex-1" placeholder="请输入验证码">
                      <button
                        type="button"
                        :disabled="bindEmailSending || bindEmailCountdown > 0 || !bindEmailForm.email"
                        class="btn-tonal shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                        @click="handleSendBindEmailCode"
                      >
                        {{ bindEmailCountdown > 0 ? `${bindEmailCountdown}s` : '发送验证码' }}
                      </button>
                    </div>
                  </div>
                  <div class="flex gap-3">
                    <button class="btn-primary" :disabled="bindEmailSubmitting" @click="handleBindEmail">
                      {{ bindEmailSubmitting ? '提交中...' : '确认' }}
                    </button>
                    <button class="btn-secondary" @click="showBindEmail = false">取消</button>
                  </div>
                  <p v-if="bindEmailMsg" class="text-sm" :class="bindEmailMsg.includes('成功') ? 'text-secondary-700' : 'text-rose-600'">{{ bindEmailMsg }}</p>
                </div>
              </div>

              <!-- 绑定/换绑手机号表单 -->
              <div v-if="showBindPhone" class="section-divider mt-6 pt-6">
                <p class="text-sm font-semibold text-surface-900 mb-4">{{ user.phone ? '换绑手机号' : '绑定手机号' }}</p>
                <div class="space-y-4">
                  <div>
                    <label class="mb-2 block text-sm font-medium text-surface-700">手机号</label>
                    <input v-model="bindPhoneForm.phone" type="tel" class="input-field" placeholder="请输入手机号">
                  </div>
                  <div>
                    <label class="mb-2 block text-sm font-medium text-surface-700">邮箱验证码</label>
                    <div class="flex gap-3">
                      <input v-model="bindPhoneForm.code" type="text" class="input-field flex-1" placeholder="请输入验证码">
                      <button
                        type="button"
                        :disabled="bindPhoneSending || bindPhoneCountdown > 0"
                        class="btn-tonal shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                        @click="handleSendBindPhoneCode"
                      >
                        {{ bindPhoneCountdown > 0 ? `${bindPhoneCountdown}s` : '发送验证码' }}
                      </button>
                    </div>
                    <p class="mt-1 text-xs text-surface-400">验证码将发送至当前绑定邮箱 {{ user.email }}</p>
                  </div>
                  <div class="flex gap-3">
                    <button class="btn-primary" :disabled="bindPhoneSubmitting" @click="handleBindPhone">
                      {{ bindPhoneSubmitting ? '提交中...' : '确认' }}
                    </button>
                    <button class="btn-secondary" @click="showBindPhone = false">取消</button>
                  </div>
                  <p v-if="bindPhoneMsg" class="text-sm" :class="bindPhoneMsg.includes('成功') ? 'text-secondary-700' : 'text-rose-600'">{{ bindPhoneMsg }}</p>
                </div>
              </div>
            </section>
          </template>

          <!-- 我的反馈 Tab -->
          <template v-if="profileTab === 'feedback'">
            <!-- 提交反馈 -->
            <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
              <h2 class="text-xl font-bold text-surface-900">提交反馈</h2>
              <p class="mt-1 text-sm leading-6 text-surface-500">告诉我们你的使用体验、Bug 报告或功能建议。</p>

              <div class="section-divider mt-6 pt-6 space-y-5">
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">反馈类型</label>
                  <div class="flex flex-wrap gap-2">
                    <button
                      v-for="ft in feedbackTypes"
                      :key="ft.key"
                      class="rounded-full px-4 py-2 text-sm font-medium transition-colors"
                      :class="fbForm.type === ft.key ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200'"
                      @click="fbForm.type = ft.key"
                    >
                      {{ ft.label }}
                    </button>
                  </div>
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">标题</label>
                  <input v-model="fbForm.title" class="input-field" placeholder="简要描述你的反馈">
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-surface-700">详细描述</label>
                  <textarea v-model="fbForm.content" class="textarea-field" placeholder="请详细描述你的问题或建议..." rows="5"></textarea>
                </div>
                <p v-if="fbValidationMsg" class="text-sm text-accent-600">{{ fbValidationMsg }}</p>
                <button class="btn-primary" :disabled="fbSubmitting || !fbForm.title.trim() || !fbForm.content.trim()" @click="submitFeedback">
                  <iconify-icon v-if="fbSubmitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
                  {{ fbSubmitting ? '提交中...' : '提交反馈' }}
                </button>
                <p v-if="fbMsg" class="text-sm" :class="fbMsg.includes('成功') ? 'text-secondary-700' : 'text-rose-600'">{{ fbMsg }}</p>
              </div>
            </section>

            <!-- 我的反馈列表 -->
            <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-6 md:px-8 md:py-8">
              <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 class="text-xl font-bold text-surface-900">我的反馈记录</h2>
                  <p class="mt-1 text-sm text-surface-500">你提交过的所有反馈及其处理状态。</p>
                </div>
                <div class="flex gap-3">
                  <select v-model="fbFilter.type" class="select-field max-w-[160px]">
                    <option value="">全部类型</option>
                    <option value="bug">Bug 报告</option>
                    <option value="feature">功能建议</option>
                    <option value="experience">使用体验</option>
                    <option value="other">其他</option>
                  </select>
                  <select v-model="fbFilter.status" class="select-field max-w-[160px]">
                    <option value="">全部状态</option>
                    <option value="pending">待处理</option>
                    <option value="reviewing">处理中</option>
                    <option value="resolved">已解决</option>
                    <option value="declined">已拒绝</option>
                  </select>
                </div>
              </div>

              <div class="section-divider mt-6 pt-6">
                <div v-if="fbLoading" class="py-10 text-center">
                  <iconify-icon icon="mdi:loading" class="animate-spin text-2xl text-primary-600"></iconify-icon>
                </div>
                <div v-else-if="!feedbacks.length" class="py-10 text-center">
                  <p class="text-sm text-surface-500">暂无反馈记录</p>
                </div>
                <div v-else>
                  <div v-for="fb in feedbacks" :key="fb.id" class="list-row cursor-pointer" @click="fb.showDetail = !fb.showDetail">
                    <div class="flex-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <p class="text-sm font-semibold text-surface-900">{{ fb.title }}</p>
                        <span class="info-tag">{{ fb.type }}</span>
                        <span :class="['rounded-full px-2.5 py-0.5 text-xs font-medium', statusClass(fb.status)]">{{ statusLabel(fb.status) }}</span>
                      </div>
                      <p class="mt-1 text-xs text-surface-500">{{ fb.created_at?.slice(0, 10) || '' }}</p>
                      <div v-if="fb.showDetail" class="mt-3 rounded-[20px] bg-surface-50 px-4 py-3">
                        <p class="text-sm leading-6 text-surface-600">{{ fb.content }}</p>
                        <div v-if="fb.admin_reply" class="mt-3 rounded-[16px] bg-primary-50/60 px-4 py-3">
                          <p class="text-xs font-medium text-primary-700">管理员回复</p>
                          <p class="mt-1 text-sm leading-6 text-surface-600">{{ fb.admin_reply }}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 分页 -->
                  <div v-if="fbTotal > 20" class="mt-6 flex items-center justify-center gap-3">
                    <button class="btn-secondary px-3 py-2 text-sm" :disabled="fbPage <= 1" @click="fbPage--; loadFeedbacks()">上一页</button>
                    <span class="text-sm text-surface-500">{{ fbPage }} / {{ Math.ceil(fbTotal / 20) }}</span>
                    <button class="btn-secondary px-3 py-2 text-sm" :disabled="fbPage >= Math.ceil(fbTotal / 20)" @click="fbPage++; loadFeedbacks()">下一页</button>
                  </div>
                </div>
              </div>
            </section>
          </template>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { getProfile, updateProfile, uploadAvatar, sendBindCode, bindPhone, bindEmail, rebindPhone } from '@/api/auth'
import { createFeedback, listMyFeedbacks } from '@/api/feedback'
import { getTrainingStats, getPathProgress } from '@/api/dashboard'
import { listReports } from '@/api/diagnosis'
import { useAuthStore } from '@/stores/auth'

const BASE_URL = '/api'
const auth = useAuthStore()

const editing = ref(false)
const savingMsg = ref('')
const uploadingAvatar = ref(false)

const user = reactive({
  name: '',
  phone: '',
  email: '',
  school: '',
  school_tier: '',
  degree: '',
  major: '',
  graduation_year: '',
  target_position: '',
  target_city: '',
  target_company_tier: '',
  internship_count: 0,
  avatar_url: '',
})

const form = reactive({
  name: '',
  school: '',
  school_tier: '',
  degree: '',
  major: '',
  graduation_year: '',
  target_position: '',
  target_city: '',
  target_company_tier: '',
  internship_count: 0,
})

const displayName = computed(() => user.name || user.phone || user.email || '用户')

const avatarSrc = computed(() => {
  if (user.avatar_url) return BASE_URL + user.avatar_url
  const initial = encodeURIComponent(displayName.value[0] || '求')
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect fill="%23315FD6" width="96" height="96" rx="48"/><text x="48" y="62" text-anchor="middle" fill="white" font-size="36" font-family="sans-serif">${initial}</text></svg>`
})

const stats = reactive({
  competitiveness: 82.4,
  competitivenessChange: 2.1,
  resumeVersion: '4.2',
  interviews: 28,
  aiInterviews: 12,
  rank: 'TOP 15%',
})

const tracks = [
  {
    key: 'backend',
    label: '后端开发',
    radar: [85, 78, 92, 88, 70],
    growth: [62, 65, 71, 75, 79, 82],
  },
  {
    key: 'frontend',
    label: '前端开发',
    radar: [78, 72, 80, 68, 82],
    growth: [58, 61, 67, 70, 74, 77],
  },
  {
    key: 'algorithm',
    label: '算法工程',
    radar: [90, 84, 68, 76, 73],
    growth: [55, 58, 63, 69, 73, 76],
  },
  {
    key: 'test',
    label: '测试开发',
    radar: [72, 68, 75, 78, 82],
    growth: [62, 65, 68, 72, 76, 80],
  },
]

const selectedTrack = ref('backend')
const currentTrack = computed(() => tracks.find((item) => item.key === selectedTrack.value) || tracks[0])

const activities = [
  {
    id: 1,
    icon: 'mdi:file-certificate-outline',
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-700',
    title: '完成《分布式事务》专项测评',
    description: '得分 92/100，超过 95% 的同学，基础已经比较稳。',
    time: '昨天 14:20',
  },
  {
    id: 2,
    icon: 'mdi:robot-outline',
    iconBg: 'bg-secondary-50',
    iconColor: 'text-secondary-700',
    title: '完成一轮 AI 模拟面试',
    description: '当前主要短板集中在表达颗粒度和系统设计展开方式。',
    time: '2026-04-10',
  },
  {
    id: 3,
    icon: 'mdi:file-document-edit-outline',
    iconBg: 'bg-accent-50',
    iconColor: 'text-accent-600',
    title: '生成简历 V4.2',
    description: '最近一次修改已经同步到当前求职资料。',
    time: '2026-04-09',
  },
]

const courses = [
  { title: '分布式系统设计实战', desc: '适合继续补齐后端岗高频追问中的缓存、消息队列和一致性问题。' },
  { title: '高并发系统优化', desc: '用更接近真实系统的场景训练你的工程判断和问题定位能力。' },
]

const profileFields = computed(() => [
  { label: '学校', value: user.school || '未填写' },
  { label: '学校层次', value: user.school_tier || '未填写' },
  { label: '学历', value: user.degree || '未填写' },
  { label: '专业', value: user.major || '未填写' },
  { label: '毕业年份', value: user.graduation_year || '未填写' },
  { label: '目标岗位', value: user.target_position || '未填写' },
  { label: '目标城市', value: user.target_city || '未填写' },
  { label: '实习次数', value: `${user.internship_count || 0} 次` },
])

const loadProfile = async () => {
  try {
    const res = await getProfile()
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
      return
    }
  } catch {}

  if (auth.user) Object.assign(user, auth.user)
}

const startEdit = () => {
  form.name = user.name || ''
  form.school = user.school || ''
  form.school_tier = user.school_tier || ''
  form.degree = user.degree || ''
  form.major = user.major || ''
  form.graduation_year = user.graduation_year || ''
  form.target_position = user.target_position || ''
  form.target_city = user.target_city || ''
  form.target_company_tier = user.target_company_tier || ''
  form.internship_count = user.internship_count || 0
  editing.value = true
  savingMsg.value = ''
}

const cancelEdit = () => {
  editing.value = false
  savingMsg.value = ''
}

const saveProfile = async () => {
  savingMsg.value = ''
  try {
    const res = await updateProfile(form)
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
      editing.value = false
      savingMsg.value = '保存成功'
      setTimeout(() => { savingMsg.value = '' }, 2000)
      return
    }
    savingMsg.value = res.message || '保存失败'
  } catch (error) {
    savingMsg.value = error.response?.data?.message || '保存失败，请检查网络连接'
  }
}

const handleAvatarChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  if (file.size > 2 * 1024 * 1024) {
    savingMsg.value = '头像文件不能超过 2MB'
    return
  }

  uploadingAvatar.value = true
  savingMsg.value = ''
  try {
    const res = await uploadAvatar(file)
    if (res.code === 0 && res.data) {
      user.avatar_url = res.data.avatar_url
      auth.setUser({ ...user, avatar_url: res.data.avatar_url })
      savingMsg.value = '头像已更新'
      setTimeout(() => { savingMsg.value = '' }, 2000)
    } else {
      savingMsg.value = res.message || '上传失败'
    }
  } catch (error) {
    savingMsg.value = error.response?.data?.detail || '头像上传失败'
  } finally {
    uploadingAvatar.value = false
    event.target.value = ''
  }
}

const radarChartRef = ref(null)
const growthChartRef = ref(null)
let radarChart = null
let growthChart = null

// ── Tab 切换 ──
const profileTab = ref('info')

// ── 看板数据 ──
const dashboardMetrics = ref([
  { label: '诊断匹配度', value: '—', desc: '你的当前能力与目标岗位的综合重合度。' },
  { label: '最近面试评分', value: '—', desc: '最近一次 AI 面试的总体表现。' },
  { label: '路径完成度', value: '—', desc: '学习路径中已完成的内容比例。' },
])

const dashboardActions = ref([
  { index: 1, title: '完成一次能力诊断', desc: '先看清差距，再投入针对性练习。', tag: '高优先级' },
  { index: 2, title: '把项目经历重写成面试叙述', desc: '确保能说清背景、动作、结果和指标。', tag: '本周' },
  { index: 3, title: '继续两轮模拟面试', desc: '用练习验证补短板后的表达效果和追问应对。', tag: '建议' },
])

// ── 诊断历史 ──
const diagnosisHistory = ref([])

const loadDiagnosisHistory = async () => {
  try {
    const res = await listReports()
    if (res.code === 0 && res.data?.length) {
      diagnosisHistory.value = res.data.slice(0, 5)
    }
  } catch { diagnosisHistory.value = [] }
}

const loadDashboard = async () => {
  try {
    const [statsRes, progressRes] = await Promise.all([
      getTrainingStats(),
      getPathProgress(),
      loadDiagnosisHistory(),
    ])
    if (statsRes.code === 0 && statsRes.data) {
      const s = statsRes.data
      dashboardMetrics.value[0].value = s.completion_rate ? `${Math.round(s.completion_rate * 100)}%` : '—'
      dashboardMetrics.value[1].value = s.mock_interview_count ? `${s.mock_interview_count} 次` : '—'
    }
    if (progressRes.code === 0 && progressRes.data) {
      const p = progressRes.data
      dashboardMetrics.value[2].value = p.progress_pct ? `${p.progress_pct}%` : '—'
    }
  } catch {}
}

// ── 反馈模块 ──
const feedbackTypes = [
  { key: 'bug', label: 'Bug 报告' },
  { key: 'feature', label: '功能建议' },
  { key: 'experience', label: '使用体验' },
  { key: 'other', label: '其他' },
]

const fbForm = reactive({ type: 'bug', title: '', content: '' })
const fbSubmitting = ref(false)
const fbMsg = ref('')
const fbValidationMsg = ref('')
const feedbacks = ref([])
const fbLoading = ref(false)
const fbPage = ref(1)
const fbTotal = ref(0)
const fbFilter = reactive({ type: '', status: '' })

const submitFeedback = async () => {
  fbValidationMsg.value = ''
  if (!fbForm.title.trim()) {
    fbValidationMsg.value = '请填写反馈标题。'
    return
  }
  if (!fbForm.content.trim()) {
    fbValidationMsg.value = '请填写反馈内容。'
    return
  }
  fbSubmitting.value = true
  fbMsg.value = ''
  try {
    const res = await createFeedback({
      type: fbForm.type,
      title: fbForm.title,
      content: fbForm.content,
    })
    if (res.code === 0) {
      fbMsg.value = '反馈提交成功，感谢你的建议！'
      fbForm.title = ''
      fbForm.content = ''
      fbForm.type = 'bug'
      await loadFeedbacks()
    } else {
      fbMsg.value = res.message || '提交失败'
    }
  } catch (e) {
    fbMsg.value = '提交失败，请稍后重试'
  } finally {
    fbSubmitting.value = false
  }
}

const loadFeedbacks = async () => {
  fbLoading.value = true
  try {
    const params = { page: fbPage.value, size: 20 }
    if (fbFilter.type) params.type = fbFilter.type
    if (fbFilter.status) params.status = fbFilter.status
    const res = await listMyFeedbacks(params)
    if (res.code === 0 && res.data) {
      feedbacks.value = (res.data.items || []).map(f => ({ ...f, showDetail: false }))
      fbTotal.value = res.data.total || feedbacks.value.length
    }
  } catch {
    feedbacks.value = []
  } finally {
    fbLoading.value = false
  }
}

// ── 账号绑定 ──
const showBindEmail = ref(false)
const showBindPhone = ref(false)
const bindEmailSending = ref(false)
const bindPhoneSending = ref(false)
const bindEmailCountdown = ref(0)
const bindPhoneCountdown = ref(0)
const bindEmailSubmitting = ref(false)
const bindPhoneSubmitting = ref(false)
const bindEmailMsg = ref('')
const bindPhoneMsg = ref('')
const bindEmailForm = reactive({ email: '', code: '' })
const bindPhoneForm = reactive({ phone: '', code: '' })

let bindEmailTimer = null
let bindPhoneTimer = null

const startBindEmail = () => {
  bindEmailForm.email = ''
  bindEmailForm.code = ''
  bindEmailMsg.value = ''
  showBindEmail.value = true
  showBindPhone.value = false
}

const startBindPhone = () => {
  bindPhoneForm.phone = ''
  bindPhoneForm.code = ''
  bindPhoneMsg.value = ''
  showBindPhone.value = true
  showBindEmail.value = false
}

const handleSendBindEmailCode = async () => {
  if (!bindEmailForm.email) return
  bindEmailSending.value = true
  bindEmailMsg.value = ''
  try {
    await sendBindCode({ target: 'email', account: bindEmailForm.email })
    bindEmailCountdown.value = 60
    bindEmailTimer = setInterval(() => {
      bindEmailCountdown.value -= 1
      if (bindEmailCountdown.value <= 0) {
        clearInterval(bindEmailTimer)
        bindEmailTimer = null
      }
    }, 1000)
  } catch (error) {
    bindEmailMsg.value = error.response?.data?.message || '发送失败'
  } finally {
    bindEmailSending.value = false
  }
}

const handleBindEmail = async () => {
  if (!bindEmailForm.email || !bindEmailForm.code) return
  bindEmailSubmitting.value = true
  bindEmailMsg.value = ''
  try {
    const res = await bindEmail({ email: bindEmailForm.email, code: bindEmailForm.code })
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
      bindEmailMsg.value = '邮箱绑定成功'
      setTimeout(() => { showBindEmail.value = false }, 1500)
    } else {
      bindEmailMsg.value = res.message || '绑定失败'
    }
  } catch (error) {
    bindEmailMsg.value = error.response?.data?.message || '绑定失败'
  } finally {
    bindEmailSubmitting.value = false
  }
}

const handleSendBindPhoneCode = async () => {
  bindPhoneSending.value = true
  bindPhoneMsg.value = ''
  try {
    await sendBindCode({ target: 'phone' })
    bindPhoneCountdown.value = 60
    bindPhoneTimer = setInterval(() => {
      bindPhoneCountdown.value -= 1
      if (bindPhoneCountdown.value <= 0) {
        clearInterval(bindPhoneTimer)
        bindPhoneTimer = null
      }
    }, 1000)
  } catch (error) {
    bindPhoneMsg.value = error.response?.data?.message || '发送失败'
  } finally {
    bindPhoneSending.value = false
  }
}

const handleBindPhone = async () => {
  if (!bindPhoneForm.phone || !bindPhoneForm.code) return
  bindPhoneSubmitting.value = true
  bindPhoneMsg.value = ''
  try {
    const apiCall = user.phone ? rebindPhone : bindPhone
    const payload = user.phone
      ? { new_phone: bindPhoneForm.phone, code: bindPhoneForm.code }
      : { phone: bindPhoneForm.phone, code: bindPhoneForm.code }
    const res = await apiCall(payload)
    if (res.code === 0 && res.data) {
      Object.assign(user, res.data)
      auth.setUser(res.data)
      bindPhoneMsg.value = user.phone ? '手机号换绑成功' : '手机号绑定成功'
      setTimeout(() => { showBindPhone.value = false }, 1500)
    } else {
      bindPhoneMsg.value = res.message || '操作失败'
    }
  } catch (error) {
    bindPhoneMsg.value = error.response?.data?.message || '操作失败'
  } finally {
    bindPhoneSubmitting.value = false
  }
}

const statusClass = (s) => {
  switch (s) {
    case 'resolved': return 'bg-secondary-50 text-secondary-700'
    case 'reviewing': return 'bg-primary-50 text-primary-700'
    case 'pending': return 'bg-accent-50 text-accent-600'
    case 'declined': return 'bg-rose-50 text-rose-600'
    default: return 'bg-surface-100 text-surface-600'
  }
}
const statusLabel = (s) => {
  switch (s) {
    case 'pending': return '待处理'
    case 'reviewing': return '处理中'
    case 'resolved': return '已解决'
    case 'declined': return '已拒绝'
    case 'duplicate': return '重复反馈'
    default: return s
  }
}

let chartPalette = { primary: '#315FD6', border: '#DDE3EC', text: '#64748B' }

const initRadarChart = () => {
  if (!radarChartRef.value) return
  radarChart?.dispose()
  radarChart = echarts.init(radarChartRef.value)
  radarChart.setOption({
    radar: {
      indicator: [
        { name: '硬核广度', max: 100 },
        { name: '底层深度', max: 100 },
        { name: '工程实战', max: 100 },
        { name: '算法能力', max: 100 },
        { name: '逻辑表达', max: 100 },
      ],
      shape: 'circle',
      splitNumber: 4,
      axisName: { color: chartPalette.text, fontSize: 11 },
      splitLine: { lineStyle: { color: chartPalette.border } },
      axisLine: { lineStyle: { color: chartPalette.border } },
      splitArea: { show: false },
    },
    series: [{
      type: 'radar',
      data: [{
        value: currentTrack.value.radar,
        itemStyle: { color: chartPalette.primary },
        lineStyle: { color: chartPalette.primary, width: 2.2 },
        areaStyle: { color: 'rgba(49, 95, 214, 0.12)' },
      }],
    }],
  })
}

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  growthChart?.dispose()
  growthChart = echarts.init(growthChartRef.value)
  growthChart.setOption({
    grid: { top: 20, right: 16, bottom: 32, left: 42 },
    xAxis: {
      type: 'category',
      data: ['03/12', '03/18', '03/24', '03/30', '04/05', '04/12'],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: chartPalette.text, fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: chartPalette.border, type: 'dashed' } },
      axisLabel: { color: chartPalette.text, fontSize: 11 },
    },
    series: [{
      type: 'line',
      smooth: true,
      symbolSize: 8,
      data: currentTrack.value.growth,
      itemStyle: { color: chartPalette.primary },
      lineStyle: { color: chartPalette.primary, width: 2.5 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(49, 95, 214, 0.14)' },
          { offset: 1, color: 'rgba(49, 95, 214, 0)' },
        ]),
      },
    }],
  })
}

const resizeCharts = () => {
  radarChart?.resize()
  growthChart?.resize()
}

watch(selectedTrack, () => {
  initRadarChart()
  initGrowthChart()
})

watch(() => [fbForm.title, fbForm.content], () => {
  fbValidationMsg.value = ''
  fbMsg.value = ''
})

watch(() => [fbFilter.type, fbFilter.status], () => {
  fbPage.value = 1
  if (profileTab.value === 'feedback') loadFeedbacks()
})

watch(profileTab, (tab) => {
  if (tab === 'feedback') loadFeedbacks()
})

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') {
    requestAnimationFrame(() => resizeCharts())
  }
}

onMounted(async () => {
  await loadProfile()
  initRadarChart()
  initGrowthChart()
  window.addEventListener('resize', resizeCharts)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  radarChart?.dispose()
  growthChart?.dispose()
  if (bindEmailTimer) clearInterval(bindEmailTimer)
  if (bindPhoneTimer) clearInterval(bindPhoneTimer)
})
</script>
