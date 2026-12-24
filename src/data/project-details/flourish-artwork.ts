import type { FlourishArtwork } from './flourish'

function longPage(number: number, width: number) {
  return {
    type: 'image' as const,
    src: '/project-details/alibaba-consulting/网站' + number + '.webp',
    browseSrc: '/project-details/alibaba-consulting/board-' + number + '-browse.webp',
    width,
    height: 4096,
    reserveInlineAspectRatio: true,
    alt: 'Flourish 第 ' + number + ' 页',
  }
}

export const flourishArtwork: FlourishArtwork = {
  cover: {
    type: 'image',
    src: '/project-details/alibaba-consulting/P01｜项目背景｜项目封面.webp',
    width: 2048,
    height: 1152,
    alt: 'Flourish 界面策划设计项目封面',
  },
  groups: {
    overview: [longPage(1, 1573)],
    layout: [longPage(2, 1343)],
    visual: [longPage(3, 1127)],
    home: [longPage(4, 825)],
    inner: [longPage(5, 897)],
  },
}
