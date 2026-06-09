<template>
  <div class="app-shell">
    <NavBar />

    <!-- ═══ Header ═══ -->
    <section style="border-bottom: 1px solid rgba(221,227,236,0.5); background: linear-gradient(180deg, rgba(255,255,255,0.95), rgba(250,251,254,0.85));">
      <div class="page-shell py-9">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
          <div>
            <span class="eyebrow mb-3">5 步诊断流程</span>
            <h1 class="mt-2 text-2xl font-bold text-surface-900 md:text-3xl" style="letter-spacing:-0.02em;">能力诊断</h1>
            <p class="mt-2 text-sm leading-6 text-surface-500">完成 5 个步骤，生成你与目标岗位的差距分析报告。</p>
          </div>
          <div class="surface-panel px-5 py-5">
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">当前进度</p>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-4xl font-bold text-surface-900" style="letter-spacing:-0.03em;">0{{ currentStep }}</span>
              <span class="text-sm text-surface-400">/ 05</span>
            </div>
            <p class="mt-2 text-sm text-surface-500">{{ stepItems[currentStep - 1]?.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══ Step Progress Bar ═══ -->
    <section style="border-bottom:1px solid rgba(221,227,236,0.4); background:rgba(255,255,255,0.7); backdrop-filter:blur(8px);">
      <div class="page-shell py-5">
        <div class="flex items-center gap-2 overflow-x-auto">
          <template v-for="(item, i) in stepItems" :key="item.step">
            <button
              class="group flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all duration-300"
              :class="currentStep === item.step
                ? 'bg-primary-50 border border-primary-200 shadow-sm'
                : currentStep > item.step
                  ? 'bg-secondary-50/60 border border-secondary-100'
                  : 'bg-white border border-surface-200 hover:border-surface-300'"
              @click="goToStep(item.step)"
            >
              <span
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all"
                :class="currentStep === item.step
                  ? 'bg-primary-600 text-white'
                  : currentStep > item.step
                    ? 'bg-secondary-500 text-white'
                    : 'bg-surface-200 text-surface-500 group-hover:bg-surface-300'"
              >
                <Icon v-if="currentStep > item.step" icon="mdi:check" class="text-sm" />
                <template v-else>{{ item.step }}</template>
              </span>
              <div class="hidden sm:block">
                <p class="text-xs font-semibold" :class="currentStep >= item.step ? 'text-primary-700' : 'text-surface-500'">Step {{ item.step }}</p>
                <p class="text-sm font-medium text-surface-900">{{ item.title }}</p>
              </div>
            </button>
            <div v-if="i < stepItems.length - 1" class="hidden h-px w-6 shrink-0 bg-surface-200 sm:block"></div>
          </template>
        </div>
      </div>
    </section>

    <!-- ═══ Main Content ═══ -->
    <main class="page-shell py-8 md:py-10">
      <!-- ═══ STEP 1: Background Calibration ═══ -->
      <Transition name="step" mode="out-in">
        <div v-show="currentStep === 1" key="step1" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50">
                <Icon icon="mdi:account-school-outline" class="text-xl text-primary-600" />
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">STEP 1 — 背景校准</p>
                <p class="text-xs text-surface-500">建立基线，为后续岗位对照做准备</p>
              </div>
            </div>

            <div class="section-divider pt-6">
              <h3 class="text-base font-semibold text-surface-900">教育背景</h3>
              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-surface-500">学校层次</label>
                  <select v-model="profile.schoolTier" class="select-field">
                    <option>985 高校</option><option>211 高校</option><option>双非院校</option><option>海外高校</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-surface-500">学历层次</label>
                  <select v-model="profile.degree" class="select-field">
                    <option>本科</option><option>硕士</option><option>博士</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-surface-500">专业方向</label>
                  <select v-model="profile.major" class="select-field">
                    <option>软件工程</option><option>计算机科学与技术</option><option>人工智能</option><option>数据科学</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-surface-500">毕业时间</label>
                  <select v-model="profile.graduation" class="select-field">
                    <option>2026 年 6 月</option><option>2026 年 12 月</option><option>2027 年 6 月</option><option>2027 年 12 月</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="section-divider mt-6 pt-6">
              <h3 class="text-base font-semibold text-surface-900">求职意向</h3>
              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-surface-500">目标岗位</label>
                  <select v-model="profile.position" class="select-field">
                    <option>后端开发工程师</option><option>前端开发工程师</option><option>算法工程师</option><option>测试开发工程师</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-xs font-semibold text-surface-500">目标城市</label>
                  <select v-model="profile.city" class="select-field">
                    <option>北京</option><option>上海</option><option>深圳</option><option>杭州</option>
                  </select>
                </div>
              </div>

              <div class="mt-5">
                <label class="mb-3 block text-xs font-semibold text-surface-500">目标公司梯度</label>
                <div class="grid gap-3 sm:grid-cols-3">
                  <button
                    v-for="tier in companyTiers"
                    :key="tier.name"
                    class="group flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-300"
                    :class="profile.companyTier === tier.name
                      ? tier.name === '大厂' ? 'border-accent-400 bg-accent-50 shadow-sm'
                        : tier.name === '中厂' ? 'border-primary-400 bg-primary-50 shadow-sm'
                        : 'border-secondary-400 bg-secondary-50 shadow-sm'
                      : 'border-surface-200 bg-white hover:border-surface-300 hover:bg-surface-50/60'"
                    @click="profile.companyTier = tier.name"
                  >
                    <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200" :class="profile.companyTier === tier.name
                      ? tier.name === '大厂' ? 'bg-accent-100'
                        : tier.name === '中厂' ? 'bg-primary-100'
                        : 'bg-secondary-100'
                      : 'bg-surface-100 group-hover:bg-surface-200'">
                      <Icon :icon="tier.icon" class="text-xl" :class="tier.iconColor" />
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ tier.label }}</p>
                      <p class="text-xs text-surface-500">{{ tier.desc }}</p>
                    </div>
                    <div v-if="profile.companyTier === tier.name" class="ml-auto flex h-6 w-6 items-center justify-center rounded-full" :class="tier.name === '大厂' ? 'bg-accent-500' : tier.name === '中厂' ? 'bg-primary-500' : 'bg-secondary-500'">
                      <Icon icon="mdi:check" class="text-xs text-white" />
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div class="section-divider mt-6 pt-6">
              <h3 class="text-base font-semibold text-surface-900">能力基线自评</h3>
              <p class="mt-1 text-xs text-surface-500">拖动滑块，诚实评估你当前的水平</p>
              <div class="mt-4 space-y-4">
                <div v-for="item in scoreItems" :key="item.key" class="rounded-2xl bg-surface-50 p-4">
                  <div class="mb-2 flex items-center justify-between">
                    <label class="text-sm font-medium text-surface-700">{{ item.label }}</label>
                    <span class="rounded-full bg-primary-50 px-3 py-1 text-sm font-bold text-primary-700">{{ scores[item.key] }}%</span>
                  </div>
                  <input v-model.number="scores[item.key]" type="range" min="0" max="100" class="diagnose-range" />
                  <div class="mt-1 flex justify-between text-[10px] text-surface-400">
                    <span>入门</span><span>熟练</span><span>精通</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-8 flex justify-between gap-3">
              <button class="btn-secondary" disabled><Icon icon="mdi:chevron-left" class="text-lg" />上一步</button>
              <button class="btn-primary" @click="currentStep = 2">下一步：岗位对照 <Icon icon="mdi:chevron-right" class="text-lg" /></button>
            </div>
          </section>

          <aside class="space-y-5 lg:sticky lg:top-28">
            <div class="surface-panel overflow-hidden">
              <div class="flex items-center gap-3 border-b border-surface-200 px-5 py-4" :style="`background:linear-gradient(135deg,${tierAccentColor}10,rgba(23,128,107,0.02));`">
                <Icon icon="mdi:chart-radar" class="text-xl" :class="tierIconColor" />
                <p class="text-sm font-semibold text-surface-900">能力雷达</p>
              </div>
              <div class="px-3 py-4"><div ref="radarChart1Ref" class="h-64 w-full"></div></div>
            </div>
            <div class="surface-subtle px-5 py-5">
              <div class="flex items-center gap-2 mb-1">
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">综合基线</p>
                <span class="rounded-full px-2 py-0.5 text-[10px] font-semibold" :class="tierBadgeClass">{{ tierLabel }}</span>
              </div>
              <p class="mt-3 text-3xl font-bold" :class="tierScoreColor">{{ currentScore }}%</p>
              <p class="mt-2 text-sm text-surface-500">最强：{{ strongestArea }} / 待补：{{ weakestArea }}</p>
              <div class="section-divider mt-4 pt-4 space-y-3">
                <p v-for="(tip, idx) in profileTips" :key="idx" class="text-sm leading-6 text-surface-600">{{ tip }}</p>
              </div>
            </div>
          </aside>
        </div>
      </Transition>

      <!-- ═══ STEP 2: Job Matching ═══ -->
      <Transition name="step" mode="out-in">
        <div v-show="currentStep === 2" key="step2" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
            <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary-50">
                  <Icon icon="mdi:target" class="text-xl text-secondary-600" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-surface-900">STEP 2 — 岗位对照</p>
                  <p class="text-xs text-surface-500">把能力放到目标岗位门槛上看差距</p>
                </div>
              </div>
              <div class="min-w-[220px]">
                <label class="mb-1.5 block text-xs font-semibold text-surface-500">目标岗位模板</label>
                <select v-model="selectedBenchmark" class="select-field">
                  <option v-for="role in jobRoles" :key="role.key" :value="role.key">{{ role.name }}</option>
                </select>
              </div>
            </div>

            <div class="section-divider mt-6 pt-6">
              <div class="rounded-2xl border border-surface-200 bg-surface-50/60 p-5">
                <p class="text-sm font-semibold text-surface-900">{{ activeBenchmark.summary }}</p>
                <p class="mt-2 text-sm leading-7 text-surface-600">{{ activeBenchmark.detail }}</p>
              </div>

              <div class="mt-6 space-y-3">
                <div v-for="item in activeBenchmark.requirements" :key="item.title" class="flex items-center justify-between gap-4 rounded-2xl border border-surface-200 bg-white p-4 transition-colors hover:border-surface-300">
                  <div class="flex items-center gap-3">
                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="item.status === '已具备' ? 'bg-secondary-50' : item.status === '接近' ? 'bg-amber-50' : 'bg-rose-50'">
                      <Icon :icon="item.status === '已具备' ? 'mdi:check-circle' : item.status === '接近' ? 'mdi:alert-circle' : 'mdi:close-circle'" class="text-lg" :class="item.status === '已具备' ? 'text-secondary-600' : item.status === '接近' ? 'text-amber-600' : 'text-rose-600'" />
                    </div>
                    <div>
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                        <span class="info-tag">{{ item.level }}</span>
                      </div>
                      <p class="mt-1 text-xs leading-5 text-surface-500">{{ item.desc }}</p>
                    </div>
                  </div>
                  <span class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold" :class="item.status === '已具备' ? 'bg-secondary-100 text-secondary-700' : item.status === '接近' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'">{{ item.status }}</span>
                </div>
              </div>
            </div>

            <div class="mt-8 flex justify-between gap-3">
              <button class="btn-secondary" @click="currentStep = 1"><Icon icon="mdi:chevron-left" class="text-lg" />上一步</button>
              <button class="btn-primary" @click="currentStep = 3">下一步：多维评估 <Icon icon="mdi:chevron-right" class="text-lg" /></button>
            </div>
          </section>

          <aside class="space-y-5 lg:sticky lg:top-28">
            <div class="surface-panel overflow-hidden">
              <div class="flex items-center gap-3 border-b border-surface-200 px-5 py-4" style="background:linear-gradient(135deg,rgba(216,141,20,0.06),rgba(49,95,214,0.02));">
                <Icon icon="mdi:chart-bell-curve" class="text-xl text-amber-500" />
                <p class="text-sm font-semibold text-surface-900">匹配雷达</p>
              </div>
              <div class="px-3 py-4"><div ref="matchChartRef" class="h-64 w-full"></div></div>
            </div>
            <div class="surface-subtle px-5 py-5">
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">匹配度</p>
              <p class="mt-2 text-3xl font-bold" :class="matchScore >= 80 ? 'text-secondary-600' : matchScore >= 65 ? 'text-amber-600' : 'text-rose-600'">{{ matchScore }}%</p>
              <p class="mt-2 text-sm leading-6 text-surface-500">{{ matchSummary }}</p>
            </div>
          </aside>
        </div>
      </Transition>

      <!-- ═══ STEP 3: Multi-Dimensional Assessment ═══ -->
      <Transition name="step" mode="out-in">
        <div v-show="currentStep === 3" key="step3" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50">
                <Icon icon="mdi:format-list-checks" class="text-xl text-amber-600" />
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">STEP 3 — 多维评估</p>
                <p class="text-xs text-surface-500">细化到基础、编码、项目、架构和表达</p>
              </div>
            </div>

            <div class="space-y-5">
              <div v-for="section in assessmentSections" :key="section.key" class="rounded-2xl border border-surface-200 bg-white p-5">
                <div class="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p class="text-sm font-semibold text-surface-900">{{ section.title }}</p>
                    <p class="text-xs text-surface-500">{{ section.desc }}</p>
                  </div>
                  <span class="rounded-full bg-primary-50 px-3 py-1 text-sm font-bold text-primary-700">{{ section.average.toFixed(1) }}</span>
                </div>
                <div class="space-y-3">
                  <div v-for="(label, index) in section.items" :key="label">
                    <div class="mb-1.5 flex items-center justify-between">
                      <label class="text-xs font-medium text-surface-600">{{ label }}</label>
                      <span class="text-xs font-bold text-surface-700">{{ dimScores[section.key][index] }}/10</span>
                    </div>
                    <input v-model.number="dimScores[section.key][index]" type="range" min="1" max="10" class="diagnose-range diagnose-range-sm" />
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-8 flex justify-between gap-3">
              <button class="btn-secondary" @click="currentStep = 2"><Icon icon="mdi:chevron-left" class="text-lg" />上一步</button>
              <button class="btn-primary" :disabled="submittingDiagnosis" @click="submitDiagnosisFn">
                <Icon v-if="submittingDiagnosis" icon="mdi:loading" class="animate-spin text-lg" />
                {{ submittingDiagnosis ? 'AI 分析中...' : '提交诊断并生成报告' }}
              </button>
            </div>
          </section>

          <aside class="space-y-5 lg:sticky lg:top-28">
            <div class="surface-panel px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">评估摘要</p>
              <div class="mt-4 grid grid-cols-3 gap-3">
                <div class="rounded-2xl bg-surface-50 p-3 text-center">
                  <p class="text-[10px] font-semibold uppercase text-surface-400">最高</p>
                  <p class="mt-1 text-lg font-bold text-surface-900">{{ strongestDimension.title.slice(0,2) }}</p>
                </div>
                <div class="rounded-2xl bg-rose-50 p-3 text-center">
                  <p class="text-[10px] font-semibold uppercase text-rose-500">待补</p>
                  <p class="mt-1 text-lg font-bold text-rose-600">{{ weakestDimension.title.slice(0,2) }}</p>
                </div>
                <div class="rounded-2xl bg-primary-50 p-3 text-center">
                  <p class="text-[10px] font-semibold uppercase text-primary-500">均值</p>
                  <p class="mt-1 text-lg font-bold text-primary-700">{{ dimensionAverage.toFixed(1) }}</p>
                </div>
              </div>
            </div>
            <div class="surface-subtle px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">阅读建议</p>
              <div class="mt-3 space-y-3">
                <p v-for="note in assessmentNotes" :key="note" class="text-sm leading-6 text-surface-600">{{ note }}</p>
              </div>
            </div>
          </aside>
        </div>
      </Transition>

      <!-- ═══ STEP 4: Gap Analysis ═══ -->
      <Transition name="step" mode="out-in">
        <div v-show="currentStep === 4" key="step4" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section class="tonal-section px-6 py-6 md:px-8 md:py-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50">
                <Icon icon="mdi:chart-bar" class="text-xl text-rose-500" />
              </div>
              <div>
                <p class="text-sm font-semibold text-surface-900">STEP 4 — 差距分析</p>
                <p class="text-xs text-surface-500">提炼最值得优先补齐的能力缺口</p>
              </div>
            </div>

            <div class="rounded-2xl border border-surface-200 bg-white p-4">
              <div ref="gapChartRef" class="h-72 w-full"></div>
            </div>

            <div class="mt-6 space-y-3">
              <div v-for="item in gapItems" :key="item.title" class="rounded-2xl border border-surface-200 bg-white p-4 transition-colors hover:border-surface-300">
                <div class="flex items-center justify-between gap-3 mb-3">
                  <div class="flex items-center gap-3">
                    <span class="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold" :class="item.badgeClass">{{ item.rank }}</span>
                    <div>
                      <p class="text-sm font-semibold text-surface-900">{{ item.title }}</p>
                      <p class="text-xs text-surface-500">{{ item.tip }}</p>
                    </div>
                  </div>
                  <span class="text-sm font-bold shrink-0" :class="item.textClass">差 {{ item.gap.toFixed(1) }}</span>
                </div>
                <div class="h-2.5 rounded-full bg-surface-100 overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-700 ease-out" :class="item.barClass" :style="{ width: `${Math.max(8, item.progress)}%` }"></div>
                </div>
              </div>
            </div>

            <div class="mt-8 flex justify-between gap-3">
              <button class="btn-secondary" @click="currentStep = 3"><Icon icon="mdi:chevron-left" class="text-lg" />上一步</button>
              <button class="btn-primary" @click="currentStep = 5">下一步：生成结果 <Icon icon="mdi:chevron-right" class="text-lg" /></button>
            </div>
          </section>

          <aside class="space-y-5 lg:sticky lg:top-28">
            <div class="surface-panel px-5 py-5">
              <p class="text-sm font-semibold text-surface-900">优先级建议</p>
              <div class="mt-4 space-y-3">
                <div v-for="plan in studyPlan" :key="plan.title" class="rounded-2xl border border-surface-200 p-4">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">{{ plan.index }}</span>
                    <p class="text-sm font-semibold text-surface-900">{{ plan.title }}</p>
                  </div>
                  <p class="text-xs leading-5 text-surface-500">{{ plan.desc }}</p>
                  <span class="info-tag mt-2 inline-block">{{ plan.weeks }}</span>
                </div>
              </div>
            </div>
            <div class="surface-subtle px-5 py-5">
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">目标周期</p>
              <p class="mt-2 text-3xl font-bold text-surface-900">{{ sprintWeeks }} 周</p>
              <p class="mt-2 text-sm leading-6 text-surface-500">按当前差距估算，需要一段聚焦式冲刺。</p>
            </div>
          </aside>
        </div>
      </Transition>

      <!-- ═══ STEP 5: Results ═══ -->
      <Transition name="step" mode="out-in">
        <div v-show="currentStep === 5" key="step5">
          <section class="overflow-hidden rounded-[32px] border border-surface-200 bg-white" style="box-shadow:0 4px 24px rgba(15,23,42,0.06);">
            <!-- Result header -->
            <div class="px-6 py-8 md:px-10 md:py-10" style="background:linear-gradient(135deg,rgba(49,95,214,0.04),rgba(23,128,107,0.02));">
              <div class="max-w-3xl">
                <span class="eyebrow mb-3">诊断结果</span>
                <h2 class="mt-2 text-3xl font-bold text-surface-900" style="letter-spacing:-0.025em;">
                  {{ diagnosisResult ? 'AI 诊断报告已生成' : '诊断结果已整理成可执行结论' }}
                </h2>
                <p class="mt-3 text-base leading-8 text-surface-600">
                  {{ diagnosisResult ? '以下结论由 AI 深度分析生成，包含差距评估与个性化改进建议。' : '这里保留少量真正有用的结果块：总体判断、关键缺口和接下来几周的动作建议。' }}
                </p>
              </div>

              <!-- Metric strip -->
              <div class="mt-8 grid gap-4 sm:grid-cols-3">
                <div class="rounded-2xl bg-white/80 border border-surface-200 p-5 backdrop-blur">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">综合匹配度</p>
                  <p class="mt-2 text-3xl font-bold" :class="(diagnosisResult ? diagnosisResult.overall_score : finalMatch) >= 80 ? 'text-secondary-600' : (diagnosisResult ? diagnosisResult.overall_score : finalMatch) >= 60 ? 'text-amber-600' : 'text-rose-600'">
                    {{ diagnosisResult ? diagnosisResult.overall_score : finalMatch }}%
                  </p>
                  <p class="mt-1 text-sm text-surface-500">与目标岗位的整体重合程度</p>
                </div>
                <div class="rounded-2xl bg-white/80 border border-surface-200 p-5 backdrop-blur">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">关键缺口</p>
                  <p class="mt-2 text-3xl font-bold text-rose-600">{{ diagnosisResult ? diagnosisResult.gap_count_critical : topGapCount }} 项</p>
                  <p class="mt-1 text-sm text-surface-500">优先补齐收益最高</p>
                </div>
                <div class="rounded-2xl bg-white/80 border border-surface-200 p-5 backdrop-blur">
                  <p class="text-xs font-semibold uppercase tracking-[0.14em] text-surface-400">建议冲刺周期</p>
                  <p class="mt-2 text-3xl font-bold text-primary-600">{{ diagnosisResult ? (diagnosisResult.suggested_weeks || '—') : sprintWeeks }} 周</p>
                  <p class="mt-1 text-sm text-surface-500">短周期迭代更易见进步</p>
                </div>
              </div>
            </div>

            <!-- Improvement plan -->
            <div class="px-6 py-8 md:px-10 md:py-10">
              <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div>
                  <h3 class="text-xl font-bold text-surface-900">{{ diagnosisResult ? 'AI 改进计划' : '优先行动列表' }}</h3>
                  <div class="mt-5 space-y-3">
                    <template v-if="diagnosisResult">
                      <div v-for="(item, idx) in diagnosisResult.improvement_plan" :key="idx" class="flex items-center justify-between gap-4 rounded-2xl border border-surface-200 p-4 hover:border-surface-300 transition-colors">
                        <div class="flex gap-3">
                          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold" :class="item.priority === 'high' ? 'bg-rose-100 text-rose-600' : item.priority === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-secondary-100 text-secondary-600'">{{ idx + 1 }}</span>
                          <div>
                            <p class="text-sm font-semibold text-surface-900">{{ item.dimension }}</p>
                            <p class="mt-1 text-xs leading-5 text-surface-500">{{ item.suggestion }}</p>
                          </div>
                        </div>
                        <span class="info-tag shrink-0" :class="item.priority === 'high' ? 'bg-rose-50 text-rose-600' : item.priority === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-secondary-50 text-secondary-600'">
                          {{ item.priority === 'high' ? '高优' : item.priority === 'medium' ? '中优' : '低优' }}
                        </span>
                      </div>
                    </template>
                    <template v-else>
                      <div v-for="plan in studyPlan" :key="plan.title" class="flex items-center justify-between gap-4 rounded-2xl border border-surface-200 p-4">
                        <div class="flex gap-3">
                          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">{{ plan.index }}</span>
                          <div>
                            <p class="text-sm font-semibold text-surface-900">{{ plan.title }}</p>
                            <p class="mt-1 text-xs leading-5 text-surface-500">{{ plan.desc }}</p>
                          </div>
                        </div>
                        <span class="info-tag shrink-0">{{ plan.weeks }}</span>
                      </div>
                    </template>
                  </div>

                  <template v-if="diagnosisResult">
                    <div class="mt-8 grid gap-6 sm:grid-cols-2">
                      <div>
                        <h3 class="text-base font-semibold text-surface-900 flex items-center gap-2">
                          <Icon icon="mdi:arrow-up-circle" class="text-secondary-500" />可改变短板
                        </h3>
                        <div class="mt-3 flex flex-wrap gap-2">
                          <span v-for="item in diagnosisResult.changable_items" :key="item" class="rounded-full bg-secondary-50 px-3 py-1.5 text-xs font-medium text-secondary-700 border border-secondary-200">{{ item }}</span>
                          <span v-if="!diagnosisResult.changable_items?.length" class="text-xs text-surface-400">—</span>
                        </div>
                      </div>
                      <div>
                        <h3 class="text-base font-semibold text-surface-900 flex items-center gap-2">
                          <Icon icon="mdi:information-outline" class="text-rose-500" />不可改变项
                        </h3>
                        <div class="mt-3 flex flex-wrap gap-2">
                          <span v-for="item in diagnosisResult.unchangable_items" :key="item" class="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 border border-rose-200">{{ item }}</span>
                          <span v-if="!diagnosisResult.unchangable_items?.length" class="text-xs text-surface-400">—</span>
                        </div>
                      </div>
                    </div>
                  </template>
                </div>

                <aside class="surface-subtle rounded-2xl p-5">
                  <p class="text-sm font-semibold text-surface-900">结论摘要</p>
                  <p class="mt-3 text-sm leading-7 text-surface-600">
                    你的基础能力已经能够支撑一部分校招岗位，但在 <strong>{{ weakestDimension.title }}</strong> 上有明显短板。
                    如果把未来 <strong>{{ diagnosisResult ? (diagnosisResult.suggested_weeks || '—') : sprintWeeks }} 周</strong> 聚焦在前三项行动上，拿到更稳定的面试表现是有机会的。
                  </p>
                  <div class="section-divider mt-4 pt-4">
                    <router-link to="/roadmap" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors">
                      查看学习路径 <Icon icon="mdi:arrow-right" class="text-base" />
                    </router-link>
                  </div>
                </aside>
              </div>

              <div class="section-divider mt-8 flex flex-wrap gap-3 pt-6">
                <button class="btn-secondary" @click="currentStep = 3"><Icon icon="mdi:chevron-left" class="text-lg" />返回调整</button>
                <button v-if="diagnosisResult" class="btn-secondary" :disabled="acknowledging" @click="handleCognitiveAcknowledge">
                  <Icon v-if="acknowledging" icon="mdi:loading" class="animate-spin text-lg" />
                  {{ acknowledging ? '确认中...' : '认知确认' }}
                </button>
                <button v-if="diagnosisResult" class="btn-primary" :disabled="generatingPath" @click="handleGeneratePath">
                  <Icon v-if="generatingPath" icon="mdi:loading" class="animate-spin text-lg" />
                  {{ generatingPath ? 'AI 生成中...' : '生成学习路径' }}
                </button>
                <button class="btn-secondary" @click="resetDiagnosis">重新诊断</button>
              </div>
            </div>
          </section>

          <!-- History reports -->
          <section v-if="diagnosisReports.length" class="mt-8">
            <div class="flex items-center gap-3 mb-5">
              <Icon icon="mdi:history" class="text-xl text-surface-500" />
              <h2 class="text-lg font-bold text-surface-900">历史诊断报告</h2>
              <span class="info-tag">{{ diagnosisReports.length }} 条</span>
            </div>
            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div
                v-for="report in diagnosisReports"
                :key="report.id"
                class="surface-panel cursor-pointer px-5 py-4 transition-all duration-300 hover:shadow-lift hover:-translate-y-0.5"
                @click="loadReportDetail(report.id); currentStep = 5"
              >
                <div class="flex items-center justify-between gap-2 mb-2">
                  <p class="text-sm font-semibold text-surface-900">{{ report.target_position }}</p>
                  <span class="text-lg font-bold" :class="report.overall_score >= 80 ? 'text-secondary-600' : report.overall_score >= 60 ? 'text-amber-600' : 'text-rose-600'">{{ report.overall_score }}</span>
                </div>
                <div class="flex flex-wrap items-center gap-2 text-xs text-surface-400">
                  <span class="info-tag">{{ report.target_company_tier }}</span>
                  <span>{{ report.gap_count_critical }} 个关键缺口</span>
                  <span>{{ report.created_at?.slice(0, 10) || '' }}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </Transition>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import NavBar from '@/components/NavBar.vue'
import { getJobRequirements } from '@/api/jobRequirements'
import { submitDiagnosis, getDiagnosisReports, getDiagnosisReportDetail, cognitiveAcknowledge } from '@/api/diagnosis'
import { generateLearningPath } from '@/api/learningPath'
import { useRouter } from 'vue-router'

const palette = { primary: '#315FD6', secondary: '#17806B', accent: '#D88D14', border: '#DDE3EC', text: '#64748B' }

const currentStep = ref(1)
const radarChart1Ref = ref(null)
const matchChartRef = ref(null)
const gapChartRef = ref(null)
const jobRequirements = ref([])
const diagnosisReports = ref([])
const router = useRouter()
const generatingPath = ref(false)
const acknowledging = ref(false)
const diagnosisResult = ref(null)
const submittingDiagnosis = ref(false)

let radarChart = null; let matchChart = null; let gapChart = null

const profile = reactive({ schoolTier: '985 高校', degree: '本科', major: '软件工程', graduation: '2026 年 6 月', position: '后端开发工程师', city: '北京', companyTier: '大厂' })

const companyTiers = [
  { name: '大厂', label: '头部互联网', desc: '算法、项目和系统思维', icon: 'mdi:crown-outline', iconBg: 'bg-accent-50', iconColor: 'text-accent-600' },
  { name: '中厂', label: '高成长科技', desc: '工程能力和业务理解', icon: 'mdi:rocket-launch-outline', iconBg: 'bg-primary-50', iconColor: 'text-primary-600' },
  { name: '小厂', label: '企业数字化', desc: '稳扎稳打补基础后切入', icon: 'mdi:office-building-outline', iconBg: 'bg-secondary-50', iconColor: 'text-secondary-600' },
]

// 根据当前公司梯度返回不同的视觉主题
const tierTheme = computed(() => {
  const themes = {
    '大厂': { accent: '#D88D14', iconColor: 'text-accent-500', badge: 'bg-accent-50 text-accent-700', label: '头部互联网', scoreColor: 'text-accent-600' },
    '中厂': { accent: '#315FD6', iconColor: 'text-primary-500', badge: 'bg-primary-50 text-primary-700', label: '高成长科技', scoreColor: 'text-primary-600' },
    '小厂': { accent: '#17806B', iconColor: 'text-secondary-500', badge: 'bg-secondary-50 text-secondary-700', label: '企业数字化', scoreColor: 'text-secondary-600' },
  }
  return themes[profile.companyTier] || themes['大厂']
})
const tierAccentColor = computed(() => tierTheme.value.accent)
const tierIconColor = computed(() => tierTheme.value.iconColor)
const tierBadgeClass = computed(() => tierTheme.value.badge)
const tierLabel = computed(() => tierTheme.value.label)
const tierScoreColor = computed(() => tierTheme.value.scoreColor)

const DIMENSION_KEY_MAP = { basic: 'computer_basic', coding: 'coding', project: 'project', arch: 'architecture', soft: 'soft_skill' }

const scores = reactive({ algo: 68, lang: 74, proj: 58, sys: 46 })
const scoreItems = [
  { key: 'algo', label: '算法与数据结构' },
  { key: 'lang', label: '编程语言与框架' },
  { key: 'proj', label: '项目与实习经历' },
  { key: 'sys', label: '系统设计与工程能力' },
]

const dimScores = reactive({
  basic: [7, 6, 7, 6], coding: [8, 7, 7, 6], project: [5, 6, 5, 6], arch: [4, 3, 5, 4], soft: [8, 7, 8, 7],
})

const stepItems = [
  { step: 1, title: '背景校准', desc: '梳理教育背景、岗位目标和能力基线' },
  { step: 2, title: '岗位对照', desc: '把当前能力放到目标岗位门槛上看' },
  { step: 3, title: '多维评估', desc: '细化到基础、编码、项目、架构和表达' },
  { step: 4, title: '差距分析', desc: '提炼最值得优先补齐的能力缺口' },
  { step: 5, title: '结果生成', desc: '输出可执行的行动建议' },
]

const jobRoles = [
  {
    key: 'backend', name: '后端开发工程师',
    summary: '后端岗的核心不只是会写 CRUD，而是对数据流、服务边界和高并发问题有基本工程判断。',
    detail: '如果目标是头部互联网或高成长科技公司，系统设计、数据库与缓存、微服务协作能力的要求会明显更高。',
    targetRadar: [88, 82, 78, 86, 80],
    requirements: [
      { title: '计算机基础', level: '高优先级', status: '接近', desc: '操作系统、网络和数据库基础需要能讲清关键原理。' },
      { title: '工程实践', level: '高优先级', status: '需补齐', desc: '需要有能说明架构取舍、性能优化和问题排查的项目案例。' },
      { title: '系统设计', level: '高优先级', status: '需补齐', desc: '至少要具备缓存、消息队列、服务拆分等常见问题的判断能力。' },
      { title: '编码表达', level: '中优先级', status: '已具备', desc: '语言和框架基础相对稳定，重点是把思路表达得更结构化。' },
    ],
  },
  {
    key: 'frontend', name: '前端开发工程师',
    summary: '前端岗更看重交互实现、状态管理和工程化，不只是会写页面。',
    detail: '如果目标岗位偏中后台或复杂业务系统，性能优化、组件抽象和协作能力会是判断重点。',
    targetRadar: [76, 85, 80, 68, 82],
    requirements: [
      { title: '基础能力', level: '高优先级', status: '已具备', desc: 'HTML、CSS、JavaScript 基础需要能解释原理和场景。' },
      { title: '工程化', level: '高优先级', status: '接近', desc: '构建工具、组件化和状态管理能力需要用项目说明。' },
      { title: '性能优化', level: '中优先级', status: '需补齐', desc: '对首屏、缓存策略和渲染优化的认知还需要深化。' },
      { title: '交互表达', level: '中优先级', status: '已具备', desc: '用户体验、协作和问题定位能力适合作为优势强调。' },
    ],
  },
  {
    key: 'algorithm', name: '算法工程师',
    summary: '算法岗对数学基础、模型理解和实验复盘能力要求更高。',
    detail: '如果目标偏推荐、搜索或大模型应用方向，还需要把工程落地与业务指标联系起来。',
    targetRadar: [90, 78, 72, 74, 84],
    requirements: [
      { title: '算法基础', level: '高优先级', status: '接近', desc: '能解释复杂度和模型取舍。' },
      { title: '实验设计', level: '高优先级', status: '需补齐', desc: '需能说明数据处理、指标选择和实验对比。' },
      { title: '工程落地', level: '中优先级', status: '接近', desc: '模型服务化、推理优化和部署经验。' },
      { title: '论文与业务理解', level: '中优先级', status: '已具备', desc: '讲清论文与业务之间的联系。' },
    ],
  },
]

const selectedBenchmark = ref('backend')
const activeBenchmark = computed(() => jobRoles.find(i => i.key === selectedBenchmark.value) || jobRoles[0])

const currentRadar = computed(() => [
  profile.schoolTier.includes('985') ? 86 : profile.schoolTier.includes('211') ? 78 : 70,
  scores.lang, scores.proj + 8, scores.sys,
  Math.round((scores.algo + scores.lang + scores.proj + scores.sys) / 4),
])

const currentScore = computed(() => Math.round((scores.algo + scores.lang + scores.proj + scores.sys) / 4))

const strongestArea = computed(() => {
  const map = { algo: '算法与数据结构', lang: '编程语言与框架', proj: '项目与实习经历', sys: '系统设计与工程能力' }
  return map[Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0]]
})

const weakestArea = computed(() => {
  const map = { algo: '算法与数据结构', lang: '编程语言与框架', proj: '项目与实习经历', sys: '系统设计与工程能力' }
  return map[Object.entries(scores).sort((a, b) => a[1] - b[1])[0][0]]
})

const profileTips = computed(() => {
  const tierTips = {
    '大厂': [
      `大厂面试对算法、系统设计和项目深度的要求全面且严格，${profile.position} 方向尤其需要在工程判断和架构思维上有清晰表达。`,
      `你的基线 ${currentScore.value}% 说明已有一定储备，但大厂通常要求 80%+ 的岗位匹配度，需重点突破短板项。`,
      '建议在模拟面试中反复打磨技术追问场景，大厂的面试环节通常包含多轮深度技术对话。',
    ],
    '中厂': [
      `中厂更看重工程落地能力和业务理解，${profile.position} 方向需要在编码质量和项目产出上拿出有说服力的案例。`,
      `当前基线 ${currentScore.value}% 是很好的起点，中厂通常关注你能多快融入团队并独立承担模块开发。`,
      '建议把项目经历整理成可复盘的叙事，同时补强一到两个高频追问的技术领域。',
    ],
    '小厂': [
      `小厂更注重多面手能力和快速学习潜力，${profile.position} 方向需要展示你能覆盖更宽的技术面。`,
      `基线 ${currentScore.value}% 说明基础已具备，小厂更看重的是你的成长速度和对业务的实际贡献意愿。`,
      '建议围绕核心项目经历建立自信，同时有针对性地补齐目标公司明确要求的技术栈。',
    ],
  }
  return tierTips[profile.companyTier] || tierTips['大厂']
})

const matchScore = computed(() => {
  const current = currentRadar.value; const target = activeBenchmark.value.targetRadar
  return Math.round(current.map((v, i) => Math.max(0, 100 - Math.abs(target[i] - v))).reduce((s, i) => s + i, 0) / current.length)
})

const matchSummary = computed(() => {
  if (matchScore.value >= 80) return '整体匹配度已经进入可冲刺区间，重点是把亮点表达和案例深度再打磨一层。'
  if (matchScore.value >= 65) return '你和目标岗位之间已经有可见重合，但关键差距仍集中在工程深度和项目说服力上。'
  return '当前更适合先聚焦补短板，再进入高强度投递，否则会在技术追问环节承压。'
})

const assessmentSections = computed(() => [
  { key: 'basic', title: '计算机基础', desc: '数据结构、操作系统、网络、数据库', items: ['数据结构', '操作系统', '计算机网络', '数据库基础'], average: average(dimScores.basic) },
  { key: 'coding', title: '编码与框架', desc: '语言熟练度、代码质量、框架理解、调试能力', items: ['语言熟练度', '代码质量', '框架理解', '问题定位'], average: average(dimScores.coding) },
  { key: 'project', title: '项目与实习', desc: '项目复杂度、业务理解、结果指标、复盘能力', items: ['项目复杂度', '业务理解', '结果指标', '复盘表达'], average: average(dimScores.project) },
  { key: 'arch', title: '系统与工程', desc: '架构意识、性能优化、稳定性、工程协作', items: ['架构意识', '性能优化', '稳定性设计', '工程协作'], average: average(dimScores.arch) },
  { key: 'soft', title: '表达与软技能', desc: '逻辑、沟通、追问应对、学习反馈', items: ['逻辑表达', '沟通协作', '追问应对', '学习反馈'], average: average(dimScores.soft) },
])

const strongestDimension = computed(() => [...assessmentSections.value].sort((a, b) => b.average - a.average)[0])
const weakestDimension = computed(() => [...assessmentSections.value].sort((a, b) => a.average - b.average)[0])
const dimensionAverage = computed(() => average(assessmentSections.value.map(i => i.average)))

const assessmentNotes = computed(() => [
  `你目前最稳定的维度是 ${strongestDimension.value.title}，适合在面试中主动作为亮点展开。`,
  `${weakestDimension.value.title} 是拖低整体判断的关键项，建议与岗位门槛联动补齐。`,
  '如果接下来进入高频面试阶段，表达与项目复盘会直接影响面试官对技术深度的感受。',
])

const gapItems = computed(() => {
  const targets = { '计算机基础': 8.2, '编码与框架': 8.0, '项目与实习': 7.6, '系统与工程': 7.8, '表达与软技能': 8.0 }
  return assessmentSections.value.map((section, index) => {
    const gap = Number((targets[section.title] - section.average).toFixed(1))
    const severe = gap >= 2.4; const moderate = gap >= 1.3
    return {
      rank: index + 1, title: section.title, gap,
      progress: Math.min(100, Math.round((section.average / targets[section.title]) * 100)),
      tip: severe ? '建议单独安排专题冲刺和输出练习。' : moderate ? '需要用项目案例或题目训练做巩固。' : '已经接近岗位标准，重点保持稳定。',
      barClass: severe ? 'bg-rose-500' : moderate ? 'bg-amber-500' : 'bg-secondary-500',
      textClass: severe ? 'text-rose-600' : moderate ? 'text-amber-600' : 'text-secondary-600',
      badgeClass: severe ? 'bg-rose-100 text-rose-600' : moderate ? 'bg-amber-100 text-amber-600' : 'bg-secondary-100 text-secondary-600',
    }
  }).sort((a, b) => b.gap - a.gap).map((item, index) => ({ ...item, rank: index + 1 }))
})

const studyPlan = computed(() => [
  { index: 1, title: `优先补齐 ${gapItems.value[0]?.title || '系统与工程'}`, desc: '围绕目标岗位最常见的追问场景准备可讲清的案例和原理。', weeks: '2 周' },
  { index: 2, title: '把项目经历重新整理成可复盘叙述', desc: '把背景、问题、动作、结果和指标串成更有说服力的故事线。', weeks: '1 周' },
  { index: 3, title: '进入高频模拟面试与复盘', desc: '一边练表达，一边验证补短板后的效果，避免准备和输出脱节。', weeks: '1 周' },
])

const sprintWeeks = computed(() => 4)
const finalMatch = computed(() => Math.round((matchScore.value * 0.6) + (dimensionAverage.value * 10 * 0.4)))
const topGapCount = computed(() => gapItems.value.filter(i => i.gap >= 1.5).length)

const goToStep = (step) => { if (step >= 1 && step <= 5) currentStep.value = step }
const resetDiagnosis = () => { diagnosisResult.value = null; currentStep.value = 1 }

const loadJobRequirements = async () => {
  try { const res = await getJobRequirements({ tier: profile.companyTier }); jobRequirements.value = res.data || res || [] }
  catch (err) { console.error('加载岗位门槛失败', err) }
}

const submitDiagnosisFn = async () => {
  submittingDiagnosis.value = true
  try {
    const dimensions = []
    for (const [dimKey, subScores] of Object.entries(dimScores)) {
      const section = assessmentSections.value.find(s => s.key === dimKey)
      for (let i = 0; i < subScores.length; i++) {
        dimensions.push({ dimension: DIMENSION_KEY_MAP[dimKey] || dimKey, sub_dimension: section?.items?.[i] || `${dimKey}_${i}`, score: subScores[i] })
      }
    }
    const res = await submitDiagnosis({ target_position: profile.position, target_company_tier: profile.companyTier, dimensions })
    if (res.code === 0 && res.data) { diagnosisResult.value = res.data; currentStep.value = 5 }
    else { alert(res.message || '诊断失败') }
  } catch (err) { console.error('提交诊断失败', err); alert('诊断失败，请稍后重试') }
  finally { submittingDiagnosis.value = false }
}

const loadDiagnosisReports = async () => {
  try { const res = await getDiagnosisReports(); diagnosisReports.value = res.data || [] }
  catch (err) { console.error('加载历史报告失败', err) }
}

const loadReportDetail = async (reportId) => {
  try { const res = await getDiagnosisReportDetail(reportId); if (res.code === 0 && res.data) diagnosisResult.value = res.data }
  catch (err) { console.error('加载报告详情失败', err) }
}

const handleCognitiveAcknowledge = async () => {
  if (!diagnosisResult.value?.id) return; acknowledging.value = true
  try { await cognitiveAcknowledge(diagnosisResult.value.id); alert('认知确认已完成'); loadDiagnosisReports() }
  catch (err) { console.error('认知确认失败', err) }
  finally { acknowledging.value = false }
}

const handleGeneratePath = async () => {
  if (!diagnosisResult.value?.id) return; generatingPath.value = true
  try { await generateLearningPath(diagnosisResult.value.id); router.push('/roadmap') }
  catch (err) { console.error('生成学习路径失败', err); alert('生成路径失败，请稍后重试') }
  finally { generatingPath.value = false }
}

const createRadarOption = (series) => ({
  tooltip: { show: false },
  radar: {
    indicator: [{ name: '基础背景', max: 100 }, { name: '语言框架', max: 100 }, { name: '项目经历', max: 100 }, { name: '系统工程', max: 100 }, { name: '综合准备', max: 100 }],
    splitNumber: 4, axisName: { color: palette.text, fontSize: 12 },
    splitLine: { lineStyle: { color: palette.border } }, splitArea: { show: false }, axisLine: { lineStyle: { color: palette.border } },
  },
  series: [{ type: 'radar', data: series, symbol: 'circle', symbolSize: 6, lineStyle: { width: 2.4 } }],
})

const createGapOption = () => ({
  tooltip: { show: false },
  radar: {
    indicator: assessmentSections.value.map(i => ({ name: i.title, max: 10 })),
    splitNumber: 5, axisName: { color: palette.text, fontSize: 12 },
    splitLine: { lineStyle: { color: palette.border } }, splitArea: { show: false }, axisLine: { lineStyle: { color: palette.border } },
  },
  series: [{
    type: 'radar',
    data: [
      { value: assessmentSections.value.map(i => Number(i.average.toFixed(1))), name: '当前能力', itemStyle: { color: palette.primary }, lineStyle: { color: palette.primary, width: 2.4 }, areaStyle: { color: 'rgba(49,95,214,0.14)' } },
      { value: [8.2, 8.0, 7.6, 7.8, 8.0], name: '目标要求', itemStyle: { color: palette.secondary }, lineStyle: { color: palette.secondary, width: 2.2 }, areaStyle: { color: 'rgba(23,128,107,0.06)' } },
    ],
  }],
})

const initRadarChart = () => {
  if (!radarChart1Ref.value) return; radarChart?.dispose(); radarChart = echarts.init(radarChart1Ref.value)
  radarChart.setOption(createRadarOption([{ value: currentRadar.value, itemStyle: { color: palette.primary }, lineStyle: { color: palette.primary }, areaStyle: { color: 'rgba(49,95,214,0.14)' } }]))
}

const initMatchChart = () => {
  if (!matchChartRef.value) return; matchChart?.dispose(); matchChart = echarts.init(matchChartRef.value)
  matchChart.setOption(createRadarOption([
    { value: currentRadar.value, name: '当前能力', itemStyle: { color: palette.primary }, lineStyle: { color: palette.primary }, areaStyle: { color: 'rgba(49,95,214,0.1)' } },
    { value: activeBenchmark.value.targetRadar, name: '岗位要求', itemStyle: { color: palette.accent }, lineStyle: { color: palette.accent }, areaStyle: { color: 'rgba(216,141,20,0.08)' } },
  ]))
}

const initGapChart = () => { if (!gapChartRef.value) return; gapChart?.dispose(); gapChart = echarts.init(gapChartRef.value); gapChart.setOption(createGapOption()) }

const refreshVisibleCharts = async () => { await nextTick(); if (currentStep.value === 1) initRadarChart(); if (currentStep.value === 2) initMatchChart(); if (currentStep.value === 4) initGapChart() }

const resizeCharts = () => { radarChart?.resize(); matchChart?.resize(); gapChart?.resize() }

watch(currentStep, refreshVisibleCharts)
watch(() => [scores.algo, scores.lang, scores.proj, scores.sys, selectedBenchmark.value, ...dimScores.basic, ...dimScores.coding, ...dimScores.project, ...dimScores.arch, ...dimScores.soft], () => {
  if (currentStep.value === 1) initRadarChart(); if (currentStep.value === 2) initMatchChart(); if (currentStep.value === 4) initGapChart()
})

onMounted(() => { refreshVisibleCharts(); window.addEventListener('resize', resizeCharts); loadJobRequirements(); loadDiagnosisReports() })
onUnmounted(() => { radarChart?.dispose(); matchChart?.dispose(); gapChart?.dispose(); window.removeEventListener('resize', resizeCharts) })

function average(values) { return values.reduce((s, i) => s + i, 0) / values.length }
</script>

<style scoped>
/* Custom range slider */
.diagnose-range {
  -webkit-appearance: none; appearance: none; width: 100%; height: 6px;
  border-radius: 3px; background: linear-gradient(90deg, #DDE3EC 0%, #C5CED9 100%);
  outline: none; cursor: pointer;
}
.diagnose-range::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; width: 22px; height: 22px;
  border-radius: 50%; background: #315FD6; border: 3px solid white;
  box-shadow: 0 2px 6px rgba(49,95,214,0.3); cursor: pointer; transition: transform 0.15s ease;
}
.diagnose-range::-webkit-slider-thumb:hover { transform: scale(1.15); }
.diagnose-range::-moz-range-thumb {
  width: 22px; height: 22px; border-radius: 50%; background: #315FD6;
  border: 3px solid white; box-shadow: 0 2px 6px rgba(49,95,214,0.3); cursor: pointer;
}
.diagnose-range-sm { height: 4px; }
.diagnose-range-sm::-webkit-slider-thumb { width: 18px; height: 18px; }

/* Step transition */
.step-enter-active { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.step-leave-active { transition: all 0.2s ease-in; }
.step-enter-from { opacity: 0; transform: translateY(12px); }
.step-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
