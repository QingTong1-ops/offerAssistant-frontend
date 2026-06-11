<template>
  <div class="app-shell">
    <NavBar title="能力诊断" />

    <section style="border-bottom: 1px solid rgba(221, 227, 236, 0.5); background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(250,251,254,0.8));">
      <div class="page-shell py-9">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div class="animate-fade-up opacity-0">
            <h1 class="text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing: -0.02em;">能力诊断</h1>
            <p class="mt-2 text-sm leading-6 text-surface-500">完成 5 个步骤，生成你与目标岗位的差距分析报告。</p>
          </div>
          <div class="surface-subtle px-5 py-5 animate-scale-in opacity-0 stagger-2">
            <p class="metric-label">当前进度</p>
            <p class="mt-3 text-4xl font-bold text-surface-900" style="letter-spacing: -0.03em;">0{{ currentStep }}</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">{{ stepItems[currentStep - 1].desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section style="border-bottom: 1px solid rgba(221, 227, 236, 0.4); background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(8px);">
      <div class="page-shell py-5">
        <div class="flex gap-3 overflow-x-auto">
          <button
            v-for="item in stepItems"
            :key="item.step"
            class="min-w-[196px] rounded-[22px] px-4 py-4 text-left transition-all duration-300"
            :class="currentStep === item.step
              ? 'text-primary-700'
              : currentStep > item.step
                ? ''
                : ''"
            :style="currentStep === item.step
              ? 'background: linear-gradient(135deg, rgba(49, 95, 214, 0.08), rgba(49, 95, 214, 0.03)); border: 1px solid rgba(49, 95, 214, 0.15); box-shadow: 0 2px 8px rgba(49, 95, 214, 0.06);'
              : currentStep > item.step
                ? 'background: linear-gradient(135deg, rgba(23, 128, 107, 0.06), rgba(23, 128, 107, 0.02)); border: 1px solid rgba(23, 128, 107, 0.12);'
                : 'background: white; border: 1px solid rgba(221, 227, 236, 0.6);'"
            @click="goToStep(item.step)"
          >
            <p class="text-xs font-semibold uppercase tracking-[0.14em]" :class="currentStep >= item.step ? 'text-primary-700' : 'text-surface-500'">
              Step {{ item.step }}
            </p>
            <p class="mt-2 text-sm font-semibold text-surface-900">{{ item.title }}</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
          </button>
        </div>
      </div>
    </section>

    <main class="page-shell py-8 md:py-10">
      <div v-show="currentStep === 1" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div>
            <p class="metric-label">STEP 1</p>
            <h2 class="mt-3 text-2xl font-bold text-surface-900">校准你的背景和求职目标</h2>
            <p class="mt-3 text-sm leading-7 text-surface-600">
              这一部分用来建立基线。不是为了"填表"，而是为了后续对照岗位门槛时能得到更贴近真实情境的判断。
            </p>
          </div>

          <div class="section-divider mt-8 pt-8">
            <h3 class="text-base font-semibold text-surface-900">教育背景</h3>
            <div class="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学校层次</label>
                <select v-model="profile.schoolTier" class="select-field">
                  <option>985 高校</option>
                  <option>211 高校</option>
                  <option>双非院校</option>
                  <option>海外高校</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">学历层次</label>
                <select v-model="profile.degree" class="select-field">
                  <option>本科</option>
                  <option>硕士</option>
                  <option>博士</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">专业方向</label>
                <select v-model="profile.major" class="select-field">
                  <option>软件工程</option>
                  <option>计算机科学与技术</option>
                  <option>人工智能</option>
                  <option>数据科学</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">毕业时间</label>
                <select v-model="profile.graduation" class="select-field">
                  <option>2026 年 6 月</option>
                  <option>2026 年 12 月</option>
                  <option>2027 年 6 月</option>
                  <option>2027 年 12 月</option>
                </select>
              </div>
            </div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <h3 class="text-base font-semibold text-surface-900">求职意向</h3>
            <div class="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标岗位</label>
                <select v-model="profile.position" class="select-field">
                  <option>后端开发工程师</option>
                  <option>前端开发工程师</option>
                  <option>算法工程师</option>
                  <option>测试开发工程师</option>
                </select>
              </div>
              <div>
                <label class="mb-2 block text-sm font-medium text-surface-700">目标城市</label>
                <select v-model="profile.city" class="select-field">
                  <option>北京</option>
                  <option>上海</option>
                  <option>深圳</option>
                  <option>杭州</option>
                </select>
              </div>
            </div>

            <div class="mt-6">
              <label class="mb-3 block text-sm font-medium text-surface-700">目标公司梯度</label>
              <div class="grid gap-4 md:grid-cols-3">
                <button
                  v-for="tier in companyTiers"
                  :key="tier.name"
                  class="rounded-[22px] border px-4 py-4 text-left transition-colors"
                  :class="profile.companyTier === tier.name ? 'border-primary-200 bg-primary-50' : 'border-surface-200 bg-white hover:border-primary-100 hover:bg-primary-50/40'"
                  @click="profile.companyTier = tier.name"
                >
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 items-center justify-center rounded-2xl" :class="tier.iconBg">
                      <iconify-icon :icon="tier.icon" class="text-xl" :class="tier.iconColor"></iconify-icon>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ tier.name }}</p>
                      <p class="mt-1 text-xs text-surface-500">{{ tier.desc }}</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <h3 class="text-base font-semibold text-surface-900">当前基础自评</h3>
            <div class="mt-5 space-y-5">
              <div v-for="item in scoreItems" :key="item.key">
                <div class="mb-2 flex items-center justify-between">
                  <label class="text-sm font-medium text-surface-700">{{ item.label }}</label>
                  <span class="text-sm font-semibold text-primary-700">{{ scores[item.key] }}%</span>
                </div>
                <input v-model.number="scores[item.key]" class="w-full accent-primary-600" type="range" min="0" max="100">
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-end gap-3">
            <button class="btn-secondary" disabled>上一步</button>
            <button class="btn-primary" @click="currentStep = 2">下一步：岗位对照</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel overflow-hidden">
            <div class="border-b border-surface-200 bg-primary-50/60 px-5 py-4">
              <p class="text-sm font-semibold text-surface-900">实时画像</p>
              <p class="mt-1 text-sm text-surface-500">根据你的自评更新基础能力雷达。</p>
            </div>
            <div class="px-5 py-5">
              <div ref="radarChart1Ref" class="h-72 w-full"></div>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="metric-label">综合基线</p>
            <p class="metric-value">{{ currentScore }}%</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">
              当前最强项是 {{ strongestArea }}，最需要优先补齐的是 {{ weakestArea }}。
            </p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="tip in profileTips" :key="tip" class="list-row">
                <p class="text-sm leading-6 text-surface-600">{{ tip }}</p>
              </div>
            </div>
          </section>

          <!-- 历史诊断报告 -->
          <section v-if="recentReports.length" class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">历史诊断</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="r in recentReports" :key="r.id" class="list-row cursor-pointer hover:bg-surface-50 rounded-xl -mx-2 px-2 transition-colors" @click="viewReport(r)">
                <div>
                  <p class="text-sm font-semibold text-surface-900">综合匹配度 {{ r.overall_score }}%</p>
                  <p class="mt-1 text-xs text-surface-500">{{ r.created_at?.slice(0, 10) || '' }} · {{ r.target_position || '' }}</p>
                </div>
                <span class="text-xs font-semibold" :class="r.overall_score >= 70 ? 'text-secondary-700' : r.overall_score >= 50 ? 'text-accent-600' : 'text-rose-600'">
                  {{ r.overall_score >= 70 ? '良好' : r.overall_score >= 50 ? '一般' : '待提升' }}
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 2" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p class="metric-label">STEP 2</p>
              <h2 class="mt-3 text-2xl font-bold text-surface-900">和目标岗位门槛做一次有依据的对照</h2>
              <p class="mt-3 text-sm leading-7 text-surface-600">
                系统根据你在 Step 1 选择的岗位方向自动匹配了最相关的岗位要求。这里展示的是岗位能力结构，帮助你快速了解目标差距，具体多维评估在 Step 3 完成。
              </p>
            </div>
            <div class="min-w-[260px]">
              <label class="mb-2 block text-sm font-medium text-surface-700">目标岗位模板</label>
              <div class="flex items-center gap-2">
                <select v-model="selectedBenchmarkId" class="select-field" @change="initMatchChart">
                  <option v-if="loadingBenchmarks" value="">加载中...</option>
                  <option v-else-if="!jobRequirements.length" value="">暂无门槛数据</option>
                  <option v-for="jr in jobRequirements" :key="jr.id" :value="jr.id">
                    [{{ jr.company_tier }}] {{ jr.position_name }}{{ jr.company_name ? ' @' + jr.company_name : '' }}
                  </option>
                </select>
                <iconify-icon v-if="loadingBenchmarks" icon="mdi:loading" class="animate-spin text-primary-600 shrink-0"></iconify-icon>
              </div>
            </div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div class="surface-subtle px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">{{ activeBenchmark?.summary || '请选择岗位模板' }}</p>
              <p class="mt-2 text-sm leading-7 text-surface-600">{{ activeBenchmark?.detail || '从下拉框中选择一个目标岗位，系统将对比你的当前能力与岗位要求。' }}</p>
            </div>

            <div v-if="activeBenchmark" class="mt-6">
              <div v-for="item in activeBenchmark.requirements" :key="item._key || item.title" class="list-row">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                    <span class="info-tag">{{ item.level }}</span>
                  </div>
                  <p class="mt-2 text-sm leading-6 text-surface-500">{{ item.desc }}</p>
                </div>
                <span
                  class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                  :class="getReqStatus(item).class"
                >
                  {{ getReqStatus(item).label }}
                </span>
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-between gap-3">
            <button class="btn-secondary" @click="currentStep = 1">上一步</button>
            <button class="btn-primary" @click="currentStep = 3">下一步：多维评估</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">岗位匹配雷达</p>
            <p class="mt-1 text-sm text-surface-500">把你的当前能力和岗位期望放在同一坐标系下看。</p>
            <div ref="matchChartRef" class="mt-4 h-72 w-full"></div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="metric-label">当前匹配度</p>
            <p class="metric-value">{{ matchScore }}%</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">{{ matchSummary }}</p>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 3" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div>
            <p class="metric-label">STEP 3</p>
            <h2 class="mt-3 text-2xl font-bold text-surface-900">按维度补充你的准备情况</h2>
            <p class="mt-3 text-sm leading-7 text-surface-600">
              上一步是系统给出的岗位要求，这一步是你对自己能力的细化评估。两者不同：岗位门槛是"目标"，这里是你当前的"起点"。填写越真实，差距分析越准确。
            </p>
            <p class="mt-2 text-xs text-surface-400">如果不想逐项评估，可以跳过此步骤，系统将基于 Step 1 的自评数据直接生成报告。</p>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div v-for="section in assessmentSections" :key="section.key" class="list-row">
              <div class="w-full">
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-base font-semibold text-surface-900">{{ section.title }}</p>
                    <p class="mt-1 text-sm text-surface-500">{{ section.desc }}</p>
                  </div>
                  <span class="text-sm font-semibold text-primary-700">{{ section.average.toFixed(1) }}/10</span>
                </div>
                <div class="mt-5 grid gap-4">
                  <div v-for="(label, index) in section.items" :key="label">
                    <div class="mb-2 flex items-center justify-between">
                      <label class="text-sm text-surface-700">{{ label }}</label>
                      <span class="text-xs font-semibold text-surface-500">{{ dimScores[section.key][index] }}/10</span>
                    </div>
                    <input v-model.number="dimScores[section.key][index]" class="w-full accent-primary-600" type="range" min="1" max="10">
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-between gap-3">
            <button class="btn-secondary" @click="currentStep = 2">上一步</button>
            <button class="btn-primary" @click="currentStep = 4">下一步：差距分析</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">评估摘要</p>
            <div class="metric-strip mt-4">
              <div class="metric-item">
                <p class="metric-label">最高维度</p>
                <p class="mt-3 text-xl font-bold text-surface-900">{{ strongestDimension.title }}</p>
              </div>
              <div class="metric-item">
                <p class="metric-label">待补齐</p>
                <p class="mt-3 text-xl font-bold text-surface-900">{{ weakestDimension.title }}</p>
              </div>
              <div class="metric-item">
                <p class="metric-label">整体均值</p>
                <p class="mt-3 text-xl font-bold text-surface-900">{{ dimensionAverage.toFixed(1) }}</p>
              </div>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">阅读建议</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="note in assessmentNotes" :key="note" class="list-row">
                <p class="text-sm leading-6 text-surface-600">{{ note }}</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 4" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
          <div>
            <p class="metric-label">STEP 4</p>
            <h2 class="mt-3 text-2xl font-bold text-surface-900">把差距排出优先级，而不是罗列一堆待学内容</h2>
            <p class="mt-3 text-sm leading-7 text-surface-600">
              真正有用的诊断结果应该告诉你"先补什么最值"，所以这里保留图表和优先级列表两部分，其他解释回到自然排版。
            </p>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div ref="gapChartRef" class="h-80 w-full"></div>
          </div>

          <div class="section-divider mt-8 pt-8">
            <div v-for="item in gapItems" :key="item.title" class="list-row">
              <div class="w-full">
                <div class="flex items-center justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <span class="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold" :class="item.badgeClass">{{ item.rank }}</span>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                      <p class="mt-1 text-sm text-surface-500">{{ item.tip }}</p>
                    </div>
                  </div>
                  <span class="text-sm font-semibold" :class="item.textClass">差距 {{ item.gap.toFixed(1) }}</span>
                </div>
                <div class="mt-4 h-2 rounded-full bg-surface-200">
                  <div class="h-2 rounded-full" :class="item.barClass" :style="{ width: `${Math.max(12, item.progress)}%` }"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-8 flex justify-between gap-3">
            <button class="btn-secondary" @click="currentStep = 3">上一步</button>
            <button class="btn-primary" @click="currentStep = 5">下一步：生成结果</button>
          </div>
        </section>

        <aside class="space-y-5 lg:sticky lg:top-28">
          <section class="surface-panel px-5 py-5">
            <p class="text-sm font-semibold text-surface-900">优先级建议</p>
            <div class="section-divider mt-4 pt-4">
              <div v-for="plan in studyPlan" :key="plan.title" class="list-row">
                <div>
                  <p class="text-sm font-semibold text-surface-900">{{ plan.title }}</p>
                  <p class="mt-1 text-sm text-surface-500">{{ plan.desc }}</p>
                </div>
                <span class="info-tag">{{ plan.weeks }}</span>
              </div>
            </div>
          </section>

          <section class="surface-subtle px-5 py-5">
            <p class="metric-label">目标周期</p>
            <p class="metric-value">{{ sprintWeeks }} 周</p>
            <p class="mt-2 text-sm leading-6 text-surface-500">
              按当前差距估算，需要一段聚焦式冲刺，而不是平均撒网式学习。
            </p>
          </section>
        </aside>
      </div>

      <div v-show="currentStep === 5">
        <section class="rounded-[32px] border border-surface-200 bg-white px-6 py-8 md:px-10 md:py-10">
          <div class="max-w-3xl">
            <p class="metric-label">STEP 5</p>
            <h2 class="mt-3 text-3xl font-bold text-surface-900">{{ reportData ? '诊断结果已经整理成一份可执行结论。' : '生成你的专属诊断报告' }}</h2>
            <p class="mt-4 text-base leading-8 text-surface-600">
              {{ reportData ? '以下数据来自 AI 对你的五维自评和岗位门槛的综合分析。' : '点击下方按钮，AI 将根据你的自评数据和目标岗位生成分析报告。' }}
            </p>
          </div>

          <div class="metric-strip mt-8">
            <div class="metric-item">
              <p class="metric-label">综合匹配度</p>
              <p class="metric-value">{{ reportData?.overall_score ?? '—' }}%</p>
              <p class="mt-2 text-sm text-surface-500">AI 评估你当前能力与目标岗位的综合重合度。</p>
            </div>
            <div class="metric-item">
              <p class="metric-label">关键缺口</p>
              <p class="metric-value">{{ reportData?.gap_count_critical ?? '—' }} 项</p>
              <p class="mt-2 text-sm text-surface-500">差距最大的维度，优先补齐收益最高。</p>
            </div>
            <div class="metric-item">
              <p class="metric-label">建议冲刺周期</p>
              <p class="metric-value">{{ reportData?.suggested_weeks ?? '—' }} 周</p>
              <p class="mt-2 text-sm text-surface-500">用短周期迭代更容易看到进步。</p>
            </div>
          </div>

          <!-- 雷达图：用户分 vs 目标分 -->
          <div v-if="reportData?.details?.length" class="section-divider mt-10 pt-10">
            <h3 class="text-xl font-semibold text-surface-900">维度对照</h3>
            <div ref="reportRadarRef" class="mt-5 h-72 w-full max-w-lg mx-auto"></div>
          </div>

          <div class="section-divider mt-10 pt-10">
            <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>
                <h3 class="text-xl font-semibold text-surface-900">优先行动列表</h3>
                <div v-if="reportData?.improvement_plan?.length" class="mt-5">
                  <div v-for="(plan, i) in reportData.improvement_plan" :key="plan.dimension + i" class="list-row">
                    <div class="flex gap-4">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold"
                            :class="plan.priority === 'high' ? 'bg-rose-50 text-rose-600' : plan.priority === 'medium' ? 'bg-accent-50 text-accent-600' : 'bg-surface-100 text-surface-600'">
                        {{ i + 1 }}
                      </span>
                      <div>
                        <p class="text-sm font-semibold text-surface-900">{{ dimLabel(plan.dimension) }} — {{ plan.suggestion }}</p>
                      </div>
                    </div>
                    <span :class="['info-tag', plan.priority === 'high' ? '!bg-rose-50 !text-rose-600' : plan.priority === 'medium' ? '!bg-accent-50 !text-accent-600' : '']">
                      {{ plan.priority === 'high' ? '高优先' : plan.priority === 'medium' ? '中优先' : '低优先' }}
                    </span>
                  </div>
                </div>
                <div v-else class="mt-5 py-8 text-center">
                  <p class="text-sm text-surface-500">{{ reportData ? '暂无行动建议，点击生成获取 AI 分析。' : '点击下方按钮生成诊断报告。' }}</p>
                </div>
              </div>

              <aside class="surface-subtle px-5 py-5">
                <p class="text-sm font-semibold text-surface-900">结论摘要</p>
                <p class="mt-4 text-sm leading-7 text-surface-600">{{ reportSummary }}</p>
              </aside>
            </div>
          </div>

          <div class="mt-10 flex flex-wrap gap-3">
            <button class="btn-secondary" @click="currentStep = 4">返回调整</button>
            <button class="btn-primary" :disabled="submitting" @click="handleSubmitDiagnosis">
              <iconify-icon v-if="submitting" icon="mdi:loading" class="animate-spin"></iconify-icon>
              {{ submitting ? '生成中...' : reportData ? '重新生成' : '生成诊断报告' }}
            </button>
          </div>
          <p v-if="submitMsg" class="mt-4 text-sm" :class="submitMsg.includes('成功') ? 'text-secondary-700' : 'text-rose-600'">{{ submitMsg }}</p>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { submitDiagnosis, listReports } from '@/api/diagnosis'
import { listJobRequirements } from '@/api/jobRequirement'

const palette = {
  primary: '#315FD6',
  secondary: '#17806B',
  accent: '#D88D14',
  border: '#DDE3EC',
  text: '#64748B',
}

const currentStep = ref(1)
const submitting = ref(false)
const submitMsg = ref('')
const reportData = ref(null)  // API 返回的诊断报告
const recentReports = ref([]) // 历史报告列表
const radarChart1Ref = ref(null)
const matchChartRef = ref(null)
const gapChartRef = ref(null)
const reportRadarRef = ref(null)

let radarChart = null
let matchChart = null
let gapChart = null

const profile = reactive({
  schoolTier: '985 高校',
  degree: '本科',
  major: '软件工程',
  graduation: '2026 年 6 月',
  position: '后端开发工程师',
  city: '北京',
  companyTier: '头部互联网',
})

const companyTiers = [
  { name: '头部互联网', desc: '更看重算法、项目和系统思维', icon: 'mdi:crown-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600' },
  { name: '高成长科技', desc: '要求工程能力和业务理解兼顾', icon: 'mdi:rocket-launch-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-600' },
  { name: '企业数字化', desc: '更适合稳扎稳打补基础后切入', icon: 'mdi:office-building-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-600' },
]

const scores = reactive({
  algo: 68,
  lang: 74,
  proj: 58,
  sys: 46,
})

const scoreItems = [
  { key: 'algo', label: '算法与数据结构' },
  { key: 'lang', label: '编程语言与框架' },
  { key: 'proj', label: '项目与实习经历' },
  { key: 'sys', label: '系统设计与工程能力' },
]

const dimScores = reactive({
  basic: [7, 6, 7, 6],
  coding: [8, 7, 7, 6],
  project: [5, 6, 5, 6],
  arch: [4, 3, 5, 4],
  soft: [8, 7, 8, 7],
})

// ── Step 2 门槛数据（从 API 加载）──
const jobRequirements = ref([])
const loadingBenchmarks = ref(false)
const selectedBenchmarkId = ref(null)

// 岗位方向映射
const mapPositionToDirection = (pos) => {
  if (pos?.includes('后端') || pos?.includes('Java') || pos?.includes('Go')) return '后端'
  if (pos?.includes('前端') || pos?.includes('JavaScript')) return '前端'
  if (pos?.includes('算法')) return '算法'
  if (pos?.includes('测试')) return '测试'
  return ''
}

// 解析技能 JSON
const parseSkills = (raw) => {
  if (!raw) return []
  try { const arr = JSON.parse(raw); return Array.isArray(arr) ? arr : [] } catch { return [] }
}

// 推导目标雷达值 [基础背景, 语言框架, 项目经历, 系统工程, 综合准备]
const deriveTargetRadar = (jr) => {
  const tier = jr.company_tier || '中厂'
  const skills = parseSkills(jr.skill_requirements)
  const base = tier === '大厂' ? 85 : tier === '中厂' ? 75 : 65

  const bg = Math.min(92, base + (jr.education_requirement?.includes('硕士') ? 5 : 0))
  const langKw = ['Java', 'Python', 'Go', 'C++', 'JavaScript', 'TypeScript', 'Rust']
  const langScore = Math.min(92, base - 5 + skills.filter(s => langKw.some(k => s.includes(k))).length * 6)
  const exp = jr.experience_requirement?.includes('实习') ? base : base - 5
  const sysKw = ['Redis', 'Kafka', 'MQ', 'Docker', 'K8s', '微服务', '分布式', 'MySQL', 'Spring']
  const sysScore = Math.min(92, base - 8 + skills.filter(s => sysKw.some(k => s.includes(k))).length * 5)
  const avg = Math.round((bg + langScore + exp + sysScore) / 4)
  return [bg, langScore, exp, sysScore, avg]
}

// 推导门槛要求列表
const deriveRequirements = (jr) => {
  const skills = parseSkills(jr.skill_requirements)
  const reqs = []
  if (jr.education_requirement) {
    reqs.push({ title: '学历背景', level: '硬性要求', desc: jr.education_requirement, _key: 'edu' })
  }
  if (jr.experience_requirement) {
    reqs.push({ title: '项目/实习', level: '高优先级', desc: jr.experience_requirement, _key: 'exp' })
  }
  skills.slice(0, 5).forEach(s => {
    reqs.push({ title: s, level: '技能要求', desc: `需掌握 ${s} 相关技术栈`, _key: s })
  })
  if (jr.bonus_items) {
    const bonus = parseSkills(jr.bonus_items)
    bonus.slice(0, 2).forEach(b => {
      reqs.push({ title: b, level: '加分项', desc: `掌握 ${b} 可加分`, _key: `bonus_${b}` })
    })
  }
  return reqs
}

// 推导摘要
const deriveSummary = (jr) => {
  const tier = jr.company_tier || '中厂'
  return `${tier} ${jr.position_name}${jr.company_name ? ' @' + jr.company_name : ''} 校招门槛`
}

// 加载门槛列表
const loadBenchmarks = async () => {
  loadingBenchmarks.value = true
  try {
    const direction = mapPositionToDirection(profile.position)
    const res = await listJobRequirements(direction ? { direction } : {})
    if (res.code === 0 && res.data) {
      const list = Array.isArray(res.data) ? res.data : (res.data.items || [])
      jobRequirements.value = list.map(jr => ({
        ...jr,
        targetRadar: deriveTargetRadar(jr),
        requirements: deriveRequirements(jr),
        summary: deriveSummary(jr),
        detail: `${jr.company_tier || ''} ${jr.position_name}，要求 ${jr.education_requirement || '学历不限'}。${jr.experience_requirement ? '经验：' + jr.experience_requirement : ''}`,
      }))
      if (jobRequirements.value.length && !selectedBenchmarkId.value) {
        selectedBenchmarkId.value = jobRequirements.value[0].id
      }
    }
  } catch { jobRequirements.value = [] }
  finally { loadingBenchmarks.value = false }
}

// 当前选中的门槛
const activeBenchmark = computed(() => {
  const found = jobRequirements.value.find(j => j.id === selectedBenchmarkId.value)
  return found || jobRequirements.value[0] || null
})

const stepItems = [
  { step: 1, title: '背景校准', desc: '梳理教育背景、岗位目标和能力基线。' },
  { step: 2, title: '岗位对照', desc: '把当前能力放到目标岗位门槛上看。' },
  { step: 3, title: '多维评估', desc: '细化到基础、编码、项目、架构和表达。' },
  { step: 4, title: '差距分析', desc: '提炼最值得优先补齐的能力缺口。' },
  { step: 5, title: '结果生成', desc: '输出一份可执行的行动建议。' },
]

const currentRadar = computed(() => {
  // 用户自评雷达：[基础背景, 语言框架, 项目经历, 系统工程, 综合准备]
  const bg = profile.schoolTier.includes('985') ? 86 : profile.schoolTier.includes('211') ? 78 : 70
  const lang = scores.lang
  const proj = Math.min(100, scores.proj + 8)
  const sys = scores.sys
  const avg = Math.round((scores.algo + scores.lang + scores.proj + scores.sys) / 4)
  return [bg, lang, proj, sys, avg]
})

const currentScore = computed(() => Math.round((scores.algo + scores.lang + scores.proj + scores.sys) / 4))

const strongestArea = computed(() => {
  const map = {
    algo: '算法与数据结构',
    lang: '编程语言与框架',
    proj: '项目与实习经历',
    sys: '系统设计与工程能力',
  }
  return map[Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0]]
})

const weakestArea = computed(() => {
  const map = {
    algo: '算法与数据结构',
    lang: '编程语言与框架',
    proj: '项目与实习经历',
    sys: '系统设计与工程能力',
  }
  return map[Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0]]
})

const profileTips = computed(() => [
  `你的目标岗位是 ${profile.position}，诊断结果会优先围绕这个方向生成。`,
  `${profile.companyTier} 对系统性准备要求更高，建议不要只刷题。`,
  `当前基线 ${currentScore.value}% 说明你已经有起点，但还需要更集中地补短板。`,
])

const matchScore = computed(() => {
  if (!activeBenchmark.value?.targetRadar) return 0
  const current = currentRadar.value
  const target = activeBenchmark.value.targetRadar
  const values = current.map((value, index) => Math.max(0, 100 - Math.abs((target[index] || 70) - value)))
  return Math.round(values.reduce((sum, item) => sum + item, 0) / values.length)
})

const matchSummary = computed(() => {
  if (!activeBenchmark.value) return '请先选择一个岗位门槛进行对照。'
  if (matchScore.value >= 80) return '整体匹配度已经进入可冲刺区间，重点是把亮点表达和案例深度再打磨一层。'
  if (matchScore.value >= 65) return '你和目标岗位之间已经有可见重合，但关键差距仍集中在工程深度和项目说服力上。'
  return '当前更适合先聚焦补短板，再进入高强度投递，否则会在技术追问环节承压。'
})

const assessmentSections = computed(() => [
  {
    key: 'basic',
    title: '计算机基础',
    desc: '数据结构、操作系统、网络、数据库',
    items: ['数据结构', '操作系统', '计算机网络', '数据库基础'],
    average: average(dimScores.basic),
  },
  {
    key: 'coding',
    title: '编码与框架',
    desc: '语言熟练度、代码质量、框架理解、调试能力',
    items: ['语言熟练度', '代码质量', '框架理解', '问题定位'],
    average: average(dimScores.coding),
  },
  {
    key: 'project',
    title: '项目与实习',
    desc: '项目复杂度、业务理解、结果指标、复盘能力',
    items: ['项目复杂度', '业务理解', '结果指标', '复盘表达'],
    average: average(dimScores.project),
  },
  {
    key: 'arch',
    title: '系统与工程',
    desc: '架构意识、性能优化、稳定性、工程协作',
    items: ['架构意识', '性能优化', '稳定性设计', '工程协作'],
    average: average(dimScores.arch),
  },
  {
    key: 'soft',
    title: '表达与软技能',
    desc: '逻辑、沟通、追问应对、学习反馈',
    items: ['逻辑表达', '沟通协作', '追问应对', '学习反馈'],
    average: average(dimScores.soft),
  },
])

const strongestDimension = computed(() => [...assessmentSections.value].sort((a, b) => b.average - a.average)[0])
const weakestDimension = computed(() => [...assessmentSections.value].sort((a, b) => a.average - b.average)[0])
const dimensionAverage = computed(() => average(assessmentSections.value.map((item) => item.average)))

const assessmentNotes = computed(() => [
  `你目前最稳定的维度是 ${strongestDimension.value.title}，适合在面试中主动作为亮点展开。`,
  `${weakestDimension.value.title} 是拖低整体判断的关键项，建议与岗位门槛联动补齐。`,
  '如果接下来进入高频面试阶段，表达与项目复盘会直接影响面试官对技术深度的感受。',
])

// 根据岗位门槛推导目标值，优先使用 activeBenchmark 数据
const targetBySection = computed(() => {
  const radar = activeBenchmark.value?.targetRadar
  if (radar?.length === 5) {
    return {
      '计算机基础': Math.max(6, Number((radar[0] / 10).toFixed(1))),
      '编码与框架': Math.max(6, Number((radar[1] / 10).toFixed(1))),
      '项目与实习': Math.max(6, Number((radar[2] / 10).toFixed(1))),
      '系统与工程': Math.max(6, Number((radar[3] / 10).toFixed(1))),
      '表达与软技能': Math.max(6, Number((radar[4] / 10).toFixed(1))),
    }
  }
  // 降级默认值（基于中厂标准）
  return {
    '计算机基础': 7.5,
    '编码与框架': 7.5,
    '项目与实习': 7.0,
    '系统与工程': 7.0,
    '表达与软技能': 7.5,
  }
})

const gapItems = computed(() => {
  const targets = targetBySection.value

  return assessmentSections.value
    .map((section, index) => {
      const targetScore = targets[section.title] || 7.5
      const gap = Number((targetScore - section.average).toFixed(1))
      const severe = gap >= 2.4
      const moderate = gap >= 1.3
      return {
        rank: index + 1,
        title: section.title,
        gap,
        progress: Math.min(100, Math.round((section.average / targetScore) * 100)),
        tip: severe
          ? '建议单独安排专题冲刺和输出练习。'
          : moderate
            ? '需要用项目案例或题目训练做巩固。'
            : '已经接近岗位标准，重点保持稳定。'
        ,
        barClass: severe ? 'bg-rose-500' : moderate ? 'bg-accent-500' : 'bg-secondary-500',
        textClass: severe ? 'text-rose-600' : moderate ? 'text-accent-600' : 'text-secondary-600',
        badgeClass: severe ? 'bg-rose-50 text-rose-600' : moderate ? 'bg-accent-50 text-accent-600' : 'bg-secondary-50 text-secondary-600',
      }
    })
    .sort((a, b) => b.gap - a.gap)
    .map((item, index) => ({ ...item, rank: index + 1 }))
})

// Step 4 学习计划，从差距分析自动推导
const studyPlan = computed(() => {
  return gapItems.value.slice(0, 3).map((item) => ({
    title: `优先补强：${item.title}`,
    desc: item.tip,
    weeks: item.gap >= 2.4 ? '2-3 周' : item.gap >= 1.3 ? '1-2 周' : '1 周',
  }))
})

const sprintWeeks = computed(() => {
  const totalGap = gapItems.value.reduce((sum, item) => sum + item.gap, 0)
  return Math.max(2, Math.min(12, Math.round(totalGap * 2)))
})

// ── 报告相关 ──
const dimLabelMap = {
  computer_basic: '计算机基础', coding: '编码与框架', project: '项目与实习',
  architecture: '系统与工程', soft_skill: '表达与软技能',
}
const dimLabel = (key) => dimLabelMap[key] || key

const reportSummary = computed(() => {
  const r = reportData.value
  if (!r) return '点击下方"生成诊断报告"按钮，AI 将根据你的自评数据与目标岗位门槛进行综合分析。'
  const highItems = r.improvement_plan?.filter(p => p.priority === 'high').map(p => dimLabel(p.dimension)).join('、') || ''
  return `综合匹配度 ${r.overall_score}%，存在 ${r.gap_count_critical} 项关键缺口、${r.gap_count_moderate} 项一般缺口。建议在 ${r.suggested_weeks} 周内集中冲刺${highItems ? '，优先处理：' + highItems : ''}。`
})

// 加载历史报告列表
const loadRecentReports = async () => {
  try {
    const res = await listReports()
    if (res.code === 0 && res.data?.length) {
      recentReports.value = res.data.slice(0, 3) // 最近 3 份
    }
  } catch { recentReports.value = [] }
}

const router = useRouter()

// 查看某份历史报告 → 跳转到报告详情页
const viewReport = (r) => {
  router.push(`/diagnose/report/${r.id}`)
}

// 加载最新历史报告
const loadLatestReport = async () => {
  try {
    const res = await listReports()
    if (res.code === 0 && res.data?.length) {
      reportData.value = res.data[0]
      await nextTick()
      initReportRadar()
    }
  } catch {}
}

// Step 5 报告雷达图
const initReportRadar = () => {
  const details = reportData.value?.details
  if (!details?.length || !reportRadarRef.value) return
  const dimKeys = ['computer_basic', 'coding', 'project', 'architecture', 'soft_skill']
  const avgByDim = (dim) => {
    const items = details.filter(d => d.dimension === dim)
    return items.length ? items.reduce((s, i) => s + i.user_score, 0) / items.length : 0
  }
  const tgtByDim = (dim) => {
    const items = details.filter(d => d.dimension === dim)
    return items.length ? items.reduce((s, i) => s + i.target_score, 0) / items.length : 0
  }

  const chart = echarts.init(reportRadarRef.value)
  chart.setOption({
    radar: {
      indicator: dimKeys.map(k => ({ name: dimLabel(k), max: 10 })),
      shape: 'circle', splitNumber: 4,
      axisName: { color: palette.text, fontSize: 12 },
      splitLine: { lineStyle: { color: palette.border } },
      axisLine: { lineStyle: { color: palette.border } },
      splitArea: { show: false },
    },
    series: [
      {
        type: 'radar',
        data: [
          { value: dimKeys.map(avgByDim), name: '我的得分', itemStyle: { color: palette.primary }, lineStyle: { color: palette.primary, width: 2.4 }, areaStyle: { color: 'rgba(49, 95, 214, 0.12)' } },
          { value: dimKeys.map(tgtByDim), name: '目标分', itemStyle: { color: palette.secondary }, lineStyle: { color: palette.secondary, width: 2.2 }, areaStyle: { color: 'rgba(23, 128, 107, 0.06)' } },
        ],
      },
    ],
  })
  // 存到闭包以便 resize
  if (!reportRadarRef._chart) reportRadarRef._chart = chart
  else { reportRadarRef._chart?.dispose(); reportRadarRef._chart = chart }
}

const getReqStatus = (item) => {
  const avgScore = (scores.algo + scores.lang + scores.proj + scores.sys) / 4
  const tier = activeBenchmark.value?.company_tier || '中厂'
  const threshold = tier === '大厂' ? 75 : tier === '中厂' ? 65 : 55
  if (avgScore >= threshold + 8) return { label: '已具备', class: 'bg-secondary-50 text-secondary-700' }
  if (avgScore >= threshold - 5) return { label: '接近', class: 'bg-accent-50 text-accent-600' }
  return { label: '需补齐', class: 'bg-rose-50 text-rose-600' }
}

const goToStep = (step) => {
  if (step >= 1 && step <= 5) {
    currentStep.value = step
    if (step === 1) loadRecentReports()
    if (step === 2 && !jobRequirements.value.length) loadBenchmarks()
    if (step === 5 && !reportData.value) loadLatestReport()
  }
}

const createRadarOption = (series) => ({
  tooltip: { show: false },
  radar: {
    indicator: [
      { name: '基础背景', max: 100 },
      { name: '语言框架', max: 100 },
      { name: '项目经历', max: 100 },
      { name: '系统工程', max: 100 },
      { name: '综合准备', max: 100 },
    ],
    splitNumber: 4,
    axisName: { color: palette.text, fontSize: 12 },
    splitLine: { lineStyle: { color: palette.border } },
    splitArea: { show: false },
    axisLine: { lineStyle: { color: palette.border } },
  },
  series: [
    {
      type: 'radar',
      data: series,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2.4 },
    },
  ],
})

const createGapOption = () => {
  const targets = targetBySection.value
  const targetValues = assessmentSections.value.map((item) => Number((targets[item.title] || 7.5).toFixed(1)))
  return {
  tooltip: { show: false },
  radar: {
    indicator: assessmentSections.value.map((item) => ({ name: item.title, max: 10 })),
    splitNumber: 5,
    axisName: { color: palette.text, fontSize: 12 },
    splitLine: { lineStyle: { color: palette.border } },
    splitArea: { show: false },
    axisLine: { lineStyle: { color: palette.border } },
  },
  series: [
    {
      type: 'radar',
      data: [
        {
          value: assessmentSections.value.map((item) => Number(item.average.toFixed(1))),
          name: '当前能力',
          itemStyle: { color: palette.primary },
          lineStyle: { color: palette.primary, width: 2.4 },
          areaStyle: { color: 'rgba(49, 95, 214, 0.14)' },
        },
        {
          value: targetValues,
          name: '目标要求',
          itemStyle: { color: palette.secondary },
          lineStyle: { color: palette.secondary, width: 2.2 },
          areaStyle: { color: 'rgba(23, 128, 107, 0.06)' },
        },
      ],
    },
  ]
  }
}

const initRadarChart = () => {
  if (!radarChart1Ref.value) return
  radarChart?.dispose()
  radarChart = echarts.init(radarChart1Ref.value)
  radarChart.setOption(createRadarOption([
    {
      value: currentRadar.value,
      itemStyle: { color: palette.primary },
      lineStyle: { color: palette.primary },
      areaStyle: { color: 'rgba(49, 95, 214, 0.14)' },
    },
  ]))
}

const initMatchChart = () => {
  if (!matchChartRef.value) return
  matchChart?.dispose()
  matchChart = echarts.init(matchChartRef.value)
  matchChart.setOption(createRadarOption([
    {
      value: currentRadar.value,
      name: '当前能力',
      itemStyle: { color: palette.primary },
      lineStyle: { color: palette.primary },
      areaStyle: { color: 'rgba(49, 95, 214, 0.1)' },
    },
    {
      value: activeBenchmark.value.targetRadar,
      name: '岗位要求',
      itemStyle: { color: palette.accent },
      lineStyle: { color: palette.accent },
      areaStyle: { color: 'rgba(216, 141, 20, 0.08)' },
    },
  ]))
}

const initGapChart = () => {
  if (!gapChartRef.value) return
  gapChart?.dispose()
  gapChart = echarts.init(gapChartRef.value)
  gapChart.setOption(createGapOption())
}

const refreshVisibleCharts = async () => {
  await nextTick()
  if (currentStep.value === 1) initRadarChart()
  if (currentStep.value === 2) initMatchChart()
  if (currentStep.value === 4) initGapChart()
}

const handleSubmitDiagnosis = async () => {
  submitting.value = true
  submitMsg.value = ''
  try {
    // 构建维度数据
    const dimensions = []
    const sectionLabels = {
      basic: 'computer_basic', coding: 'coding', project: 'project',
      arch: 'architecture', soft: 'soft_skill',
    }
    for (const [sectionKey, subItems] of Object.entries({
      basic: ['数据结构', '操作系统', '计算机网络', '数据库基础'],
      coding: ['语言熟练度', '代码质量', '框架理解', '问题定位'],
      project: ['项目复杂度', '业务理解', '结果指标', '复盘表达'],
      arch: ['架构意识', '性能优化', '稳定性设计', '工程协作'],
      soft: ['逻辑表达', '沟通协作', '追问应对', '学习反馈'],
    })) {
      const scores = dimScores[sectionKey]
      subItems.forEach((sub, i) => {
        dimensions.push({
          dimension: sectionLabels[sectionKey],
          sub_dimension: sub,
          score: scores[i] || 5,
        })
      })
    }

    const res = await submitDiagnosis({
      target_position: profile.position,
      target_company_tier: profile.companyTier,
      dimensions,
    })

    if (res.code === 0) {
      reportData.value = res.data
      submitMsg.value = '诊断报告已生成成功！'
      await nextTick()
      initReportRadar()
    } else {
      submitMsg.value = res.message || '生成失败'
    }
  } catch (e) {
    submitMsg.value = '提交失败，请检查后端服务是否正常'
  } finally {
    submitting.value = false
  }
}

const resizeCharts = () => {
  radarChart?.resize()
  matchChart?.resize()
  gapChart?.resize()
  reportRadarRef._chart?.resize()
}

watch(currentStep, (step) => {
  if (step === 1) loadRecentReports()
  if (step === 2 && !jobRequirements.value.length) loadBenchmarks()
  if (step === 5 && !reportData.value) loadLatestReport()
  refreshVisibleCharts()
})

watch(
  () => [
    scores.algo,
    scores.lang,
    scores.proj,
    scores.sys,
    selectedBenchmarkId.value,
    ...dimScores.basic,
    ...dimScores.coding,
    ...dimScores.project,
    ...dimScores.arch,
    ...dimScores.soft,
  ],
  () => {
    if (currentStep.value === 1) initRadarChart()
    if (currentStep.value === 2) initMatchChart()
    if (currentStep.value === 4) initGapChart()
  },
)

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') {
    requestAnimationFrame(() => resizeCharts())
  }
}

onMounted(() => {
  loadRecentReports()
  refreshVisibleCharts()
  window.addEventListener('resize', resizeCharts)
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  radarChart?.dispose()
  matchChart?.dispose()
  gapChart?.dispose()
  reportRadarRef._chart?.dispose()
  window.removeEventListener('resize', resizeCharts)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

function average(values) {
  return values.reduce((sum, item) => sum + item, 0) / values.length
}
</script>
