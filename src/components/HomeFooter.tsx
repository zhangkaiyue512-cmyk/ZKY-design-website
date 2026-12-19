import { resumeDownload } from '../data/resume'
import { lazy, Suspense, useEffect, useRef, useState, type Ref } from 'react'
import { Link } from 'react-router-dom'
import { AnimatedArrow } from './ui/AnimatedArrow'
import { BrandCrosshair } from './ui/BrandCrosshair'
import { CopyButton } from './ui/CopyButton'
import { DownloadButton } from './ui/DownloadButton'
import { RollingText } from './ui/RollingText'
import { ScrollButton } from './ui/ScrollButton'
import { TechTextWordmark } from './ui/tech-text/TechTextWordmark'
import '../styles/home-footer.css'

const Lanyard = lazy(() => import('./Lanyard'))

const contactEmail = 'zhangkaiyue512@163.com'

export function HomeFooter({ portfolio = false, backToTopRef, onBackToTop }: {
  portfolio?: boolean
  backToTopRef: Ref<HTMLButtonElement>
  onBackToTop: () => void
}) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [qrOpen, setQrOpen] = useState(false)
  const qrTriggerRef = useRef<HTMLButtonElement>(null)
  const qrCloseRef = useRef<HTMLButtonElement>(null)
  const lastLanyardInteractRef = useRef(0)

  useEffect(() => {
    if (!qrOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    qrCloseRef.current?.focus({ preventScroll: true })
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setQrOpen(false)
        qrTriggerRef.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [qrOpen])

  const closeQr = () => {
    setQrOpen(false)
    qrTriggerRef.current?.focus({ preventScroll: true })
  }

  return (
    <footer id="contact" className={portfolio ? 'home-footer home-footer--portfolio' : 'home-footer'} lang="zh-CN">
      <div className="home-footer__inner">
        <div className="home-footer__markers" aria-hidden="true">
          <BrandCrosshair className="home-footer__crosshair" />
          <BrandCrosshair className="home-footer__crosshair" />
          <BrandCrosshair className="home-footer__crosshair" />
        </div>
        {portfolio && <h2 className="home-footer__contact-heading">联系我</h2>}

        <div className="home-footer__main">
          <div className="home-footer__brand">
            <div className="home-footer__headline-group">
              <p className="home-footer__status notranslate" translate="no">OPEN TO WORK  /  BEIJING</p>
              <p className="home-footer__tagline">
                把想法，变成看得见的
                <span className="home-footer__accent">
                  体验
                  <img src="/contact/underline.svg" alt="" aria-hidden="true" />
                </span>
                。
              </p>
            </div>

            <div className="home-footer__wordmarks notranslate" translate="no" aria-label="ZHANG KAI YUE">
              <TechTextWordmark className="home-footer__wordmark-zhang" src="/contact/wordmark-zhang.svg"
                text="ZHANG" color="var(--hf-blue)" />
              <TechTextWordmark className="home-footer__wordmark-kaiyue" src="/contact/wordmark-kaiyue.svg"
                text="KAI YUE" color="#fafafa" />
            </div>
          </div>

          <div className="home-footer__actions">
            <div className="home-footer__cards">
              <section className="home-footer__card">
                <p className="home-footer__card-label notranslate" translate="no">[01] EMAIL / 邮箱</p>
                <h3>邮箱</h3>
                <p className="home-footer__card-desc notranslate" translate="no">{contactEmail}</p>
                <CopyButton
                  value={contactEmail}
                  idleLabel="点击复制"
                  copiedLabel="已复制"
                  errorLabel="复制失败"
                  ariaLabel="复制邮箱：点击复制"
                  className="home-footer__text-btn"
                  onStatusChange={setCopyStatus}
                />
                <p className="home-footer__feedback" aria-live="polite">
                  {copyStatus === 'copied'
                    ? `已复制：${contactEmail}`
                    : copyStatus === 'error'
                      ? `复制失败，请手动复制邮箱：${contactEmail}`
                      : ''}
                </p>
              </section>

              <section className="home-footer__card">
                <p className="home-footer__card-label notranslate" translate="no">[02] WECHAT / 微信</p>
                <h3>微信</h3>
                <p className="home-footer__card-desc">扫一扫，让交流更直接</p>
                <button
                  ref={qrTriggerRef}
                  type="button"
                  className="home-footer__text-btn ui-button-trigger"
                  aria-haspopup="dialog"
                  aria-expanded={qrOpen}
                  onClick={() => setQrOpen(true)}
                >
                  <RollingText text="查看微信二维码" />
                  <small className="notranslate" translate="no">
                    <RollingText text="View QR code" />
                  </small>
                  <AnimatedArrow direction="up-right" size={16} />
                </button>
              </section>

              <section className="home-footer__card">
                <p className="home-footer__card-label notranslate" translate="no">[03] RÉSUMÉ / 简历</p>
                <h3>个人简历</h3>
                <p className="home-footer__card-desc">职业经历与专业能力</p>
                <DownloadButton
                  className="home-footer__resume-btn"
                  href={resumeDownload.url}
                  downloadName={resumeDownload.filename}
                  label="下载 PDF"
                  ariaLabel="下载 PDF"
                  iconVariant="footer"
                  iconSize={18}
                />
              </section>
            </div>

            <Link className="home-footer__portfolio-cta ui-button-trigger" to={portfolio ? '/' : '/portfolio'}>
              <img className="home-footer__portfolio-bg" src="/contact/portfolio-cta-bg.webp" alt="" loading="lazy" decoding="async" aria-hidden="true" />
              <span className="home-footer__ring home-footer__ring--outer" aria-hidden="true" />
              <span className="home-footer__ring home-footer__ring--inner" aria-hidden="true" />
              <span className="home-footer__portfolio-label">
                <RollingText text={portfolio ? '返回首页' : '浏览完整作品集'} />
                <AnimatedArrow direction="up-right" size={32} />
              </span>
            </Link>
          </div>
        </div>

        <div className="home-footer__bottom">
          <div className="home-footer__divider" aria-hidden="true" />
          <div className="home-footer__bar">
            <p className="home-footer__motto">把想法，变成看得见的体验。</p>
            <p className="home-footer__copyright notranslate" translate="no">© 2026 zhang kaiyue</p>
            <ScrollButton
              direction="up"
              label="BACK TO TOP"
              ringed
              iconSize={24}
              arrowEffect="lift"
              className="home-footer__top notranslate"
              translate="no"
              buttonRef={backToTopRef}
              onClick={onBackToTop}
            />
          </div>
        </div>
      </div>

      {qrOpen && (
        <div
          className="wechat-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wechat-qr-title"
          lang="zh-CN"
        >
          <h2 id="wechat-qr-title" className="wechat-modal__sr-only">张凯越微信联系工牌</h2>
          <div
            className="wechat-modal__backdrop"
            onClick={() => {
              if (Date.now() - lastLanyardInteractRef.current < 320) return
              closeQr()
            }}
            aria-hidden="true"
          />
          <div className="wechat-modal__stage">
            <Suspense fallback={null}>
              <Lanyard
                initialSide="back"
                onInteract={() => {
                  lastLanyardInteractRef.current = Date.now()
                }}
              />
            </Suspense>
          </div>
          <button
            ref={qrCloseRef}
            type="button"
            className="wechat-modal__close"
            aria-label="关闭微信二维码"
            onClick={closeQr}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <p className="wechat-modal__caption">微信扫一扫添加好友（请备注来意） · 点击翻转 / 拖拽摆动</p>
        </div>
      )}
    </footer>
  )
}
