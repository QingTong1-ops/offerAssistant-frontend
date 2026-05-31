<template>
  <div class="min-h-screen bg-surface-50">
    <NavBar title="自我诊断" />
    <div class="bg-white border-b border-surface-100 py-4">
      <div class="max-w-[1200px] mx-auto flex items-center justify-between px-8">
        <div class="flex items-center gap-3 cursor-pointer" @click="currentStep >= 1 && (currentStep = 1)">
          <div :class="['w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold', getStepClass(1)]">1</div>
          <span :class="['text-sm font-bold', currentStep >= 1 ? 'text-surface-800' : 'text-surface-400']">基础背景</span>
        </div>
        <div class="h-px bg-surface-200 flex-1 mx-4"></div>
        <div class="flex items-center gap-3 cursor-pointer" @click="currentStep >= 2 && (currentStep = 2)">
          <div :class="['w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border', getStepClass(2)]">2</div>
          <span :class="['text-sm', currentStep >= 2 ? 'text-surface-800' : 'text-surface-400']">门槛对照</span>
        </div>
        <div class="h-px bg-surface-200 flex-1 mx-4"></div>
        <div class="flex items-center gap-3 cursor-pointer" @click="currentStep >= 3 && (currentStep = 3)">
          <div :class="['w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border', getStepClass(3)]">3</div>
          <span :class="['text-sm', currentStep >= 3 ? 'text-surface-800' : 'text-surface-400']">多维测评</span>
        </div>
        <div class="h-px bg-surface-200 flex-1 mx-4"></div>
        <div class="flex items-center gap-3 cursor-pointer" @click="currentStep >= 4 && (currentStep = 4)">
          <div :class="['w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border', getStepClass(4)]">4</div>
          <span :class="['text-sm', currentStep >= 4 ? 'text-surface-800' : 'text-surface-400']">差距分析</span>
        </div>
        <div class="h-px bg-surface-200 flex-1 mx-4"></div>
        <div class="flex items-center gap-3 cursor-pointer" @click="currentStep >= 5 && (currentStep = 5)">
          <div :class="['w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border', getStepClass(5)]">5</div>
          <span :class="['text-sm', currentStep >= 5 ? 'text-surface-800' : 'text-surface-400']">生成结果</span>
        </div>
      </div>
    </div>
    <main class="max-w-[1440px] mx-auto px-8 py-10">
      <div v-show="currentStep === 1" class="step-content active">
        <div class="grid grid-cols-12 gap-8">
          <div class="col-span-7 space-y-8">
            <div class="bg-white p-8 rounded-xl border border-surface-200">
              <h3 class="text-xl font-bold mb-6 flex items-center gap-2">
                <iconify-icon class="text-primary-600" icon="mdi:form-select"></iconify-icon>
                第一阶段：基础信息采集
              </h3>
              <div class="space-y-6">
                <div class="grid grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-medium text-surface-500 mb-2">学校性质 <span class="text-rose-500">*</span></label>
                    <select class="w-full bg-surface-50 border border-surface-200 rounded px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500">
                      <option>985高校</option>
                      <option>211高校</option>
                      <option>QS前100海外名校</option>
                      <option>其他</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-500 mb-2">学历层次 <span class="text-rose-500">*</span></label>
                    <select class="w-full bg-surface-50 border border-surface-200 rounded px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500">
                      <option>本科</option>
                      <option>硕士研究生</option>
                      <option>博士研究生</option>
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-medium text-surface-500 mb-2">专业方向 <span class="text-rose-500">*</span></label>
                    <select class="w-full bg-surface-50 border border-surface-200 rounded px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500">
                      <option>软件工程</option>
                      <option>计算机科学与技术</option>
                      <option>人工智能</option>
                      <option>数据科学</option>
                      <option>其他</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-surface-500 mb-2">预计毕业时间 <span class="text-rose-500">*</span></label>
                    <select class="w-full bg-surface-50 border border-surface-200 rounded px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500">
                      <option>2026年6月</option>
                      <option>2026年12月</option>
                      <option>2027年6月</option>
                      <option>2027年12月</option>
                    </select>
                  </div>
                </div>
                <div class="border-t border-surface-100 pt-6">
                  <h4 class="text-sm font-bold text-surface-700 mb-4 flex items-center gap-2">
                    <iconify-icon class="text-surface-400" icon="mdi:briefcase-outline"></iconify-icon>
                    求职意向
                  </h4>
                  <div class="grid grid-cols-2 gap-6">
                    <div>
                      <label class="block text-sm font-medium text-surface-500 mb-2">目标岗位 <span class="text-rose-500">*</span></label>
                      <select class="w-full bg-surface-50 border border-surface-200 rounded px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option>后端开发工程师</option>
                        <option>算法工程师</option>
                        <option>前端开发工程师</option>
                        <option>全栈开发工程师</option>
                        <option>分布式系统开发</option>
                        <option>云原生工程师</option>
                        <option>DevOps工程师</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-surface-500 mb-2">目标城市</label>
                      <select class="w-full bg-surface-50 border border-surface-200 rounded px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500">
                        <option>北京</option>
                        <option>上海</option>
                        <option>深圳</option>
                        <option>杭州</option>
                        <option>广州</option>
                        <option>成都</option>
                        <option>其他</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-surface-500 mb-3">意向公司梯度 <span class="text-rose-500">*</span></label>
                  <div class="grid grid-cols-3 gap-4">
                    <label class="border border-surface-200 rounded-lg p-4 flex flex-col items-center gap-2 cursor-pointer hover:bg-primary-50 hover:border-primary-600 transition-all">
                      <input class="text-primary-600" name="company" type="radio" />
                      <iconify-icon class="text-2xl text-amber-500" icon="mdi:crown"></iconify-icon>
                      <span class="text-sm font-medium">顶级大厂</span>
                      <span class="text-xs text-surface-400">BAT/字节/美团/华为</span>
                    </label>
                    <label class="border border-surface-200 rounded-lg p-4 flex flex-col items-center gap-2 cursor-pointer hover:bg-primary-50 hover:border-primary-600 transition-all">
                      <input class="text-primary-600" name="company" type="radio" />
                      <iconify-icon class="text-2xl text-primary-500" icon="mdi:rocket-launch"></iconify-icon>
                      <span class="text-sm font-medium">独角兽/外企</span>
                      <span class="text-xs text-surface-400">小红书/米哈游/微软</span>
                    </label>
                    <label class="border border-surface-200 rounded-lg p-4 flex flex-col items-center gap-2 cursor-pointer hover:bg-primary-50 hover:border-primary-600 transition-all">
                      <input class="text-primary-600" name="company" type="radio" />
                      <iconify-icon class="text-2xl text-emerald-500" icon="mdi:office-building"></iconify-icon>
                      <span class="text-sm font-medium">中坚型科技</span>
                      <span class="text-xs text-surface-400">用友/金蝶/深信服</span>
                    </label>
                  </div>
                </div>
                <div class="border-t border-surface-100 pt-6">
                  <h4 class="text-sm font-bold text-surface-700 mb-4 flex items-center gap-2">
                    <iconify-icon class="text-surface-400" icon="mdi:chart-line"></iconify-icon>
                    现有基础自评
                  </h4>
                  <div class="space-y-4 bg-surface-50 p-6 rounded-lg">
                    <div>
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium text-surface-500">算法与数据结构</span>
                        <span class="text-xs font-bold text-primary-600">{{ scores.algo }}%</span>
                      </div>
                      <input class="w-full accent-primary-600" max="100" min="0" v-model="scores.algo" type="range" />
                    </div>
                    <div>
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium text-surface-500">编程语言掌握</span>
                        <span class="text-xs font-bold text-primary-600">{{ scores.lang }}%</span>
                      </div>
                      <input class="w-full accent-primary-600" max="100" min="0" v-model="scores.lang" type="range" />
                    </div>
                    <div>
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium text-surface-500">项目/实习经验</span>
                        <span class="text-xs font-bold text-primary-600">{{ scores.proj }}%</span>
                      </div>
                      <input class="w-full accent-primary-600" max="100" min="0" v-model="scores.proj" type="range" />
                    </div>
                    <div>
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium text-surface-500">系统设计能力</span>
                        <span class="text-xs font-bold text-primary-600">{{ scores.sys }}%</span>
                      </div>
                      <input class="w-full accent-primary-600" max="100" min="0" v-model="scores.sys" type="range" />
                    </div>
                  </div>
                </div>
              </div>
              <div class="mt-10 flex justify-between">
                <button class="px-6 py-2.5 border border-surface-200 text-surface-400 rounded-lg text-sm cursor-not-allowed" disabled>上一步</button>
                <button class="px-8 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-primary-600/10 hover:bg-primary-700 transition-colors" @click="currentStep = 2">下一步：对比岗位门槛</button>
              </div>
            </div>
          </div>
          <div class="col-span-5">
            <div class="bg-white rounded-xl border border-surface-200 overflow-hidden sticky top-24">
              <div class="bg-surface-50 px-6 py-4 border-b border-surface-200 flex justify-between items-center">
                <span class="text-sm font-bold">能力动态可视化分析</span>
                <span class="text-xs text-surface-400">实时更新</span>
              </div>
              <div class="p-8">
                <div class="w-full h-72" ref="radarChart1Ref"></div>
                <div class="mt-6 space-y-4">
                  <div class="p-4 bg-primary-50 rounded-lg border border-primary-100">
                    <h5 class="text-primary-600 text-sm font-bold flex items-center gap-2 mb-2">
                      <iconify-icon icon="mdi:information"></iconify-icon>
                      填写提示
                    </h5>
                    <p class="text-xs text-surface-500 leading-relaxed">
                      请如实填写您的教育背景和求职意向，这将帮助我们为您匹配最适合的岗位JD和评估标准。
                    </p>
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                    <div class="border border-surface-100 rounded-lg p-3 text-center">
                      <div class="text-[10px] text-surface-400 uppercase mb-1">当前综合得分</div>
                      <div class="text-2xl font-bold text-primary-600">{{ currentScore }}<span class="text-sm">%</span></div>
                    </div>
                    <div class="border border-surface-100 rounded-lg p-3 text-center">
                      <div class="text-[10px] text-surface-400 uppercase mb-1">目标岗位基准</div>
                      <div class="text-2xl font-bold text-surface-700">78.0<span class="text-sm">%</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-show="currentStep === 2" class="step-content">
        <div class="grid grid-cols-12 gap-8">
          <div class="col-span-8 space-y-6">
            <div class="bg-white p-6 rounded-xl border border-surface-200">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold flex items-center gap-2">
                  <iconify-icon class="text-primary-600" icon="mdi:file-document-compare"></iconify-icon>
                  第二阶段：岗位JD门槛对照
                </h3>
                <div class="flex items-center gap-2">
                  <span class="text-sm text-surface-500">目标岗位：</span>
                  <select class="bg-surface-50 border border-surface-200 rounded px-3 py-1.5 text-sm">
                    <option>后端开发工程师</option>
                    <option>算法工程师</option>
                    <option>前端开发工程师</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-4 mb-6">
                <div class="jd-card border-2 border-primary-600 rounded-lg p-4 cursor-pointer bg-primary-50">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-bold text-primary-600">阿里巴巴</span>
                    <span class="text-[10px] bg-primary-600 text-white px-2 py-0.5 rounded">已选择</span>
                  </div>
                  <div class="text-sm font-medium mb-1">Java后端开发</div>
                  <div class="text-xs text-surface-500">P5/P6 · 杭州</div>
                </div>
                <div class="jd-card border border-surface-200 rounded-lg p-4 cursor-pointer hover:border-surface-300">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-bold text-surface-700">字节跳动</span>
                    <span class="text-[10px] bg-surface-100 text-surface-500 px-2 py-0.5 rounded">可选</span>
                  </div>
                  <div class="text-sm font-medium mb-1">后端开发工程师</div>
                  <div class="text-xs text-surface-500">2-1/2-2 · 北京</div>
                </div>
                <div class="jd-card border border-surface-200 rounded-lg p-4 cursor-pointer hover:border-surface-300">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-bold text-surface-700">腾讯</span>
                    <span class="text-[10px] bg-surface-100 text-surface-500 px-2 py-0.5 rounded">可选</span>
                  </div>
                  <div class="text-sm font-medium mb-1">后台开发工程师</div>
                  <div class="text-xs text-surface-500">T3/T4 · 深圳</div>
                </div>
              </div>
              <div class="border border-surface-200 rounded-lg overflow-hidden">
                <div class="bg-surface-50 px-4 py-3 border-b border-surface-200 flex items-center justify-between">
                  <span class="text-sm font-bold">阿里巴巴 - Java后端开发工程师（P5/P6）</span>
                  <span class="text-xs text-surface-500">更新于 2026-04-10</span>
                </div>
                <div class="p-6 space-y-6">
                  <div>
                    <h4 class="text-sm font-bold text-surface-700 mb-3 flex items-center gap-2">
                      <iconify-icon class="text-rose-500" icon="mdi:shield-check"></iconify-icon>
                      硬性门槛要求
                    </h4>
                    <div class="space-y-3">
                      <div class="flex items-center gap-4 p-3 bg-surface-50 rounded-lg">
                        <div class="flex-1">
                          <div class="text-sm font-medium">学历要求</div>
                          <div class="text-xs text-surface-500 mt-1">本科及以上学历，计算机相关专业</div>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="text-xs text-surface-500">您的条件：</span>
                          <span class="text-xs font-bold text-emerald-600 flex items-center gap-1">
                            <iconify-icon icon="mdi:check-circle"></iconify-icon> 985本科
                          </span>
                        </div>
                        <div class="w-20 text-right">
                          <span class="text-xs font-bold text-emerald-600">✓ 满足</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-4 p-3 bg-surface-50 rounded-lg">
                        <div class="flex-1">
                          <div class="text-sm font-medium">技术基础</div>
                          <div class="text-xs text-surface-500 mt-1">扎实的Java基础，熟悉JVM原理、多线程、集合框架</div>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="text-xs text-surface-500">您的水平：</span>
                          <span class="text-xs font-bold text-amber-600">中等</span>
                        </div>
                        <div class="w-20 text-right">
                          <span class="text-xs font-bold text-amber-600">△ 部分</span>
                        </div>
                      </div>
                      <div class="flex items-center gap-4 p-3 bg-surface-50 rounded-lg">
                        <div class="flex-1">
                          <div class="text-sm font-medium">框架经验</div>
                          <div class="text-xs text-surface-500 mt-1">熟练使用Spring Boot、MyBatis等主流框架</div>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="text-xs text-surface-500">您的水平：</span>
                          <span class="text-xs font-bold text-emerald-600">熟练</span>
                        </div>
                        <div class="w-20 text-right">
                          <span class="text-xs font-bold text-emerald-600">✓ 满足</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-surface-700 mb-3 flex items-center gap-2">
                      <iconify-icon class="text-primary-600" icon="mdi:star-circle"></iconify-icon>
                      核心技能要求
                    </h4>
                    <div class="grid grid-cols-2 gap-4">
                      <div class="border border-surface-200 rounded-lg p-4">
                        <div class="flex items-center justify-between mb-3">
                          <span class="text-sm font-medium">分布式系统</span>
                          <span class="text-xs text-rose-500 font-bold">重要缺口</span>
                        </div>
                        <div class="w-full bg-surface-200 rounded-full h-2 mb-2">
                          <div class="bg-rose-500 h-2 rounded-full" style="width: 35%"></div>
                        </div>
                        <div class="flex justify-between text-xs text-surface-500">
                          <span>您的掌握度: 35%</span>
                          <span>要求: 80%</span>
                        </div>
                        <div class="mt-2 text-xs text-surface-400">需掌握：Redis、Kafka、微服务架构</div>
                      </div>
                      <div class="border border-surface-200 rounded-lg p-4">
                        <div class="flex items-center justify-between mb-3">
                          <span class="text-sm font-medium">数据库</span>
                          <span class="text-xs text-amber-500 font-bold">有待提升</span>
                        </div>
                        <div class="w-full bg-surface-200 rounded-full h-2 mb-2">
                          <div class="bg-amber-500 h-2 rounded-full" style="width: 55%"></div>
                        </div>
                        <div class="flex justify-between text-xs text-surface-500">
                          <span>您的掌握度: 55%</span>
                          <span>要求: 75%</span>
                        </div>
                        <div class="mt-2 text-xs text-surface-400">需掌握：MySQL优化、分库分表、索引设计</div>
                      </div>
                      <div class="border border-surface-200 rounded-lg p-4">
                        <div class="flex items-center justify-between mb-3">
                          <span class="text-sm font-medium">算法能力</span>
                          <span class="text-xs text-emerald-500 font-bold">基本达标</span>
                        </div>
                        <div class="w-full bg-surface-200 rounded-full h-2 mb-2">
                          <div class="bg-emerald-500 h-2 rounded-full" style="width: 70%"></div>
                        </div>
                        <div class="flex justify-between text-xs text-surface-500">
                          <span>您的掌握度: 70%</span>
                          <span>要求: 75%</span>
                        </div>
                        <div class="mt-2 text-xs text-surface-400">需提升：动态规划、图算法</div>
                      </div>
                      <div class="border border-surface-200 rounded-lg p-4">
                        <div class="flex items-center justify-between mb-3">
                          <span class="text-sm font-medium">系统设计</span>
                          <span class="text-xs text-rose-500 font-bold">重要缺口</span>
                        </div>
                        <div class="w-full bg-surface-200 rounded-full h-2 mb-2">
                          <div class="bg-rose-500 h-2 rounded-full" style="width: 30%"></div>
                        </div>
                        <div class="flex justify-between text-xs text-surface-500">
                          <span>您的掌握度: 30%</span>
                          <span>要求: 70%</span>
                        </div>
                        <div class="mt-2 text-xs text-surface-400">需掌握：高并发设计、CAP理论</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-surface-700 mb-3 flex items-center gap-2">
                      <iconify-icon class="text-emerald-500" icon="mdi:plus-circle"></iconify-icon>
                      加分项匹配
                    </h4>
                    <div class="flex flex-wrap gap-2">
                      <span class="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs flex items-center gap-1">
                        <iconify-icon icon="mdi:check"></iconify-icon> GitHub活跃
                      </span>
                      <span class="px-3 py-1.5 bg-surface-100 text-surface-500 rounded-full text-xs flex items-center gap-1">
                        <iconify-icon icon="mdi:minus"></iconify-icon> 开源贡献
                      </span>
                      <span class="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs flex items-center gap-1">
                        <iconify-icon icon="mdi:check"></iconify-icon> 技术博客
                      </span>
                      <span class="px-3 py-1.5 bg-surface-100 text-surface-500 rounded-full text-xs flex items-center gap-1">
                        <iconify-icon icon="mdi:minus"></iconify-icon> 大厂实习
                      </span>
                      <span class="px-3 py-1.5 bg-surface-100 text-surface-500 rounded-full text-xs flex items-center gap-1">
                        <iconify-icon icon="mdi:minus"></iconify-icon> 竞赛获奖
                      </span>
                      <span class="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs flex items-center gap-1">
                        <iconify-icon icon="mdi:check"></iconify-icon> 英语流利
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex justify-between mt-6">
                <button class="px-6 py-2.5 border border-surface-200 text-surface-500 rounded-lg text-sm hover:bg-surface-50" @click="currentStep = 1">上一步</button>
                <button class="px-8 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-primary-600/10 hover:bg-primary-700 transition-colors" @click="currentStep = 3">下一步：多维测评</button>
              </div>
            </div>
          </div>
          <div class="col-span-4">
            <div class="bg-white rounded-xl border border-surface-200 overflow-hidden sticky top-24">
              <div class="bg-surface-50 px-6 py-4 border-b border-surface-200">
                <span class="text-sm font-bold">JD匹配度分析</span>
              </div>
              <div class="p-6">
                <div class="text-center mb-6">
                  <div class="text-5xl font-bold text-amber-500 mb-2">58.5<span class="text-2xl">%</span></div>
                  <div class="text-sm text-surface-500">综合匹配度</div>
                </div>
                <div class="w-full h-48" ref="matchChartRef"></div>
                <div class="mt-6 space-y-3">
                  <div class="flex items-center justify-between p-3 bg-rose-50 rounded-lg border border-rose-100">
                    <div class="flex items-center gap-2">
                      <iconify-icon class="text-rose-500" icon="mdi:alert-circle"></iconify-icon>
                      <span class="text-sm text-rose-700">关键缺口</span>
                    </div>
                    <span class="text-xs font-bold text-rose-600">3项</span>
                  </div>
                  <div class="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <div class="flex items-center gap-2">
                      <iconify-icon class="text-amber-500" icon="mdi:alert"></iconify-icon>
                      <span class="text-sm text-amber-700">待提升</span>
                    </div>
                    <span class="text-xs font-bold text-amber-600">2项</span>
                  </div>
                  <div class="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                    <div class="flex items-center gap-2">
                      <iconify-icon class="text-emerald-500" icon="mdi:check-circle"></iconify-icon>
                      <span class="text-sm text-emerald-700">已满足</span>
                    </div>
                    <span class="text-xs font-bold text-emerald-600">4项</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-show="currentStep === 3" class="step-content">
        <div class="max-w-[1000px] mx-auto">
          <div class="bg-white p-8 rounded-xl border border-surface-200 mb-6">
            <h3 class="text-xl font-bold mb-2 flex items-center gap-2">
              <iconify-icon class="text-primary-600" icon="mdi:clipboard-check"></iconify-icon>
              第三阶段：多维能力深度测评
            </h3>
            <p class="text-sm text-surface-500 mb-6">请根据您的实际情况，对各维度能力进行详细自评（1-10分）</p>
            <div class="space-y-8">
              <div class="border border-surface-200 rounded-xl p-6">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <iconify-icon class="text-xl text-primary-600" icon="mdi:desktop-classic"></iconify-icon>
                  </div>
                  <div>
                    <h4 class="font-bold">计算机基础</h4>
                    <p class="text-xs text-surface-500">操作系统、计算机网络、编译原理</p>
                  </div>
                  <div class="ml-auto">
                    <span class="text-2xl font-bold text-primary-600">{{ dimScores.basic.toFixed(1) }}</span>
                    <span class="text-sm text-surface-400">/10</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">操作系统原理</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-primary-600" max="10" min="1" v-model="dimScores.basicArr[0]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.basicArr[0] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">计算机网络</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-primary-600" max="10" min="1" v-model="dimScores.basicArr[1]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.basicArr[1] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">数据结构与算法</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-primary-600" max="10" min="1" v-model="dimScores.basicArr[2]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.basicArr[2] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">数据库原理</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-primary-600" max="10" min="1" v-model="dimScores.basicArr[3]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.basicArr[3] }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="border border-surface-200 rounded-xl p-6">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <iconify-icon class="text-xl text-emerald-600" icon="mdi:code-braces"></iconify-icon>
                  </div>
                  <div>
                    <h4 class="font-bold">编程能力</h4>
                    <p class="text-xs text-surface-500">代码质量、编程语言、工程实践</p>
                  </div>
                  <div class="ml-auto">
                    <span class="text-2xl font-bold text-emerald-600">{{ dimScores.coding.toFixed(1) }}</span>
                    <span class="text-sm text-surface-400">/10</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">Java/Go/Python掌握</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-emerald-600" max="10" min="1" v-model="dimScores.codingArr[0]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.codingArr[0] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">代码规范与质量</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-emerald-600" max="10" min="1" v-model="dimScores.codingArr[1]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.codingArr[1] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">调试与问题解决</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-emerald-600" max="10" min="1" v-model="dimScores.codingArr[2]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.codingArr[2] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">版本控制(Git)</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-emerald-600" max="10" min="1" v-model="dimScores.codingArr[3]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.codingArr[3] }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="border border-surface-200 rounded-xl p-6">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <iconify-icon class="text-xl text-amber-600" icon="mdi:folder-outline"></iconify-icon>
                  </div>
                  <div>
                    <h4 class="font-bold">项目经验</h4>
                    <p class="text-xs text-surface-500">项目复杂度、技术深度、业务理解</p>
                  </div>
                  <div class="ml-auto">
                    <span class="text-2xl font-bold text-amber-600">{{ dimScores.project.toFixed(1) }}</span>
                    <span class="text-sm text-surface-400">/10</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">项目数量与规模</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-amber-600" max="10" min="1" v-model="dimScores.projectArr[0]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.projectArr[0] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">技术难点攻克</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-amber-600" max="10" min="1" v-model="dimScores.projectArr[1]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.projectArr[1] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">业务理解能力</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-amber-600" max="10" min="1" v-model="dimScores.projectArr[2]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.projectArr[2] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">实习/工作经验</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-amber-600" max="10" min="1" v-model="dimScores.projectArr[3]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.projectArr[3] }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="border border-surface-200 rounded-xl p-6">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                    <iconify-icon class="text-xl text-rose-600" icon="mdi:sitemap"></iconify-icon>
                  </div>
                  <div>
                    <h4 class="font-bold">系统架构</h4>
                    <p class="text-xs text-surface-500">分布式系统、微服务、高并发设计</p>
                  </div>
                  <div class="ml-auto">
                    <span class="text-2xl font-bold text-rose-600">{{ dimScores.arch.toFixed(1) }}</span>
                    <span class="text-sm text-surface-400">/10</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">分布式理论</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-rose-600" max="10" min="1" v-model="dimScores.archArr[0]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.archArr[0] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">微服务架构</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-rose-600" max="10" min="1" v-model="dimScores.archArr[1]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.archArr[1] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">中间件使用</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-rose-600" max="10" min="1" v-model="dimScores.archArr[2]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.archArr[2] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">高并发设计</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-rose-600" max="10" min="1" v-model="dimScores.archArr[3]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.archArr[3] }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="border border-surface-200 rounded-xl p-6">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <iconify-icon class="text-xl text-purple-600" icon="mdi:account-group"></iconify-icon>
                  </div>
                  <div>
                    <h4 class="font-bold">软技能</h4>
                    <p class="text-xs text-surface-500">沟通协作、学习能力、抗压能力</p>
                  </div>
                  <div class="ml-auto">
                    <span class="text-2xl font-bold text-purple-600">{{ dimScores.soft.toFixed(1) }}</span>
                    <span class="text-sm text-surface-400">/10</span>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">沟通表达能力</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-purple-600" max="10" min="1" v-model="dimScores.softArr[0]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.softArr[0] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">团队协作</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-purple-600" max="10" min="1" v-model="dimScores.softArr[1]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.softArr[1] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">学习能力</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-purple-600" max="10" min="1" v-model="dimScores.softArr[2]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.softArr[2] }}</span>
                    </div>
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs text-surface-500">抗压能力</label>
                    <div class="flex items-center gap-3">
                      <input class="flex-1 accent-purple-600" max="10" min="1" v-model="dimScores.softArr[3]" type="range" />
                      <span class="text-xs font-bold w-6">{{ dimScores.softArr[3] }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="flex justify-between mt-8">
              <button class="px-6 py-2.5 border border-surface-200 text-surface-500 rounded-lg text-sm hover:bg-surface-50" @click="currentStep = 2">上一步</button>
              <button class="px-8 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-primary-600/10 hover:bg-primary-700 transition-colors" @click="currentStep = 4">下一步：差距分析</button>
            </div>
          </div>
        </div>
      </div>
      <div v-show="currentStep === 4" class="step-content">
        <div class="max-w-[1200px] mx-auto">
          <div class="bg-white p-8 rounded-xl border border-surface-200">
            <h3 class="text-xl font-bold mb-6 flex items-center gap-2">
              <iconify-icon class="text-primary-600" icon="mdi:chart-bar"></iconify-icon>
              第四阶段：差距分析
            </h3>
            <div class="grid grid-cols-2 gap-8">
              <div>
                <h4 class="text-lg font-bold mb-4">能力雷达图对比</h4>
                <div class="w-full h-72" ref="gapChartRef"></div>
              </div>
              <div>
                <h4 class="text-lg font-bold mb-4">详细差距列表</h4>
                <div class="space-y-4">
                  <div class="border border-rose-100 bg-rose-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="font-medium text-rose-700">分布式系统</span>
                      <span class="text-xs font-bold text-rose-600">差距最大 -45%</span>
                    </div>
                    <div class="w-full bg-rose-200 rounded-full h-2">
                      <div class="bg-rose-500 h-2 rounded-full" style="width: 35%"></div>
                    </div>
                    <p class="text-xs text-rose-600 mt-2">建议：深入学习Redis、Kafka、微服务架构设计</p>
                  </div>
                  <div class="border border-rose-100 bg-rose-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="font-medium text-rose-700">系统设计能力</span>
                      <span class="text-xs font-bold text-rose-600">差距 -40%</span>
                    </div>
                    <div class="w-full bg-rose-200 rounded-full h-2">
                      <div class="bg-rose-500 h-2 rounded-full" style="width: 30%"></div>
                    </div>
                    <p class="text-xs text-rose-600 mt-2">建议：学习高并发设计模式、CAP/BASE理论</p>
                  </div>
                  <div class="border border-amber-100 bg-amber-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="font-medium text-amber-700">数据库</span>
                      <span class="text-xs font-bold text-amber-600">差距 -20%</span>
                    </div>
                    <div class="w-full bg-amber-200 rounded-full h-2">
                      <div class="bg-amber-500 h-2 rounded-full" style="width: 55%"></div>
                    </div>
                    <p class="text-xs text-amber-600 mt-2">建议：MySQL优化、分库分表、索引设计</p>
                  </div>
                  <div class="border border-emerald-100 bg-emerald-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="font-medium text-emerald-700">算法能力</span>
                      <span class="text-xs font-bold text-emerald-600">接近达标 -5%</span>
                    </div>
                    <div class="w-full bg-emerald-200 rounded-full h-2">
                      <div class="bg-emerald-500 h-2 rounded-full" style="width: 70%"></div>
                    </div>
                    <p class="text-xs text-emerald-600 mt-2">建议：动态规划、图算法专项练习</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="flex justify-between mt-8">
              <button class="px-6 py-2.5 border border-surface-200 text-surface-500 rounded-lg text-sm hover:bg-surface-50" @click="currentStep = 3">上一步</button>
              <button class="px-8 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-primary-600/10 hover:bg-primary-700 transition-colors" @click="currentStep = 5">下一步：生成结果</button>
            </div>
          </div>
        </div>
      </div>
      <div v-show="currentStep === 5" class="step-content">
        <div class="max-w-[1200px] mx-auto">
          <div class="bg-white p-8 rounded-xl border border-surface-200">
            <h3 class="text-xl font-bold mb-6 flex items-center gap-2">
              <iconify-icon class="text-primary-600" icon="mdi:file-check"></iconify-icon>
              第五阶段：诊断结果
            </h3>
            <div class="grid grid-cols-3 gap-8 mb-8">
              <div class="text-center p-6 bg-primary-50 rounded-xl border border-primary-100">
                <div class="text-5xl font-bold text-primary-600 mb-2">58.5<span class="text-2xl">%</span></div>
                <div class="text-sm text-surface-500">综合匹配度</div>
                <div class="text-xs text-surface-400 mt-2">较上次 +3.2%</div>
              </div>
              <div class="text-center p-6 bg-amber-50 rounded-xl border border-amber-100">
                <div class="text-5xl font-bold text-amber-600 mb-2">3<span class="text-2xl">项</span></div>
                <div class="text-sm text-surface-500">关键缺口</div>
                <div class="text-xs text-surface-400 mt-2">需优先攻克</div>
              </div>
              <div class="text-center p-6 bg-emerald-50 rounded-xl border border-emerald-100">
                <div class="text-5xl font-bold text-emerald-600 mb-2">4<span class="text-2xl">周</span></div>
                <div class="text-sm text-surface-500">建议冲刺周期</div>
                <div class="text-xs text-surface-400 mt-2">达到目标基准</div>
              </div>
            </div>
            <div class="border border-surface-200 rounded-lg p-6 mb-6">
              <h4 class="font-bold mb-4">个性化学习路径推荐</h4>
              <div class="space-y-3">
                <div class="flex items-center gap-4 p-4 bg-surface-50 rounded-lg">
                  <div class="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 font-bold">1</div>
                  <div class="flex-1">
                    <div class="font-medium">分布式系统专项突破</div>
                    <div class="text-xs text-surface-500">Redis · Kafka · RocketMQ · Seata</div>
                  </div>
                  <span class="text-xs text-surface-400">2周</span>
                </div>
                <div class="flex items-center gap-4 p-4 bg-surface-50 rounded-lg">
                  <div class="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 font-bold">2</div>
                  <div class="flex-1">
                    <div class="font-medium">系统设计高并发专题</div>
                    <div class="text-xs text-surface-500">CAP · BASE · 高并发设计模式 · 缓存</div>
                  </div>
                  <span class="text-xs text-surface-400">1周</span>
                </div>
                <div class="flex items-center gap-4 p-4 bg-surface-50 rounded-lg">
                  <div class="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 font-bold">3</div>
                  <div class="flex-1">
                    <div class="font-medium">MySQL深度优化</div>
                    <div class="text-xs text-surface-500">索引优化 · 分库分表 · 主从复制</div>
                  </div>
                  <span class="text-xs text-surface-400">1周</span>
                </div>
              </div>
            </div>
            <div class="flex justify-between">
              <button class="px-6 py-2.5 border border-surface-200 text-surface-500 rounded-lg text-sm hover:bg-surface-50" @click="currentStep = 4">上一步</button>
              <div class="flex gap-3">
                <button class="px-6 py-2.5 border border-surface-200 text-surface-500 rounded-lg text-sm hover:bg-surface-50">保存报告</button>
                <button class="px-8 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-primary-600/10 hover:bg-primary-700 transition-colors">分享报告</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import NavBar from '@/components/NavBar.vue'
import * as echarts from 'echarts'

const currentStep = ref(1)
const radarChart1Ref = ref(null)
const matchChartRef = ref(null)
const gapChartRef = ref(null)

const scores = ref({
  algo: 65,
  lang: 70,
  proj: 50,
  sys: 40
})

const currentScore = computed(() => {
  return Math.round((scores.value.algo + scores.value.lang + scores.value.proj + scores.value.sys) / 4)
})

const dimScores = ref({
  basicArr: [7, 6, 7, 6],
  codingArr: [8, 7, 7, 6],
  projectArr: [5, 5, 6, 6],
  archArr: [4, 3, 5, 4],
  softArr: [8, 7, 8, 7]
})

const dimScores_computed = computed(() => ({
  basic: dimScores.value.basicArr.reduce((a, b) => a + b, 0) / 4,
  coding: dimScores.value.codingArr.reduce((a, b) => a + b, 0) / 4,
  project: dimScores.value.projectArr.reduce((a, b) => a + b, 0) / 4,
  arch: dimScores.value.archArr.reduce((a, b) => a + b, 0) / 4,
  soft: dimScores.value.softArr.reduce((a, b) => a + b, 0) / 4
}))

Object.defineProperty(dimScores.value, 'basic', { get: () => dimScores_computed.value.basic, configurable: true })
Object.defineProperty(dimScores.value, 'coding', { get: () => dimScores_computed.value.coding, configurable: true })
Object.defineProperty(dimScores.value, 'project', { get: () => dimScores_computed.value.project, configurable: true })
Object.defineProperty(dimScores.value, 'arch', { get: () => dimScores_computed.value.arch, configurable: true })
Object.defineProperty(dimScores.value, 'soft', { get: () => dimScores_computed.value.soft, configurable: true })

const getStepClass = (step) => {
  if (currentStep.value > step) {
    return 'wizard-step-completed bg-emerald-500 text-white border-emerald-500'
  } else if (currentStep.value === step) {
    return 'wizard-step-active bg-primary-600 text-white border-primary-600'
  } else {
    return 'wizard-step-inactive bg-white text-surface-400 border-surface-200'
  }
}

const initRadarChart = () => {
  if (!radarChart1Ref.value) return
  const chart = echarts.init(radarChart1Ref.value)
  const option = {
    radar: {
      indicator: [
        { name: '算法', max: 100 },
        { name: '语言', max: 100 },
        { name: '项目', max: 100 },
        { name: '系统', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: '#78716C', fontSize: 12 },
      splitLine: { lineStyle: { color: '#E7E5E4' } },
      splitArea: { show: false }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [scores.value.algo, scores.value.lang, scores.value.proj, scores.value.sys],
        name: '能力评估',
        itemStyle: { color: '#4F46E5' },
        areaStyle: { opacity: 0.2 }
      }]
    }]
  }
  chart.setOption(option)
}

const initMatchChart = () => {
  if (!matchChartRef.value) return
  const chart = echarts.init(matchChartRef.value)
  const option = {
    radar: {
      indicator: [
        { name: '学历', max: 100 },
        { name: '技术', max: 100 },
        { name: '框架', max: 100 },
        { name: '分布式', max: 100 },
        { name: '数据库', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: '#78716C', fontSize: 10 },
      splitLine: { lineStyle: { color: '#E7E5E4' } },
      splitArea: { show: false }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [100, 50, 80, 35, 55],
        name: 'JD匹配',
        itemStyle: { color: '#FF7D00' },
        areaStyle: { opacity: 0.15 }
      }]
    }]
  }
  chart.setOption(option)
}

const initGapChart = () => {
  if (!gapChartRef.value) return
  const chart = echarts.init(gapChartRef.value)
  const option = {
    radar: {
      indicator: [
        { name: '计算机基础', max: 10 },
        { name: '编程能力', max: 10 },
        { name: '项目经验', max: 10 },
        { name: '系统架构', max: 10 },
        { name: '软技能', max: 10 }
      ],
      shape: 'polygon',
      splitNumber: 5,
      axisName: { color: '#78716C', fontSize: 10 },
      splitLine: { lineStyle: { color: '#E7E5E4' } },
      splitArea: { show: false }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [6.5, 7.0, 5.5, 4.0, 7.5],
        name: '当前能力',
        itemStyle: { color: '#4F46E5' },
        areaStyle: { opacity: 0.1 }
      }, {
        value: [8.0, 8.0, 7.0, 7.0, 8.0],
        name: '目标要求',
        itemStyle: { color: '#00B42A' },
        areaStyle: { opacity: 0.05 }
      }]
    }]
  }
  chart.setOption(option)
}

watch(currentStep, (newVal) => {
  setTimeout(() => {
    if (newVal === 1 && radarChart1Ref.value) initRadarChart()
    if (newVal === 2 && matchChartRef.value) initMatchChart()
    if (newVal === 4 && gapChartRef.value) initGapChart()
  }, 100)
})

onMounted(() => {
  setTimeout(initRadarChart, 100)
})
</script>

<style scoped>
.wizard-step-active {
  background-color: #4F46E5;
  color: white;
  border-color: #4F46E5;
}
.wizard-step-inactive {
  background-color: white;
  color: #78716C;
  border-color: #E7E5E4;
}
.wizard-step-completed {
  background-color: #00B42A;
  color: white;
  border-color: #00B42A;
}
.jd-card {
  transition: all 0.3s ease;
}
.jd-card:hover {
  border-color: #4F46E5;
  box-shadow: 0 4px 12px rgba(22, 93, 255, 0.1);
}
</style>