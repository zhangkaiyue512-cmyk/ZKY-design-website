import type { ProjectDetail, ProjectImage } from './types'

function boardImage(
  file: string,
  width: number,
  height: number,
  alt: string,
  sourceNode: string,
): ProjectImage {
  return {
    type: 'image',
    src: `/project-details/syrius-ai/${file}`,
    width,
    height,
    alt,
    sourceNode,
  }
}

export const syrius: ProjectDetail = {
  slug: 'syrius-ai',
  title: 'Syrius.AI',
  subtitle: '仓储运营 AI 平台体验设计',
  category: '企业级 AI Agent / B 端产品',
  introduction:
    '围绕企业仓储运营管理场景，融合自然语言交互、专业业务智能体与企业知识库，重构 AI 能力发现、任务表达与执行反馈闭环，帮助仓储运营人员高效完成业务配置与决策分析。',
  attributes: [
    { label: 'CLIENT / 所属企业', value: 'Syrius 炬星科技' },
    { label: 'ROLE / 角色', value: 'UX Strategy · UI Design · Interaction Design' },
    { label: 'TYPE / 类型', value: '企业级 AI Agent' },
    { label: 'YEAR / 项目时间', value: '2025.08 — 2026.09' },
  ],
  cover: boardImage(
    '01.webp',
    3200,
    1800,
    'Syrius.AI 仓储运营 AI 平台项目封面',
    '10169:208543',
  ),
  chapters: [
    {
      id: 'syrius-discovery',
      title: 'AI 能力组织与发现',
      summary: '重构首页、侧边栏与应用市场，让仓储业务人员更容易找到和复用专业 AI 能力。',
      subsections: [
        {
          id: 'syrius-legacy',
          title: '旧版体验复盘',
          summary: '梳理旧版首页固定入口、平铺推荐与分散会话带来的体验断点',
          entries: [
            {
              title: '旧版体验复盘',
              content: [
                boardImage(
                  '02.webp',
                  2560,
                  1440,
                  '旧版体验复盘 · 首页架构难以承载业务能力升级',
                  '10057:504169',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-home',
          title: '首页布局重构',
          summary: '将固定功能集合重组为统一的任务发起与场景化能力发现入口',
          entries: [
            {
              title: '首页布局重构',
              content: [
                boardImage(
                  '03.webp',
                  2560,
                  1440,
                  '首页布局重构 · 构建清晰的 AI 能力入口',
                  '8469:492628',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-sidebar',
          title: '侧边栏重构',
          summary: '集中管理新建对话、历史会话、应用置顶与重要对话收藏',
          entries: [
            {
              title: '侧边栏重构',
              content: [
                boardImage(
                  '04.webp',
                  2560,
                  1440,
                  '侧边栏重构 · 构建个性化业务工作空间',
                  '8469:489907',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-market',
          title: '应用市场迭代升级',
          summary: '对比弹层、侧边分类与顶部导航方案，建立标准化 Agent 能力中心',
          entries: [
            {
              title: '应用市场迭代升级',
              content: [
                boardImage(
                  '05.webp',
                  2560,
                  3764,
                  '应用市场迭代升级 · 构建可持续扩展的 Agent 能力中心',
                  '8487:70201',
                ),
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'syrius-expression',
      title: '任务表达重构',
      summary: '从能力认知、需求表达与信息补全三个阶段改善任务输入。',
      subsections: [
        {
          id: 'syrius-expression-strategy',
          title: '任务表达重构',
          summary: '平衡自然语言的灵活性与仓储业务信息表达的准确性',
          entries: [
            {
              title: '任务表达重构',
              content: [
                boardImage(
                  '06.webp',
                  2560,
                  1440,
                  '任务表达重构 · 平衡自然语言的灵活性与业务信息的准确性',
                  '8691:410859',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-task-entry',
          title: '任务入口整合',
          summary: '结合自由输入、快捷能力与典型场景案例降低任务发起成本',
          entries: [
            {
              title: '任务入口整合',
              content: [
                boardImage(
                  '07.webp',
                  2560,
                  1440,
                  '任务入口整合 · 从能力认知到业务任务发起',
                  '8587:399824',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-differentiated-input',
          title: '差异化输入设计',
          summary: '通过业务关键词联想与专属 Prompt 引用精确匹配仓储业务对象',
          entries: [
            {
              title: '差异化输入设计',
              content: [
                boardImage(
                  '08.webp',
                  2560,
                  1440,
                  '差异化输入设计 · 让任务表达与业务对象精准匹配',
                  '8587:400946',
                ),
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'syrius-agent',
      title: 'Agent 交互体验重构',
      navigationTitle: 'Agent 体验重构',
      summary: '根据仓储任务的复杂度设计执行反馈、成果应用和全局控制。',
      subsections: [
        {
          id: 'syrius-agent-goals',
          title: '体验设计目标',
          summary: '建立分层交互反馈与全局控制体系，让过程可见、结果可溯、任务可控',
          entries: [
            {
              title: '体验设计目标',
              content: [
                boardImage(
                  '09.webp',
                  2560,
                  1440,
                  '体验设计目标 · 让 AI 过程可见、结果可溯、任务可控',
                  '10237:430538',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-professional-qa',
          title: '专业业务问答',
          summary: '面向复杂仓储分析提供任务路由、分阶段执行反馈与数据来源追溯',
          entries: [
            {
              title: '专业业务问答',
              content: [
                boardImage(
                  '10.webp',
                  2560,
                  1440,
                  '专业业务问答 · 任务路由、执行反馈与来源追溯',
                  '10169:203283',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-general-qa',
          title: '通用问答交互',
          summary: '自动分流通用对话实现轻量响应，并推荐关联问题引导回流业务',
          entries: [
            {
              title: '通用问答交互',
              content: [
                boardImage(
                  '11.webp',
                  2560,
                  1440,
                  '通用问答交互 · 轻量响应与业务场景引导',
                  '10169:203775',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-workflow',
          title: '工作流驱动交互',
          summary: '将自然语言转为可执行业务规则与模板方案，打通确认发布闭环',
          entries: [
            {
              title: '工作流驱动交互',
              content: [
                boardImage(
                  '12.webp',
                  2560,
                  1440,
                  '工作流驱动交互 · 从自然语言到业务配置闭环',
                  '10169:204183',
                ),
              ],
            },
          ],
        },
        {
          id: 'syrius-global-controls',
          title: '全局交互机制',
          summary: '支持跨会话任务持续执行、一键中止及全链路异常恢复反馈',
          entries: [
            {
              title: '全局交互机制',
              content: [
                {
                  ...boardImage(
                    '13.webp',
                    3840,
                    2160,
                    '全局交互机制 · 任务控制与异常恢复体系',
                    '10169:204871',
                  ),
                  srcSet: '/project-details/syrius-ai/13-1920.webp 1920w, /project-details/syrius-ai/13.webp 3840w',
                  sizes: '100vw',
                  previewSrc: '/project-details/syrius-ai/13-preview.webp',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'syrius-outcomes',
      title: '设计成果与体验复盘',
      navigationTitle: '成果与体验复盘',
      summary: '以操作效率、表达准确性、任务完成情况及满意度评估设计成果。',
      subsections: [
        {
          id: 'syrius-validation',
          title: '核心体验验证',
          summary: '覆盖能力查找耗时、一次表达成功率、核心配置耗时与体验满意度度量',
          entries: [
            {
              title: '核心体验验证',
              content: [
                boardImage(
                  '14.webp',
                  2560,
                  1440,
                  '核心体验验证 · 仓储 AI 交互体验度量',
                  '10407:212713',
                ),
              ],
            },
          ],
        },
      ],
    },
  ],
  recommendations: ['flexgalaxy-ai', 'authing'],
}
