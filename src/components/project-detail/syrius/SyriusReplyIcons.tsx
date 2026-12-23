import './reply-tools.css'

const assets = import.meta.env.BASE_URL + 'project-details/syrius-ai/professional-qa/'

export const syriusReplyIcons = ['regenerate', 'feedback', 'sound', 'share', 'more'] as const
type ReplyIcon = typeof syriusReplyIcons[number]

/** Share the original Figma vectors, including their relative stroke weights. */
export function SyriusReplyIcon({ icon, size }: { icon: ReplyIcon; size: number }) {
  const file = icon === 'regenerate' ? 'reset' : icon
  const dimension = size * (icon === 'regenerate' || icon === 'more' ? .8 : 1)
  return <img data-syrius-reply-icon={icon} src={assets + 'reply-' + file + '.svg'}
    alt="" title={icon === 'regenerate' ? '重新生成' : undefined} style={{ width: dimension, height: dimension }} draggable={false}/>
}
