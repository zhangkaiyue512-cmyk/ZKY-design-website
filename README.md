# Lanyard Portfolio

独立运行的 React、TypeScript 和 Vite 项目。第一阶段只更新首页导航与首屏。后续模块、作品画廊、关于页、联系页和 18 个项目详情保留原有演示内容。页面素材与字体都保存在本地。

## 本地启动

需要 Node.js 22.12 或更新版本，以及 pnpm。

```sh
pnpm install
pnpm dev
```

访问 [首页](http://127.0.0.1:5173/) 或 [Field Notes](http://127.0.0.1:5173/work/field-notes)。

```sh
pnpm build
pnpm preview
```

构建输出在 `dist/`。用支持 SPA 路由回退的静态服务器部署，直接打开 `/work/field-notes` 等路径时回退到 `index.html`。

## 组件和内容

- `src/data/projects.json` 保存案例内容、封面、相册和下一篇链接。所有详情页复用 `src/pages/Project.tsx`。
- `src/data/site.ts` 保存首页模块内容和联系信息。
- `src/components/Lanyard.tsx` 接入复制站点的原版 WebGL 2 吊牌，模型与物理解算见 [SOURCE.md](src/components/lanyard/original/SOURCE.md)。鼠标和触屏可拖放，单击或键盘按 Enter 可在正反面之间切换。
- `src/motion/` 管理页面转场、内容入场及独立的滚动交互。`src/styles/` 管理断点、颜色、字体和布局。

## 开发规范 · 全站动效

- 页面级由 [PageTransition](src/motion/PageTransition.tsx) 统一负责。初次加载用启动遮罩进入，路径变化用全站转场。已发布项目与首页、作品集之间优先使用共享封面转场，浏览器不支持时沿用全站遮罩。同页的筛选和锚点保留当前页面。页面路由稳定后发布可播放状态。
- 内容级使用 [ContentReveal](src/motion/ContentReveal.tsx)。默认在元素首次进入视口时，以 `600ms` 缓出从透明和向下 `14px` 过渡到原位。`distance={0}` 只淡入，`delayMs` 用于同组内容的渐进展示，`trigger="page-ready"` 用于首屏既有入场和作品集标题。`as` 保留语义标签、类名、ID 和 ARIA 属性。[ScrollFade](src/motion/ScrollFade.tsx) 是纯淡入用法。
- 业务特效由对应组件负责。首页吊牌、项目堆叠和轮播，作品集筛选与悬浮，详情章节选择器、波峰锚点、图库和回顶归位继续使用各自的触发条件。通用入场选择静态叶节点，或由公共组件负责整张静态卡片。章节定位锚点、粘性容器和共享封面交给原有逻辑。

每个节点只选择一个入场来源，嵌套的公共入场由外层实例负责。页面转场期间，视口内的常规内容直接进入可见状态，正在播放的入场结束。待页面稳定后才开始排队的首屏入场，随后首次进入视口的元素按内容规则展示。焦点进入时内容立即可见，移出视口再返回时保持可见。系统开启「减少动态效果」时直接呈现页面与内容。

```tsx
import { ContentReveal } from '../motion/ContentReveal'

<ContentReveal as="h2" id="summary-title">项目概述</ContentReveal>
<ContentReveal as="p" distance={0} delayMs={45}>介绍项目背景与目标。</ContentReveal>
```

新项目复用详情模板即可继承标题、正文展板和推荐卡片的入场，以及已发布项目的路由转场。页面和内容层的验收覆盖初次进入、跨页切换、同页筛选、滚出再进入和减少动态效果，见 [site-motion.spec.ts](tests/site-motion.spec.ts)。

## 项目详情页

[FlexGalaxy.AI](http://127.0.0.1:5173/work/flexgalaxy-ai) 使用通用的 [ProjectDetail](src/pages/ProjectDetail.tsx) 模板。它复用首页导航、Footer 和作品卡片箭头。详情页模块和字体按路由加载。桌面目录的显示断点为 `1200px`，正文在所有宽度下连续展示。

- [项目内容](src/data/project-details/flexgalaxy.ts) 配置项目属性、五组章节、原稿中的十个核心设计模块、正文与推荐顺序。32 张原画板以各自的 16:9 幅面导出到 `public/project-details/flexgalaxy-ai/`，对应 Figma 节点记录在 `sourceNode`。网页标题、说明和目录可在数据文件单独编辑。
- [模板类型](src/data/project-details/types.ts) 支持图片、视频和交互演示。审核并发布新项目时，在详情页数据表和 [已发布路由](src/data/project-details/routes.ts) 登记项目。推荐区使用这份路由表判断项目是否可以打开。
- [目录联动](src/motion/useProjectChapters.ts) 从正文锚点读取阅读进度。[项目转场](src/motion/projectViewTransition.ts) 使用原生 View Transition 衔接封面，列表返回沿用网页历史位置。浏览器缺少该能力时沿用全站转场。
- [统计事件](src/data/project-details/events.ts) 通过 `portfolio:project-detail` 浏览器事件提供 `page-view`、`chapter-view` 和 `project-click`，已预留项目和章节标识。

视觉以 [V10 官网详情页](https://www.figma.com/design/I7DCVv7DoSeQdKmuFLguCq/?node-id=2263-17950) 为准。内容来自 [FlexGalaxy.AI 项目原稿](https://www.figma.com/design/58RWKkk6zQQZvXrV2vvTsg/?node-id=8072-388926)，转场参考 [吴浪潇的作品详情页](http://langxiao.me/work/product-experience)。

## 更换工牌贴图

当前首页使用 `src/data/hero.ts` 配置工牌。Figma 画板、PNG 替换路径与安全区见 [第一阶段工牌说明](design/lanyard/phase-1.md)。

[第一阶段验收材料](verification/phase-1/README.md) 和[本地验收页](http://127.0.0.1:5173/verification/phase-1/index.html) 提供桌面、平板、手机预览与交互录屏。更新简历时替换 `public/hero/resume.pdf`。桌面端和窄屏菜单使用同一个下载文件。

网站用本机邮件应用接续联系表单，表单校验通过后将已填写的内容放进邮件草稿。演示收件地址与原站一致。

## 验收

```sh
pnpm exec playwright install chromium
pnpm test:e2e
pnpm test:visual
```

自动测试使用 1440 × 900、1024 × 768、390 × 844。视觉对照需要预览服务已启动且原站可访问，截图和测量输出至 `verification/screenshots/`。[截图对照页](http://127.0.0.1:5173/verification/index.html)

可以给 `pnpm test:visual` 追加 `desktop`、`tablet` 或 `mobile` 只检查一个视口。设置 `LANYARD_TEST_URL` 可使用其他本机端口进行验收。

## 素材来源

示例图片、视频、标志和文案来自 Mikołaj Galeziowski 的 Lanyard Designer。品牌、案例数据及客户引语属于原模板的演示内容。资源来源记录在 `public/media/sources.json`，各字体的 OFL 声明位于 `public/fonts/`。[Framer 模板页](https://www.framer.com/marketplace/templates/lanyard-designer/) · [Framer Community 条款](https://www.framer.com/legal/community-terms/1.0)
