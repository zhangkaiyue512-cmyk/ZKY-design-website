import type { ProjectDetail } from './types'

export const flexGalaxy: ProjectDetail = {
  slug: 'flexgalaxy-ai',
  title: 'FlexGalaxy.AI',
  subtitle: '仓储机器人运营管理平台体验优化',
  category: 'B 端产品 / 复杂系统',
  introduction:
    '围绕仓储机器人从前期部署到现场运营与运维监控的全生命周期使用路径，重构核心业务链路、装配规则体系与多角色工作台体验，大幅降低跨模块操作与系统维护成本。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: 'Syrius 炬星科技' },
    { label: 'ROLE / 角色', value: 'UX Strategy · UI Design · Interaction Design' },
    { label: 'TYPE / 类型', value: 'B 端产品' },
    { label: 'SCOPE / 范围', value: 'V1.0 → V3.0 · 2026' },
  ],
  cover: {
    type: 'image',
    src: '/project-details/flexgalaxy-ai/8072-421765.jpg',
    width: 1920,
    height: 1080,
    alt: 'FlexGalaxy.AI 项目封面，仓储机器人的实时调度界面',
    sourceNode: '8072:421765',
  },
  chapters: [
    {
      id: 'fg-overview',
      title: '项目概况',
      summary: '构建覆盖场地配置、业务动态适配与运行管控的一体化体验。',
      subsections: [
        {
          id: 'fg-product',
          title: '平台核心能力',
          summary: '柔性运营一体化，支撑中小仓自主配置与快速部署',
          entries: [
            {
              title: '平台核心能力',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8115-424942.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '平台核心能力 · 柔性运营一体化',
                  sourceNode: '8115:424942',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-why',
          title: '项目背景',
          summary: '梳理仓储物流机器人从投入使用到持续运行的核心链路',
          entries: [
            {
              title: '项目背景',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-421217.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '项目背景 · 仓储物流机器人从投入使用到持续运行的核心管理链路',
                  sourceNode: '8072:421217',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-issues',
          title: '痛点分析',
          summary: '沿设备使用前、中、后三阶段走查旧版系统的配置断点',
          entries: [
            {
              title: '痛点分析',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-421356.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '痛点分析 · 按使用前、中、后三阶段走查核心体验问题',
                  sourceNode: '8072:421356',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-feedback',
          title: '用户调研',
          summary: '结合线下访谈与 296 份有效问卷，定位 68 项痛点诉求',
          entries: [
            {
              title: '用户调研',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/10507-148147.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '用户调研 · 线下访谈与 296 份问卷洞察',
                  sourceNode: '10507:148147',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-objectives',
          title: '明确目标',
          summary: '拆解可行性设计目标与策略，降低部署与日常运维成本',
          entries: [
            {
              title: '明确目标',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-421679.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '明确目标 · 降低部署与日常运营调整成本',
                  sourceNode: '8072:421679',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'fg-before',
      title: '设备使用前',
      summary: '聚焦选仓、地图分层与空间联动，显著提升场地配置效率。',
      subsections: [
        {
          id: 'fg-design-execution',
          title: '使用前导览',
          summary: '围绕 3 个核心使用阶段系统展开 10 个重点设计模块',
          entries: [
            {
              title: '使用前导览',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-421728.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '使用前导览 · 围绕3个使用阶段展开10个核心设计模块',
                  sourceNode: '8072:421728',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-site-context',
          title: '统一选仓',
          summary: '将场地选择提升为跨模块上下文，减少切页误操作',
          entries: [
            {
              title: '统一选仓',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-388927.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '统一选仓 · 将场地选择提升为跨模块的业务上下文',
                  sourceNode: '8072:388927',
                  interactive: 'flexgalaxy-site-context',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-nav-restructure',
          title: '重组导航',
          summary: '围绕业务对象重组导航层级，释放工作区空间',
          entries: [
            {
              title: '重组导航',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-389378.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '按业务关系重组导航 · 让用户快速定位操作入口',
                  sourceNode: '8072:389378',
                  interactive: 'flexgalaxy-navigation-motion',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-map-layers',
          title: '分层管理',
          summary: '以地图夹建立稳定层级，容纳多仓库与多楼层版本',
          entries: [
            {
              title: '分层管理',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-394316.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '分层管理 · 让大量地图文件有序可查',
                  sourceNode: '8072:394316',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-map-search',
          title: '精准查找',
          summary: '名称编码筛选与高可读栅格预览联动，快速定位地图',
          entries: [
            {
              title: '精准查找',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-394739.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '精准查找 · 让地图识别与管理操作更连贯',
                  sourceNode: '8072:394739',
                  interactive: 'flexgalaxy-map-folders',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-map-setup',
          title: '打通配置',
          summary: '将地图上传、场地归属与启用动作整合为连续任务',
          entries: [
            {
              title: '打通配置',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-395066.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '打通配置 · 让地图上传与使用形成连续任务',
                  sourceNode: '8072:395066',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-map-scattered',
          title: '数据分散',
          summary: '改变分散列表比对方式，建立库位与点位统一视图',
          entries: [
            {
              title: '数据分散',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-395424.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '地图数据分散 · 库位与设备点位缺少直观关联',
                  sourceNode: '8072:395424',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-layout-tradeoff',
          title: '布局取舍',
          summary: '采用对象树、地图画布与属性面板三栏协同布局',
          entries: [
            {
              title: '布局取舍',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-389510.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '布局取舍 · 平衡空间可视性与对象操作效率',
                  sourceNode: '8072:389510',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-spatial-link',
          title: '空间关联',
          summary: '实现对象树节点与地图点位的双向定位高亮反馈',
          entries: [
            {
              title: '空间关联',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-395532.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '强化空间关联 · 让对象查找与地图定位双向联动',
                  sourceNode: '8072:395532',
                  interactive: 'flexgalaxy-spatial-link',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-attribute-struct',
          title: '属性结构',
          summary: '按基础信息、实时概览与业务配置三层重组属性面板',
          entries: [
            {
              title: '属性结构',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-398227.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '统一属性结构 · 让库位查看与配置更高效',
                  sourceNode: '8072:398227',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'fg-during',
      title: '设备使用中',
      summary: '围绕设备接入、载具装配与规则模板，提高动态适配效率。',
      subsections: [
        {
          id: 'fg-during-intro',
          title: '使用中导览',
          entries: [
            {
              title: '使用中导览',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/10831-420518.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '设备使用中章节引导页',
                  sourceNode: '10831:420518',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-dynamic-fleet',
          title: '动态纳管',
          summary: '建立统一的机器人车队盘点、核对与增减入口',
          entries: [
            {
              title: '动态纳管',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-398850.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '动态纳管 · 让设备增减与归属调整更连贯',
                  sourceNode: '8072:398850',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-field-onboarding',
          title: '现场接入',
          summary: '将设备录入延伸至移动端，支持现场核验与扫码绑定',
          entries: [
            {
              title: '现场接入',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-398961.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '现场接入 · 让设备添加不再受限于工位',
                  sourceNode: '8072:398961',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-batch-entry',
          title: '高效录入',
          summary: 'PC 批量录入与移动端扫码兜底，5 台登记耗时降低 50%',
          entries: [
            {
              title: '高效录入',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-399083.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '高效录入 · 适配批量与现场设备登记',
                  sourceNode: '8072:399083',
                  interactive: 'flexgalaxy-batch-entry',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-rule-refactor',
          title: '规则重构',
          summary: '标准工具定义底层约束，实际组合关系独立沉淀',
          entries: [
            {
              title: '规则重构',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-402576.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '规则重构 · 将装配约束从单项工具中抽离',
                  sourceNode: '8072:402576',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-rule-assembly',
          title: '规则装配',
          summary: '通过设备—载具—容器—格口画布实现所见即所得搭建',
          entries: [
            {
              title: '规则装配',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-399312.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '规则装配 · 让载具组合调整更连贯',
                  sourceNode: '8072:399312',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-visual-reuse',
          title: '规则复用',
          summary: '以结构预览与规格摘要辅助核对箱数、容量与兼容性',
          entries: [
            {
              title: '规则复用',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-399163.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '可视化复用 · 让已有装载方案快速识别与复用',
                  sourceNode: '8072:399163',
                  interactive: 'flexgalaxy-visual-reuse',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-config-asset',
          title: '配置资产化',
          summary: '摘要信息前置并支持一键复制，沉淀高频作业方案',
          entries: [
            {
              title: '配置资产化',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-402883.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '配置资产化 · 从单次规则修改到场景方案复用',
                  sourceNode: '8072:402883',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-rule-decouple',
          title: '规则解耦',
          summary: '拆解模式、规则与场景三层模型，防止模板膨胀冲突',
          entries: [
            {
              title: '规则解耦',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-402764.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '规则解耦 · 从固定作业模式到可扩展的场景配置体系',
                  sourceNode: '8072:402764',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-flow-config',
          title: '流程化配置',
          summary: '结合现场拣货时序预览执行效果，规则配置提效 24%',
          entries: [
            {
              title: '流程化配置',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/flow-config/final-native-divider-2x.webp',
                  width: 1920,
                  height: 1080,
                  alt: '流程化配置 · 让规则调整更易定位与理解',
                  sourceNode: '8072:403145',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'fg-after',
      title: '设备使用后',
      summary: '打通实时调度监控、异常协同处置与分岗位工作台。',
      subsections: [
        {
          id: 'fg-after-intro',
          title: '使用后导览',
          entries: [
            {
              title: '使用后导览',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/10835-420588.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '设备使用后章节引导页',
                  sourceNode: '10835:420588',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-dispatch-monitor',
          title: '运行监控',
          summary: '地图波纹定位与右侧单机状态一屏协同，减少跳转',
          entries: [
            {
              title: '运行监控',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-399519.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '运行监控 · 从状态识别到单机定位与处置',
                  sourceNode: '8072:399519',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-anomaly-alert',
          title: '异常感知',
          summary: '关联评估波次影响范围并协同处置，响应耗时降低 60%',
          entries: [
            {
              title: '异常感知',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-401143.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '异常感知 · 从设备故障到影响判断与处置',
                  sourceNode: '8072:401143',
                  interactive: 'flexgalaxy-dispatch',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-early-dashboard',
          title: '早期看板',
          summary: '诊断旧版图表平铺局限，转向按岗位核心任务组织数据',
          entries: [
            {
              title: '早期看板',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-403687.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '早期看板 · 信息丰富，却难以支撑关键任务',
                  sourceNode: '8072:403687',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-dual-role',
          title: '双角色工作台',
          summary: '同一框架下分别为仓储运营与设备运维重排信息优先级',
          entries: [
            {
              title: '双角色工作台',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-403645.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '双角色工作台 · 同一框架下重构信息优先级',
                  sourceNode: '8072:403645',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-ops-console',
          title: '运营工作台',
          summary: '前置班次完成率与积压趋势，支撑现场资源快速纠偏',
          entries: [
            {
              title: '运营工作台',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-403853.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '仓库运营工作台 · 从结果统计到作业过程管控',
                  sourceNode: '8072:403853',
                },
              ],
            },
          ],
        },
        {
          id: 'fg-maint-console',
          title: '运维工作台',
          summary: '前置故障离线告警与检修进度，打通发现到处置闭环',
          entries: [
            {
              title: '运维工作台',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/8072-404270.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '设备运维工作台 · 从异常发现到定位与处置',
                  sourceNode: '8072:404270',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'fg-outcomes',
      title: '设计成果复盘',
      summary: '设备全生命周期关键体验指标量化验证。',
      subsections: [
        {
          id: 'fg-design-outcomes',
          title: '成果汇总',
          summary: '覆盖使用前、中、后三大阶段效率与自主配置收益',
          entries: [
            {
              title: '成果汇总',
              content: [
                {
                  type: 'image',
                  src: '/project-details/flexgalaxy-ai/10547-443610.jpg',
                  width: 1920,
                  height: 1080,
                  alt: '设计成果 · 设备全生命周期体验度量',
                  sourceNode: '10547:443610',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  recommendations: ['syrius-ai', 'authing'],
}
