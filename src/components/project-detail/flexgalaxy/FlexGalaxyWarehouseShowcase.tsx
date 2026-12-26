import React, {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Spin from "@arco-design/web-react/es/Spin";
import "@arco-design/web-react/es/Spin/style/css";
import {
  ORDER_KPI_CARDS,
  ORDER_TABLE_ROWS,
  WAREHOUSE_DATA,
  type WarehouseDashboardData,
  type WarehouseId,
} from "./flexgalaxyData";
import { createPortal } from "react-dom";
import { warehouseFirstFrame } from "../galleryFirstFrames";
import { GalleryArtworkLoading } from "../GalleryArtworkLoading";
import { FlexGalaxyInteractionGuide, SiteContextInlineDock } from "./FlexGalaxyInteractionGuide";
import "./flexgalaxy-hotspot.css";
import "./flexgalaxy.css";

export type ScreenMode = "screen1" | "screen2";
export type ActiveProductView = "orders" | "workbench";
export type SwitchPhase = "idle" | "loading";

export interface FlexGalaxyShowcaseState {
  screenMode: ScreenMode;
  activeView: ActiveProductView;
  activeWarehouse: WarehouseId;
  phase: SwitchPhase;
  dropdownOpen: boolean;
}

export interface FlexGalaxyShowcaseHandle {
  resetToInitial: () => void;
  switchToWarehouse: (target: WarehouseId) => void;
}

export interface FlexGalaxyWarehouseShowcaseProps {
  className?: string;
  withGuide?: boolean;
  onStateChange?: (state: FlexGalaxyShowcaseState) => void;
}

const siteContextArtwork = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/site-context`;
const LOADING_DURATION_MS = 800;
const TOAST_DURATION_MS = 2000;
const COUNTING_DURATION_MS = 960;
const HOTSPOT_DURATION_MS = 920;
const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FRAME_PULLBACK_MS = 460; // Keep in sync with .fg-device-frame.
const mediaRoot = `${import.meta.env.BASE_URL}images/flexgalaxy/`;
const ordersSlice = mediaRoot + "kf1-orders-no-chevron.webp";
const orderIcons = mediaRoot + "orders/";
// Assign after attachment. Older WebKit can request a detached React image again on insertion.
function attachPlate(image: HTMLImageElement | null) {
  const src = image?.dataset.plate;
  if (image && src && image.getAttribute("src") !== src) image.src = src;
}
const compactPlate = `${siteContextArtwork}/backplate-keynote-1920.webp`;
const hdPlate = `${siteContextArtwork}/backplate-keynote-hd.webp`;
const durationColors = { gray: "#86909c", blue: "#165dff", green: "#00b42a" };

const dashboardMedia = {
  sanlitun: ["wb-sanlitun.png", "wb-sanlitun-nav-no-chevron.webp", "task-sanlitun-figma.png", "rank-sanlitun-figma.png"],
  shanghai: ["wb-shanghai-lossless.webp", "wb-shanghai-nav-no-chevron.webp", "rank-medal-1-display.webp", "rank-avatar-1.png"],
} as const;
// CSS background images do not expose a ready event. Decode the actual destination
// sources on demand before replacing the current frame, including on older Safari.
const dashboardCache = new Map<WarehouseId, Promise<HTMLImageElement[]>>();
function prepareDashboard(warehouse: WarehouseId) {
  const cached = dashboardCache.get(warehouse);
  if (cached) return cached;
  const ready = Promise.all(dashboardMedia[warehouse].map(file => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    // Do not reject a valid slow transfer while the browser still has it pending.
    // Each presentation already invalidates its own switch generation on close/replay.
    function finish(ok: boolean) {
      image.onload = image.onerror = null;
      if (ok) resolve(image); else reject(new Error("Dashboard image unavailable"));
    }
    image.onerror = () => finish(false);
    image.onload = () => {
      if (typeof image.decode !== "function") { finish(image.naturalWidth > 0); return; }
      image.decode().then(() => finish(true), () => finish(false));
    };
    image.src = mediaRoot + file;
  })));
  dashboardCache.set(warehouse, ready);
  void ready.catch(() => { if (dashboardCache.get(warehouse) === ready) dashboardCache.delete(warehouse); });
  return ready;
}

// Start each card only after its predecessor is visibly fading in. A slow
// Safari first paint (or a stalled frame later on) cannot catch up in a burst.
const CARD_PAINT_THRESHOLD = 0.12;
const CARD_VISIBLE_GAP_MS = 65;
function useWorkbenchCardEntrance(run: number, reducedMotion: boolean | null) {
  const canvasRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (run === 0 || reducedMotion || !canvas) return;
    const cards = Array.from(canvas.querySelectorAll<HTMLElement>("[data-fg-reveal-order]"));
    if (!cards.length) return;

    // Layout effect resets attributes before the browser can paint a replay.
    for (const card of cards) card.removeAttribute("data-fg-card-shown");
    let position = 0;
    let visibleSince: number | null = null;
    let frameId = window.requestAnimationFrame(() => {
      // Give the mounted canvas an initial paint before introducing any card.
      frameId = window.requestAnimationFrame(showNext);
    });

    function showNext() {
      cards[position].setAttribute("data-fg-card-shown", "");
      visibleSince = null;
      if (position < cards.length - 1) frameId = window.requestAnimationFrame(observe);
    }

    function observe(now: number) {
      const opacity = Number(window.getComputedStyle(cards[position]).opacity);
      if (opacity >= CARD_PAINT_THRESHOLD) {
        if (visibleSince === null) visibleSince = now;
        if (now - visibleSince >= CARD_VISIBLE_GAP_MS) {
          position += 1;
          showNext();
          return;
        }
      }
      frameId = window.requestAnimationFrame(observe);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      for (const card of cards) card.removeAttribute("data-fg-card-shown");
    };
  }, [run, reducedMotion]);
  return canvasRef;
}

function useCountUp(
  target: number,
  triggerKey: number,
  options: { delayMs?: number; durationMs?: number; decimals?: number } = {}
): string {
  const { delayMs = 0, durationMs = 820, decimals = 0 } = options;
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState<number>(target);

  useEffect(() => {
    if (triggerKey === 0 || shouldReduceMotion) {
      setValue(target);
      return;
    }

    setValue(0);
    let rafId = 0;
    let startTime: number | null = null;

    const timerId = window.setTimeout(() => {
      const tick = (now: number) => {
        if (startTime === null) startTime = now;
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(target * eased);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setValue(target);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, triggerKey, delayMs, durationMs, shouldReduceMotion]);

  if (decimals > 0) {
    return value.toFixed(decimals);
  }
  return Math.round(value).toLocaleString("en-US");
}

const srOnlyStyle: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

/* The orders canvas has one renderer. The original crop supplies only the sidebar and top bar. */
const OrderDataFallbackView: React.FC<{ data: WarehouseDashboardData }> = ({
  data,
}) => {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
      <header className="fg-topbar">
        <div className="fg-topbar-left">
          <div className="fg-brand-lockup">
            <div className="fg-brand-icon">
              <img src="/images/flexgalaxy/fg-logo-bg.svg" alt="" className="fg-brand-icon-layer" />
              <img src="/images/flexgalaxy/fg-logo-mark.svg" alt="" className="fg-brand-icon-layer" />
            </div>
            <img src="/images/flexgalaxy/fg-wordmark.svg" alt="FlexGalaxy.AI" className="fg-brand-wordmark" />
          </div>
          <div className="fg-site-trigger" style={{ pointerEvents: "none" }}>
            <span className="fg-site-trigger-left">
              <img src="/images/flexgalaxy/icon-warehouse.svg" alt="" className="fg-site-trigger-icon" />
              <span className="fg-site-trigger-name">{data.name}</span>
            </span>
          </div>
        </div>
        <div className="fg-topbar-right">
          <div className="fg-ai-pill">
            <img src="/images/flexgalaxy/icon-ai-robot.png" alt="" />
            <span>AI 助手</span>
          </div>
          <div className="fg-tb-divider" />
          <div className="fg-user-lockup">
            <img src="/images/flexgalaxy/avatar-admin.png" alt="王大五-Tian" className="fg-user-avatar" />
            <div className="fg-user-meta">
              <span className="fg-user-name">王大五-Tian</span>
              <span className="fg-user-role">管理员</span>
            </div>
          </div>
        </div>
      </header>

      <div className="fg-body-shell">
        {/* The original Figma screen already contains the complete sidebar.
            Reserve its width for the fallback orders content without drawing it again. */}
        <div className="fg-sidebar fg-orders-sidebar" aria-hidden="true">
          <img src={ordersSlice} alt="" width={1113} height={768} data-fg-first-paint />
        </div>

        <div className="fg-order-main" data-testid="fg-orders-view">
          <div className="fg-order-breadcrumb">
            <span>场地管理</span>
            <span style={{ color: "#c9cdd4" }}>/</span>
            <span style={{ color: "#1d2129", fontWeight: 500 }}>订单数据</span>
          </div>
          <div className="fg-order-summary-card">
            <div className="fg-order-summary-head">
              <div className="fg-order-title-group">
                <span className="fg-order-title">订单数据</span>
                <span className="fg-order-subtitle">{data.name} · 最近 7 天</span>
              </div>
              <div className="fg-order-btn-group">
                <span className="fg-order-btn-primary">
                  <span>上传订单</span>
                  <img src="/images/flexgalaxy/order-upload.svg" alt="" width={16} height={16} />
                </span>
                <span className="fg-order-btn-secondary">
                  <span>下载模板</span>
                  <img src="/images/flexgalaxy/order-download.svg" alt="" width={16} height={16} />
                </span>
                <span className="fg-order-btn-icon">⋮</span>
              </div>
            </div>
            <div className="fg-order-kpi-row">
              {ORDER_KPI_CARDS.map((card) => (
                <div key={card.label} className="fg-order-kpi-card">
                  <img src="/images/flexgalaxy/order-kpi-bg-mark.svg" alt="" className="fg-order-kpi-mark" />
                  <div className="fg-order-kpi-meta">
                    <div className="fg-order-kpi-label">{card.label}</div>
                    <div className="fg-order-kpi-val">{card.value}</div>
                    <div className="fg-order-kpi-sub">{card.sub}</div>
                  </div>
                  <img src={card.icon} alt="" className="fg-order-kpi-icon" />
                </div>
              ))}
            </div>
          </div>
          <div className="fg-order-table-card">
            <div className="fg-order-seg-tabs">
              <span className="fg-order-seg-tab is-active">拣货</span>
              <span className="fg-order-seg-tab">上架</span>
            </div>
            <div className="fg-order-filter-row" aria-hidden="true">
              <span className="fg-order-filter-inputs">
                <span className="fg-order-search-box">搜索订单名称/订单/波次<img src={orderIcons + "search.svg"} alt="" data-fg-first-paint /></span>
                <span className="fg-order-filter-btn"><img src={orderIcons + "filter.svg"} alt="" data-fg-first-paint />筛选条件</span>
              </span>
              <span className="fg-order-tools">
                <span className="fg-order-tools-options">
                  {["list", "grid", "spacing"].map(icon => <span key={icon} data-active={icon === "list" || undefined}>
                    <img src={orderIcons + icon + ".svg"} alt="" fetchPriority="low" decoding="async" />
                  </span>)}
                </span>
                <img src={orderIcons + "divider.svg"} alt="" fetchPriority="low" decoding="async" />
                <img src={orderIcons + "refresh.svg"} alt="" fetchPriority="low" decoding="async" />
                <img src={orderIcons + "settings.svg"} alt="" fetchPriority="low" decoding="async" />
              </span>
            </div>
            <table className="fg-order-table">
              <colgroup>{[38, 38, 90, 220, 130, 100, 170, 110, 208, 96].map((width, i) => <col key={i} style={{ width }} />)}</colgroup>
              <thead><tr>
                <th scope="col" aria-label="选择"><span aria-hidden="true" className="fg-order-checkbox" /></th>
                <th scope="col" aria-label="优先级" />
                {["订单号", "订单名称", "波次号", "状态", "开始时间", "耗时", "进度", "操作"].map(label => <th key={label} scope="col">{label}
                  {(label === "开始时间" || label === "耗时" || label === "进度") && <span className="fg-order-sort" aria-hidden="true" />}
                </th>)}
              </tr></thead>
              <tbody>
                {ORDER_TABLE_ROWS.map((row, index) => (
                  <tr key={row.orderNo}>
                    <td><span aria-hidden="true" className="fg-order-checkbox" /></td>
                    <td><span className={`fg-order-prio is-${row.priority.toLowerCase()}`}>{row.priority}</span></td>
                    <td><span className="fg-order-link">{row.orderNo}</span></td>
                    <td>{row.customer}</td>
                    <td><span className={row.waveNo !== "-" ? "fg-order-link" : undefined}>{row.waveNo}</span></td>
                    <td><span className={`fg-order-status-tag is-${{ "未开始": "idle", "作业中": "running", "已完成": "done", "缺货": "short" }[row.status]}`}>{row.status}</span></td>
                    <td>{row.startTime}</td>
                    <td><span className="fg-order-duration" style={{ color: row.durationDot === "gray" ? "#1d2129" : durationColors[row.durationDot] }}>
                      <span className="fg-order-duration-dot" style={{ background: durationColors[row.durationDot] }} />
                      <span>{row.duration}</span>
                    </span></td>
                    <td><span className="fg-order-progress-wrap">
                      <span className="fg-order-progress-track" aria-hidden="true">
                        {[25, 50, 75, 100].map(mark => <span className="fg-order-progress-fill" key={mark}
                          style={{ backgroundColor: mark > row.progress ? undefined : row.status === "缺货" ? "#f53f3f" : durationColors[row.durationDot] }} />)}
                      </span>
                      <span>{row.progress}%</span>
                    </span></td>
                    <td><span className="fg-order-actions">
                      <span>详情</span><img src={orderIcons + "divider.svg"} alt="" fetchPriority="low" decoding="async" /><span data-disabled={index >= 5 || undefined}>补发</span>
                    </span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="fg-order-pagebar" aria-label="原型分页">
              <span>共计 500 条</span>
              <span className="fg-order-pagebar-controls" aria-hidden="true">
                <span className="fg-order-page-buttons">
                  <span className="fg-order-page-button"><img src={orderIcons + "previous-disabled.svg"} alt="" fetchPriority="low" decoding="async" /></span>
                  {["1", "•••", "4", "5", "6", "7", "•••", "50"].map((page, index) => <span key={index}
                    className="fg-order-page-button" data-active={page === "1" || undefined} data-dots={page === "•••" || undefined}>{page}</span>)}
                  <span className="fg-order-page-button"><img src={orderIcons + "previous-active.svg"} alt="" fetchPriority="low" decoding="async" className="fg-order-page-next" /></span>
                </span>
                <span className="fg-order-page-size">10条/页<img src={orderIcons + "page-size.svg"} alt="" fetchPriority="low" decoding="async" /></span>
                <span className="fg-order-page-jump">前往<span /></span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Navbar Slice Above Dropdown Panel (z-index: 41 > dropdown 35) */}
      <div className="fg-kf1-nav-slice" aria-hidden="true">
        <img src={ordersSlice} alt="" width={1113} height={768} data-fg-first-paint />
      </div>
    </div>
  );
};

interface WorkbenchLayerProps {
  data: WarehouseDashboardData;
  activeWarehouse: WarehouseId;
  revealRunId: number;
  isCounting: boolean;
}

const PixelExactWorkbenchView: React.FC<WorkbenchLayerProps> = ({
  data,
  activeWarehouse,
  revealRunId,
  isCounting,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useWorkbenchCardEntrance(revealRunId, shouldReduceMotion);
  const media = dashboardMedia[activeWarehouse];
  const wbImg = mediaRoot + media[0];
  const navImg = mediaRoot + media[1];

  const kpiRateStr = useCountUp(data.kpiRate.rate, revealRunId, {
    delayMs: 40,
    durationMs: 840,
    decimals: 1,
  });
  const kpiBacklogStr = useCountUp(data.kpiBacklog.backlog, revealRunId, {
    delayMs: 100,
    durationMs: 820,
  });
  const kpiOnlineStr = useCountUp(data.kpiDevice.online, revealRunId, {
    delayMs: 160,
    durationMs: 800,
  });
  const taskAllStr = useCountUp(data.taskSummary.all, revealRunId, {
    delayMs: 300,
    durationMs: 620,
  });
  const taskRunStr = useCountUp(data.taskSummary.running, revealRunId, {
    delayMs: 310,
    durationMs: 610,
  });
  const taskWarnStr = useCountUp(data.taskSummary.warning, revealRunId, {
    delayMs: 320,
    durationMs: 600,
  });
  const taskErrStr = useCountUp(data.taskSummary.error, revealRunId, {
    delayMs: 330,
    durationMs: 590,
  });

  // Keep DOM order in the physical reading order, independent of the asset mix.
  const cardOrder = (order: number) => ({ "data-fg-reveal-order": order });

  return (
    <div ref={canvasRef} className="fg-wb-canvas" data-testid="fg-workbench-view"
      data-fg-reveal={revealRunId > 0 && !shouldReduceMotion ? "ordered" : undefined}>
      {/* Pixel-Exact Static Top Nav, Left Sidebar, and Breadcrumb/Scope Header */}
      <div
        className="fg-wb-static-nav"
        style={{ backgroundImage: `url(${navImg})` }}
      />
      <div
        className="fg-wb-static-sidebar"
        style={{ backgroundImage: `url(${wbImg})` }}
      />
      <div className="fg-wb-sidebar-ext">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#86909c" strokeWidth="1.4" aria-hidden="true">
          <path d="M3 4h10M3 8h7M3 12h10" strokeLinecap="round" />
        </svg>
      </div>
      <div
        className="fg-wb-static-header"
        style={{ backgroundImage: `url(${wbImg})` }}
      />

      {/* Card 1: KPI 1 */}
      <motion.div
        key={`kpi1-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 188,
          top: 120,
          width: 285,
          height: 124,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-188px -120px",
        }}
        {...cardOrder(1)}
      >
        {isCounting && !shouldReduceMotion ? (
          <span
            className="fg-wb-count-patch"
            data-testid="fg-kpi-rate"
            style={{
              left: 16,
              top: 43,
              width: 50,
              height: 24,
              background: "#fefefe",
              fontSize: 24,
            }}
          >
            {kpiRateStr}
          </span>
        ) : (
          <span data-testid="fg-kpi-rate" style={srOnlyStyle}>
            {data.kpiRate.rate.toFixed(1)}
          </span>
        )}
      </motion.div>

      {/* Card 2: KPI 2 */}
      <motion.div
        key={`kpi2-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 484.7,
          top: 120,
          width: 285,
          height: 124,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-484.7px -120px",
        }}
        {...cardOrder(2)}
      >
        {isCounting && !shouldReduceMotion ? (
          <span
            className="fg-wb-count-patch"
            data-testid="fg-kpi-backlog"
            style={{
              left: 16,
              top: 43,
              width: 44,
              height: 24,
              background: "#ffffff",
              fontSize: 24,
            }}
          >
            {kpiBacklogStr}
          </span>
        ) : (
          <span data-testid="fg-kpi-backlog" style={srOnlyStyle}>
            {data.kpiBacklog.backlog}
          </span>
        )}
      </motion.div>

      {/* Card 3: KPI 3 */}
      <motion.div
        key={`kpi3-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 781.3,
          top: 120,
          width: 285,
          height: 124,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-781.3px -120px",
        }}
        {...cardOrder(3)}
      >
        {isCounting && !shouldReduceMotion ? (
          <span
            className="fg-wb-count-patch"
            data-testid="fg-kpi-device"
            style={{
              left: 16,
              top: 43,
              width: 32,
              height: 24,
              background: "#fefefe",
              fontSize: 24,
            }}
          >
            {kpiOnlineStr}
          </span>
        ) : (
          <span data-testid="fg-kpi-device" style={srOnlyStyle}>
            {data.kpiDevice.online}
          </span>
        )}
      </motion.div>

      {/* Card 4: 通知公告 (Pixel-Exact Figma Icy-Blue Gradient + Red Dot + Gradient New Badges) */}
      <motion.div
        key={`notices-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 1082,
          top: 120,
          width: 338,
          height: 282,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-1082px -120px",
        }}
        {...cardOrder(4)}
      />

      {/* Card 5: 作业完成趋势 (Card Stagger + Left-to-Right Curve Reveal) */}
      <motion.div
        key={`chart1-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 188,
          top: 260,
          width: 431,
          height: 235,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-188px -260px",
        }}
        {...cardOrder(5)}
      >
        {isCounting && revealRunId > 0 && !shouldReduceMotion && (
          <>
            <div
              style={{
                position: "absolute",
                left: 48,
                top: 50,
                width: 366,
                height: 125,
                background: "#ffffff",
              }}
            />
            <motion.div
              className="fg-wb-chart-sweep"
              style={{
                backgroundImage: `url(${wbImg})`,
                backgroundPosition: "-236px -310px",
              }}
              initial={{ clipPath: "inset(0 100% 0 0)" }}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ delay: 0.18, duration: 0.74, ease: CARD_EASE }}
            />
          </>
        )}
      </motion.div>

      {/* Card 6: 未完成任务变化 (Card Stagger + Left-to-Right Curve Reveal) */}
      <motion.div
        key={`chart2-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 635,
          top: 260,
          width: 431,
          height: 235,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-635px -260px",
        }}
        {...cardOrder(6)}
      >
        {isCounting && revealRunId > 0 && !shouldReduceMotion && (
          <>
            <div
              style={{
                position: "absolute",
                left: 48,
                top: 50,
                width: 366,
                height: 125,
                background: "#ffffff",
              }}
            />
            <motion.div
              className="fg-wb-chart-sweep"
              style={{
                backgroundImage: `url(${wbImg})`,
                backgroundPosition: "-683px -310px",
              }}
              initial={{ clipPath: "inset(0 100% 0 0)" }}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ delay: 0.24, duration: 0.72, ease: CARD_EASE }}
            />
          </>
        )}
      </motion.div>

      {/* Card 7: 待处理事项 (Pixel-Exact Figma Short Title Bars + Gray Category Chips + Dividers) */}
      <motion.div
        key={`todos-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={{
          left: 1082,
          top: 418,
          width: 338,
          height: 443,
          backgroundImage: `url(${wbImg})`,
          backgroundPosition: "-1082px -418px",
        }}
        {...cardOrder(7)}
      />

      {/* Card 8: 任务执行监控 (Sanlitun: Figma slice; Shanghai: unified live card) */}
      <motion.div
        key={`taskmon-${activeWarehouse}-${revealRunId}`}
        className="fg-wb-card-slice"
        style={
          activeWarehouse === "sanlitun"
            ? {
                left: 188,
                top: 511,
                width: 878,
                height: 483,
                backgroundColor: "#ffffff",
                backgroundImage: `url(${mediaRoot}${media[2]})`,
                backgroundSize: "878px auto",
                backgroundPosition: "0 0",
              }
            : {
                left: 188,
                top: 511,
                width: 878,
                height: 483,
                backgroundColor: "#ffffff",
              }
        }
        {...cardOrder(8)}
      >
        {activeWarehouse === "sanlitun" && isCounting && !shouldReduceMotion && (
          <>
            <span
              className="fg-wb-count-patch"
              style={{ left: 36, top: 147, width: 28, height: 22, background: "#f2f6ff", fontSize: 24 }}
            >
              {taskAllStr}
            </span>
            <span
              className="fg-wb-count-patch"
              style={{ left: 249, top: 147, width: 28, height: 22, background: "#f8f9fc", fontSize: 24 }}
            >
              {taskRunStr}
            </span>
            <span
              className="fg-wb-count-patch"
              style={{ left: 461, top: 147, width: 24, height: 22, background: "#f8f9fc", fontSize: 24 }}
            >
              {taskWarnStr}
            </span>
            <span
              className="fg-wb-count-patch"
              style={{ left: 673, top: 147, width: 24, height: 22, background: "#f8f9fc", fontSize: 24 }}
            >
              {taskErrStr}
            </span>
          </>
        )}

        {activeWarehouse === "shanghai" && (
          <section className="fg-wb-task-panel" aria-label="任务执行监控">
            <div className="fg-wb-task-title">
              <strong>任务执行监控</strong>
              <span>进入任务中心 ›</span>
            </div>
            <div className="fg-wb-task-tabs">
              {["拣选作业", "上架作业", "库存移库", "退货作业", "到货入库"].map((label, index) => (
                <span key={label} data-active={index === 0}>
                  <span aria-hidden="true">{["↓", "↑", "⇄", "◇", "▣"][index]}</span>{label}
                  {index < 3 && <i aria-hidden="true" />}
                </span>
              ))}
            </div>
            <div className="fg-wb-task-stats">
              {[
                { label: "全部任务", value: taskAllStr, color: "#165dff", path: "M5 8h10M5 12h10" },
                { label: "执行中", value: taskRunStr, color: "#00b42a", path: "M10 6v4l3 1M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z" },
                { label: "超时预警", value: taskWarnStr, color: "#ff7d00", path: "M10 6v4l3 2M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z" },
                { label: "异常", value: taskErrStr, color: "#f53f3f", path: "M10 4l6 11H4Zm0 4v3m0 2v.1" },
              ].map(({ label, value, color, path }, index) => (
                <div key={label} data-active={index === 0}>
                  <span>{label}</span><strong>{value}</strong>
                  <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" style={{ backgroundColor: color }}>
                    <path d={path} fill="none" stroke="white" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              ))}
            </div>
            <div className="fg-wb-task-ext-rows">
              <div className="fg-wb-task-ext-row fg-wb-task-head">
                {["任务编号", "业务类型", "通道", "关联设备", "耗时", "状态", ""].map(label => <div key={label} className="fg-wb-task-ext-cell">{label}</div>)}
              </div>
              {data.taskRows.map((row) => (
              <div key={row.id} className="fg-wb-task-ext-row" data-danger={row.statusType === "danger"}>
                <div className="fg-wb-task-ext-cell" style={{ color: "#165dff" }}>
                  <span className="fg-wb-task-ext-bar" />
                  <span>{row.id}</span>
                </div>
                <div className="fg-wb-task-ext-cell">{row.type}</div>
                <div className="fg-wb-task-ext-cell">{row.aisle}</div>
                <div className="fg-wb-task-ext-cell">{row.device}</div>
                <div className="fg-wb-task-ext-cell" data-warning={row.durationWarn || undefined}>{row.duration}</div>
                <div className="fg-wb-task-ext-cell">
                  <span className="fg-wb-task-ext-dot" />
                  <span>{row.status}</span>
                </div>
                <div className="fg-wb-task-ext-action" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                    <circle cx="7" cy="3" r="1.15" />
                    <circle cx="7" cy="7" r="1.15" />
                    <circle cx="7" cy="11" r="1.15" />
                  </svg>
                </div>
              </div>
              ))}
            </div>
          </section>
        )}
      </motion.div>

      {/* Card 9: 员工绩效排行 (Sanlitun: Unclipped Figma Slice; Shanghai: Matching Density & Style) */}
      {activeWarehouse === "sanlitun" ? (
        <motion.div
          key={`rank-${activeWarehouse}-${revealRunId}`}
          className="fg-wb-card-slice"
          style={{
            left: 1082,
            top: 877,
            width: 338,
            height: 117,
            backgroundColor: "#ffffff",
            backgroundImage: `url(${mediaRoot}${media[3]})`,
            backgroundSize: "338px auto",
            backgroundPosition: "0 0",
          }}
          {...cardOrder(9)}
        />
      ) : (
        <motion.div
          key={`rank-${activeWarehouse}-${revealRunId}`}
          className="fg-wb-ranking-shanghai"
          {...cardOrder(9)}
        >
          <div className="fg-panel-header">
            <div className="fg-panel-title-wrap">
              <span className="fg-panel-bar" />
              <span className="fg-panel-title">员工绩效排行</span>
            </div>
          </div>
          <div className="fg-rank-row">
            <div className="fg-rank-left">
              <img src={mediaRoot + media[2]} alt="第1名" className="fg-rank-medal" />
              <img src={mediaRoot + media[3]} alt={data.ranking.name} className="fg-rank-avatar" />
              <div>
                <div className="fg-rank-name">{data.ranking.name}</div>
                <div className="fg-rank-acc">{data.ranking.accuracy}</div>
              </div>
            </div>
            <div className="fg-rank-score">
              {data.ranking.count}{" "}
              <span style={{ fontSize: 12, color: "#86909c", fontWeight: 400 }}>件</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export const FlexGalaxyWarehouseShowcase = forwardRef<
  FlexGalaxyShowcaseHandle,
  FlexGalaxyWarehouseShowcaseProps
>(({ className, withGuide = false, onStateChange }, ref) => {
  const inlineGuideDock = useContext(SiteContextInlineDock);
  const stageShellRef = useRef<HTMLDivElement | null>(null);
  const warehouseTriggerRef = useRef<HTMLButtonElement>(null);
  const [stageScale, setStageScale] = useState(0);
  const [firstFrame, setFirstFrame] = useState<"pending" | "stalled" | "ready" | "error">("pending");
  const [firstFrameAttempt, setFirstFrameAttempt] = useState(0);
  const [showDecor, setShowDecor] = useState(false);
  const stageReady = stageScale > 0 && firstFrame === "ready";
  // Keep the interactive 1920 canvas usable even if the 2x preview fails.
  const [useHd] = useState(() => withGuide || window.matchMedia("(min-width: 1200px)").matches);
  const [hdReady, setHdReady] = useState(false);

  const [screenMode, setScreenMode] = useState<ScreenMode>("screen1");
  const [activeView, setActiveView] = useState<ActiveProductView>("orders");
  const [activeWarehouse, setActiveWarehouse] = useState<WarehouseId>("sanlitun");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(true);
  const [phase, setPhase] = useState<SwitchPhase>("idle");
  const [toastText, setToastText] = useState<string | null>(null);
  const [revealRunId, setRevealRunId] = useState<number>(0);
  const [isCounting, setIsCounting] = useState<boolean>(false);
  const [hotspotFlashId, setHotspotFlashId] = useState<number>(0);

  const switchGeneration = useRef(0);
  const [switchError, setSwitchError] = useState(false);
  const loadingTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const countingTimerRef = useRef<number | null>(null);
  const hotspotTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const clearAllTimers = useCallback(() => {
    switchGeneration.current += 1;
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (countingTimerRef.current !== null) {
      window.clearTimeout(countingTimerRef.current);
      countingTimerRef.current = null;
    }
    if (hotspotTimerRef.current !== null) {
      window.clearTimeout(hotspotTimerRef.current);
      hotspotTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  useEffect(() => {
    onStateChange?.({
      screenMode,
      activeView,
      activeWarehouse,
      phase,
      dropdownOpen,
    });
  }, [screenMode, activeView, activeWarehouse, phase, dropdownOpen, onStateChange]);

  useLayoutEffect(() => {
    const stage = stageShellRef.current;
    if (!stage) return;
    const updateScale = () => {
      // clientWidth is untransformed during the gallery's opening motion.
      // Bound against the host and the viewport for old iOS provisional layout.
      const width = Math.min(stage.clientWidth, stage.parentElement?.clientWidth || stage.clientWidth, window.innerWidth);
      if (width > 0) setStageScale(width / 1920);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(stage);
    window.addEventListener("resize", updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  useEffect(() => {
    const stage = stageShellRef.current;
    if (!stage) return;
    const sources = Array.from(stage.querySelectorAll<HTMLImageElement>("img[data-fg-first-paint]"));
    if (!sources.length) return;
    let cancelled = false;
    let frame = 0;
    const removeListeners: Array<() => void> = [];
    const readinessTimeout = window.setTimeout(() => {
      // A slow download is not a failed image. Allow manual retry but keep
      // the live load/decode observers so the initial attempt can recover.
      if (!cancelled) setFirstFrame("stalled");
    }, 15000);

    const readiness = sources.map(image => new Promise<void>((resolve, reject) => {
      const failed = () => reject(new Error("First-frame image unavailable"));
      const loaded = () => {
        if (typeof image.decode !== "function") { if (image.naturalWidth) resolve(); else failed(); return; }
        image.decode().then(resolve, () => { if (image.naturalWidth) resolve(); else failed(); });
      };
      if (image.complete) { if (image.naturalWidth) loaded(); else failed(); }
      else {
        image.addEventListener("load", loaded, { once: true });
        image.addEventListener("error", failed, { once: true });
        removeListeners.push(() => { image.removeEventListener("load", loaded); image.removeEventListener("error", failed); });
      }
    }));
    void Promise.all(readiness).then(() => {
      if (cancelled) return;
      window.clearTimeout(readinessTimeout);
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => { if (!cancelled) setFirstFrame("ready"); });
      });
    }, () => {
      if (cancelled) return;
      window.clearTimeout(readinessTimeout);
      setFirstFrame("error");
    });
    return () => {
      cancelled = true;
      window.clearTimeout(readinessTimeout);
      window.cancelAnimationFrame(frame);
      for (const unlisten of removeListeners) unlisten();
    };
  }, [firstFrameAttempt]);

  useEffect(() => {
    if (!dropdownOpen || phase !== "idle") return;
    const stage = stageShellRef.current;
    const handlePointerOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !stage?.contains(event.target)) return;
      if (!event.target.closest("[data-fg-warehouse-selector]")) setDropdownOpen(false);
    };
    // Scope Escape to this visible demo; do not consume the gallery's shortcuts.
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !stage) return;
      const bounds = stage.getBoundingClientRect();
      const focus = document.activeElement;
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight ||
          (focus && focus !== document.body && !stage.contains(focus))) return;
      event.preventDefault();
      setDropdownOpen(false);
      warehouseTriggerRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", handlePointerOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [dropdownOpen, phase]);

  const triggerHotspotHint = useCallback(() => {
    if (phase === "loading") return;
    setHotspotFlashId((id) => id + 1);
    if (hotspotTimerRef.current !== null) {
      window.clearTimeout(hotspotTimerRef.current);
    }
    hotspotTimerRef.current = window.setTimeout(() => {
      setHotspotFlashId(0);
      hotspotTimerRef.current = null;
    }, HOTSPOT_DURATION_MS);
  }, [phase]);

  const startWarehouseSwitch = useCallback(
    (target: WarehouseId) => {
      if (!stageReady || phase === "loading" || target === activeWarehouse) return;

      clearAllTimers();
      setHotspotFlashId(0);
      setToastText(null);
      setDropdownOpen(false);
      setPhase("loading");

      setSwitchError(false);
      const generation = switchGeneration.current;
      const started = performance.now();
      const pullbackMs = screenMode === "screen1" && !shouldReduceMotion ? FRAME_PULLBACK_MS : 0;
      const minLoaderMs = shouldReduceMotion ? 0 : LOADING_DURATION_MS - pullbackMs;
      const reveal = () => {
        if (generation !== switchGeneration.current) return;
        setActiveView("workbench");
        setActiveWarehouse(target);
        setPhase("idle");
        setIsCounting(true);
        setRevealRunId((id) => id + 1);
        setToastText(WAREHOUSE_DATA[target].toastText);
        countingTimerRef.current = window.setTimeout(() => setIsCounting(false), COUNTING_DURATION_MS);
        toastTimerRef.current = window.setTimeout(() => setToastText(null), TOAST_DURATION_MS);
        loadingTimerRef.current = null;
      };
      void prepareDashboard(target).then(() => {
        if (generation !== switchGeneration.current) return;
        loadingTimerRef.current = window.setTimeout(() => {
          if (generation !== switchGeneration.current) return;
          // Keep the old orders and its spinner in place while the frame pulls back.
          // Only then present the already-decoded destination and its success feedback.
          setScreenMode("screen2");
          if (pullbackMs) loadingTimerRef.current = window.setTimeout(reveal, pullbackMs);
          else reveal();
        }, Math.max(0, minLoaderMs - (performance.now() - started)));
      }, () => {
        if (generation !== switchGeneration.current) return;
        setSwitchError(true);
        setPhase("idle");
        setDropdownOpen(true);
        setToastText("工作台未能载入，请重试切换场地");
        toastTimerRef.current = window.setTimeout(() => setToastText(null), 5000);
      });
    },
    [activeWarehouse, clearAllTimers, phase, screenMode, shouldReduceMotion, stageReady]
  );

  const resetToInitial = useCallback(() => {
    clearAllTimers();
    setPhase("idle");
    setToastText(null);
    setHotspotFlashId(0);
    setIsCounting(false);
    setActiveWarehouse("sanlitun");
    setActiveView("orders");
    setRevealRunId(0);
    setScreenMode("screen1");
    setDropdownOpen(true);
  }, [clearAllTimers]);

  useImperativeHandle(
    ref,
    () => ({
      resetToInitial,
      switchToWarehouse: startWarehouseSwitch,
    }),
    [resetToInitial, startWarehouseSwitch]
  );

  const handleToggleDropdown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (phase === "loading") return;
      setHotspotFlashId(0);
      setDropdownOpen((prev) => !prev);
    },
    [phase]
  );

  const chooseGuideStep = (step: number) => {
    if (!stageReady) return;
    if (phase === "loading") return;
    if (step === 0) { setDropdownOpen(true); return; }
    if (step === 2 && activeView === "workbench") { setDropdownOpen(false); return; }
    startWarehouseSwitch(activeWarehouse === "sanlitun" ? "shanghai" : "sanlitun");
  };

  useEffect(() => {
    if (!stageReady || showDecor || phase !== "idle") return;
    // Don't occupy network slots with background decoration during an
    // immediate warehouse switch. The backplate already supplies the frame.
    const timer = window.setTimeout(() => setShowDecor(true), 1600);
    return () => window.clearTimeout(timer);
  }, [stageReady, showDecor, phase]);

  const currentData = WAREHOUSE_DATA[activeWarehouse];
  const oppositeWarehouse: WarehouseId =
    activeWarehouse === "sanlitun" ? "shanghai" : "sanlitun";

  const warmTarget = useCallback(() => {
    if (stageReady && phase === "idle") void prepareDashboard(oppositeWarehouse).catch(() => {});
  }, [stageReady, phase, oppositeWarehouse]);

  useEffect(() => {
    const stage = stageShellRef.current;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!stageReady || phase !== "idle" || activeView !== "orders" || !stage
      || connection?.saveData || /^(?:slow-)?2g$/.test(connection?.effectiveType ?? "")
      || typeof IntersectionObserver !== "function") return;
    let timer = 0;
    let idle = 0;
    const cancel = () => {
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
      idle = 0;
    };
    const viewport = new IntersectionObserver(([entry]) => {
      cancel();
      if (entry.intersectionRatio < .45) return;
      timer = window.setTimeout(() => {
        if (document.visibilityState === "hidden") return;
        const warmVisibleFrame = () => {
          const gallery = document.querySelector('.project-gallery__dialog[open]');
          if (!gallery || gallery.contains(stage)) warmTarget();
        };
        if (window.requestIdleCallback) idle = window.requestIdleCallback(warmVisibleFrame, { timeout: 1200 });
        else warmVisibleFrame();
      }, 950);
    }, { threshold: .45 });
    viewport.observe(stage);
    return () => { viewport.disconnect(); cancel(); };
  }, [stageReady, phase, activeView, warmTarget]);

  const dropdownSrc =
    activeWarehouse === "sanlitun"
      ? "/images/flexgalaxy/dropdown-sanlitun.webp"
      : "/images/flexgalaxy/dropdown-shanghai.webp";

  const guide = <FlexGalaxyInteractionGuide variant="site-context" pending={!stageReady}
    activeStep={phase === "loading" ? 1 : dropdownOpen ? 0 : activeView === "workbench" ? 2 : undefined}
    onSelectStep={chooseGuideStep} />;

  return (
    <>
    <section
      className={className ? `fg-showcase-wrap ${className}` : "fg-showcase-wrap"}
      aria-label="FlexGalaxy.AI 统一选仓交互展示"
    >
      <div ref={stageShellRef} className="fg-stage-shell"
        data-fg-stage-ready={stageReady ? "true" : undefined} aria-busy={firstFrame === "pending" || firstFrame === "stalled"}>
        {!stageReady && <GalleryArtworkLoading poster={warehouseFirstFrame} failed={firstFrame === "error"} />}
        {(firstFrame === "error" || firstFrame === "stalled") && <button type="button" className="fg-stage-retry" onClick={() => {
          setFirstFrame("pending");
          setShowDecor(false);
          setFirstFrameAttempt(count => count + 1);
        }}>重试加载</button>}
        <div
          key={firstFrameAttempt}
          className="fg-artboard"
          aria-hidden={!stageReady || undefined}
          style={{ transform: `scale(${stageScale})` }}
          onClick={triggerHotspotHint}
        >
          {/* Keep the original visual layers beneath the backplate, but do
              not request or wait for them until the interactive frame can paint. */}
          {stageReady && showDecor && <>
            <div className="fg-bg-pattern">
              <img src="/images/flexgalaxy/bg-pattern-display.webp" alt="" className="fg-bg-pattern-img" fetchPriority="low" decoding="async" />
              <div className="fg-bg-tint" />
            </div>
            <div className="fg-bg-glow-1" />
            <div className="fg-bg-glow-2" />
            <div className="fg-bg-glow-3" />
            <div className="fg-bg-topright">
              <img
                src="/images/flexgalaxy/bg-topright-1.webp"
                alt="" fetchPriority="low" decoding="async"
                style={{ width: 859, height: 268, marginLeft: 6, objectFit: "cover" }}
              />
              <img src="/images/flexgalaxy/bg-topright-2.webp" alt="" className="fg-bg-topright-2" fetchPriority="low" decoding="async" />
            </div>
          </>}
          {/* Reveal the decoded element itself. Reassigning its URL can fetch 2 MB twice on Safari. */}
          <img className="fg-p08-backplate" data-fg-first-paint fetchPriority="high" ref={attachPlate} data-plate={compactPlate}
            style={{ visibility: hdReady ? "hidden" : "visible" }}
            width={1920} height={1080} alt="" draggable={false} />
          {stageReady && useHd && (
            <img className="fg-p08-backplate" ref={attachPlate} data-plate={hdPlate} width={1920} height={1080} alt="" draggable={false}
              style={{ visibility: hdReady ? "visible" : "hidden" }}
              onLoad={({ currentTarget: image }) => {
                void image.decode().then(() => {
                  if (image.isConnected && image.naturalWidth) setHdReady(true);
                }, () => { /* Keep the compact plate visible. */ });
              }} />
          )}
          <header className="fg-slide-header" style={srOnlyStyle}>
            <div className="fg-chapter-nav">
              <span>设计思考</span>
              <span className="fg-chapter-dot" />
              <span>体验复盘</span>
            </div>
            <div className="fg-eyebrow-row">
              <span className="fg-eyebrow-slash" />
              <span className="fg-eyebrow-text">01. 设备使用前（全局设置）</span>
            </div>
            <div role="heading" aria-level={4} className="fg-main-title">
              <span className="fg-main-title-accent">统一选仓</span>
              <span>-将场地选择提升为跨模块的业务上下文</span>
            </div>
            <div className="fg-process-sub">PROCESS ONE</div>
          </header>

          {/* The original artwork paints this narrative. Retain its accessible labels without requesting hidden bitmap duplicates. */}
          <div className="fg-left-col" style={srOnlyStyle}>
            <div className="fg-context-block">
              <div className="fg-context-title-row">
                <h2 className="fg-section-h2">开头背景说明</h2>
              </div>
              <p className="fg-body-copy">
                随着仓库部署数量增加，
                <span className="fg-body-strong">
                  管理员需要在订单、设备和地图等模块之间频繁切换
                </span>
                。场地选择分散在各页面，导致重复操作，也增加了跨仓误操作的风险。
              </p>
            </div>

            <div className="fg-before-block">
              <div className="fg-problem-header">
                <span className="fg-badge-before">Before 页面各自确认</span>
                <h2 className="fg-section-h2">场地选择分散在各模块</h2>
              </div>

              <div className="fg-before-thumbs-row">
                <div className="fg-thumb-pair">
                  <span role="img" aria-label="旧版订单页面" />
                  <span role="img" aria-label="旧版设备页面" />
                  <svg className="fg-thumb-flow-svg" viewBox="0 0 303 82" fill="none">
                    <path d="M13 10L128 32L180 22" stroke="#ff7d00" strokeWidth="1.5" strokeDasharray="3 2" />
                    <circle cx="13" cy="10" r="4.5" fill="#ff7d00" />
                    <text x="13" y="12" textAnchor="middle" fontSize="6" fill="#fff" fontWeight="700">1</text>
                    <circle cx="128" cy="32" r="4.5" fill="#ff7d00" />
                    <text x="128" y="34" textAnchor="middle" fontSize="6" fill="#fff" fontWeight="700">2</text>
                    <circle cx="180" cy="22" r="4.5" fill="#ff7d00" />
                    <text x="180" y="24" textAnchor="middle" fontSize="6" fill="#fff" fontWeight="700">3</text>
                  </svg>
                </div>

                <div className="fg-thumb-pair">
                  <span role="img" aria-label="旧版地图页面" />
                  <span role="img" aria-label="旧版充电页面" />
                  <svg className="fg-thumb-flow-svg" viewBox="0 0 303 82" fill="none">
                    <path d="M13 24L128 30L180 20" stroke="#ff7d00" strokeWidth="1.5" strokeDasharray="3 2" />
                    <circle cx="13" cy="24" r="4.5" fill="#ff7d00" />
                    <text x="13" y="26" textAnchor="middle" fontSize="6" fill="#fff" fontWeight="700">1</text>
                    <circle cx="128" cy="30" r="4.5" fill="#ff7d00" />
                    <text x="128" y="32" textAnchor="middle" fontSize="6" fill="#fff" fontWeight="700">2</text>
                    <circle cx="180" cy="20" r="4.5" fill="#ff7d00" />
                    <text x="180" y="22" textAnchor="middle" fontSize="6" fill="#fff" fontWeight="700">3</text>
                  </svg>
                </div>
              </div>

              <p className="fg-body-copy">
                旧版各模块独立选择场地，切换页面后需要重新确认操作范围，跨模块任务缺乏连续性。
              </p>
            </div>

            <div className="fg-arch-wrap">
              <div className="fg-arch-glass">
                <div className="fg-arch-col-before">
                  <div className="fg-arch-label-before">BEFORE / 旧版框架结构</div>
                  <div className="fg-arch-card">
                    <div className="fg-arch-card-title">页面级场地选择</div>
                    <div className="fg-arch-dashed-box">
                      <div className="fg-arch-dashed-title">场地选择（藏在界面 · 被动）</div>
                      <div className="fg-arch-dashed-sub">每页都要重选</div>
                    </div>
                    <div className="fg-arch-rows">
                      {["场地管理", "地图管理", "设备管理", "充电管理", "小程序管理", "PDA 授权"].map(
                        (mod) => {
                          const hasSite = mod !== "地图管理";
                          return (
                            <div key={mod} className={`fg-arch-row ${hasSite ? "has-split" : ""}`}>
                              <div className="fg-arch-row-left">{mod}</div>
                              {hasSite && (
                                <>
                                  <div className="fg-arch-row-right">场地</div>
                                </>
                              )}
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>

                <div className="fg-arch-col-after">
                  <div className="fg-arch-label-after">AFTER / 新版框架结构</div>
                  <div className="fg-arch-card">
                    <div className="fg-arch-card-title is-blue">平台级场地选择</div>
                    <div className="fg-arch-after-highlight">
                      <div className="fg-arch-after-highlight-title">场地切换器（左上角 · 主动选择）</div>
                      <div className="fg-arch-after-highlight-sub">一次选定 · 全局生效</div>
                    </div>
                    <div className="fg-arch-after-grid">
                      {[
                        "仪表盘",
                        "场地管理",
                        "地图管理",
                        "设备管理",
                        "充电管理",
                        "工具管理",
                        "小程序管理",
                        "PDA 授权",
                      ].map((cell) => (
                        <div key={cell} className="fg-arch-after-cell">
                          {cell}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="fg-flow-footer">
                <div className="fg-flow-item is-before">进入模块 → 选择场地 → 执行业务操作</div>
                <div className="fg-flow-item is-after">确定全局场地 → 切换业务模块 → 执行业务操作</div>
              </div>
            </div>
          </div>

          {/* Static Right AFTER Header */}
          <div className="fg-right-header" style={srOnlyStyle}>
            <div className="fg-problem-header">
              <span className="fg-badge-after">AFTER</span>
              <h2 className="fg-section-h2">建立统一的场地选择入口</h2>
            </div>
            <p className="fg-body-copy">
              将重复的页面级选择转为统一的场地上下文，让跨模块操作保持连续。
            </p>
          </div>

          {/* Shared Interactive Product Layer (Keyframe 1 <-> Keyframe 2) */}
          <div className="fg-device-anchor">
            <div
              className={`fg-device-frame ${
                screenMode === "screen1" ? "is-screen1" : "is-screen2"
              }`}
              data-testid="fg-device-frame"
              data-screen-mode={screenMode}
            >
              <Spin
                block
                className="fg-warehouse-spin"
                loading={phase === "loading"}
                element={
                  <span className="fg-loading-card" data-testid="fg-loading-overlay" role="status" aria-live="polite">
                    <svg className="fg-loading-ring" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                      <circle cx="20" cy="20" r="16" stroke="#E2EBFF" strokeWidth="3.5" />
                      <path d="M20 4A16 16 0 0 1 36 20" stroke="#165DFF" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                    <span className="fg-loading-label">正在加载</span>
                  </span>
                }
              >
                <div
                  className="fg-app-root"
                  data-warehouse={activeWarehouse}
                  data-active-view={activeView}
                  data-warehouse-phase={phase}
                  aria-busy={phase === "loading"}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHotspotHint();
                  }}
                >
                  {/* Pixel-Exact Screen Content (Orders in STEP 01/03, Workbench in STEP 04) */}
                  {activeView === "orders" ? (
                    <OrderDataFallbackView data={currentData} />
                  ) : (
                    <PixelExactWorkbenchView
                      data={currentData}
                      activeWarehouse={activeWarehouse}
                      revealRunId={revealRunId}
                      isCounting={isCounting}
                    />
                  )}

                  {/* Interactive warehouse trigger on the static topbar */}
                  <button
                    type="button"
                    className={`fg-topbar-hit-btn ${dropdownOpen ? "is-open" : ""}`}
                    onClick={handleToggleDropdown}
                    disabled={phase === "loading"}
                    aria-expanded={dropdownOpen}
                    aria-haspopup="listbox"
                    aria-label={`切换仓库，当前为${currentData.name}`}
                    data-testid="fg-warehouse-trigger"
                    data-fg-warehouse-selector
                    ref={warehouseTriggerRef}
                  >
                    <span style={srOnlyStyle}>{currentData.name}</span>
                    <svg className="fg-warehouse-trigger-chevron" width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true">
                      <path d="m2 2 4 4 4-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>

                  {/* Hotspot Hint on Topbar Selector when Dropdown Closed */}
                  {hotspotFlashId > 0 && !dropdownOpen && phase === "idle" && (
                    <div
                      key={`hs-trigger-${hotspotFlashId}`}
                      className="fg-hotspot-flash"
                      data-testid="fg-hotspot-hint-trigger"
                      style={{ left: 187, top: 12, width: 200, height: 32 }}
                    />
                  )}

                  {/* Pixel-Exact Figma Dropdown Panel + Hit-Zones */}
                  <AnimatePresence initial={false}>
                    {dropdownOpen && phase === "idle" && (
                      <motion.div
                        className="fg-dd-img-shell"
                        role="listbox"
                        aria-label="场地选择列表"
                        data-testid="fg-warehouse-dropdown"
                        data-fg-warehouse-selector
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -5, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.99 }}
                        transition={{ duration: 0.16, ease: CARD_EASE }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <img src={dropdownSrc} alt="" className="fg-dd-img-layer" data-fg-first-paint fetchPriority="high" />

                        {/* Search Bar Hit Zone (Non-switchable -> flashes hotspot) */}
                        <button
                          type="button"
                          className="fg-dd-hit-zone fg-dd-hit-non-target"
                          style={{ left: 16, top: 15, width: 288, height: 32 }}
                          aria-label="搜索场地名称 / 编号"
                          onClick={triggerHotspotHint}
                        />

                        {/* Active Warehouse Row Hit Zone (Closes dropdown) */}
                        <button
                          type="button"
                          className="fg-dd-hit-zone"
                          role="option"
                          aria-selected="true"
                          aria-label={currentData.name}
                          style={{ left: 1, top: 97, width: 318, height: 64 }}
                          onClick={() => setDropdownOpen(false)}
                        />

                        {/* Non-switchable Rows -> flash hotspot */}
                        {[
                          { id: "yizhuang", label: "北京亦庄一号仓", top: 201, height: 64 },
                          { id: "guangzhou", label: "广州黄埔运营仓", top: 329, height: 64 },
                          { id: "shenzhen", label: "深圳宝安智能仓", top: 393, height: 64 },
                          { id: "hangzhou", label: "杭州萧山二号仓", top: 457, height: 61 },
                        ].map((row) => (
                          <button
                            key={row.id}
                            type="button"
                            className="fg-dd-hit-zone fg-dd-hit-non-target"
                            aria-label={row.label}
                            data-testid={`fg-site-option-${row.id}`}
                            style={{ left: 1, top: row.top, width: 318, height: row.height }}
                            onClick={triggerHotspotHint}
                          />
                        ))}

                        {/* Switchable Target Warehouse Row (y: 265) */}
                        <button
                          type="button"
                          className="fg-dd-hit-zone fg-dd-hit-target"
                          onPointerEnter={event => { if (event.pointerType === "mouse") warmTarget(); }}
                          onFocus={warmTarget}
                          role="option"
                          aria-selected="false"
                          aria-label={WAREHOUSE_DATA[oppositeWarehouse].name}
                          data-testid={`fg-site-option-${oppositeWarehouse}`}
                          style={{ left: 1, top: 265, width: 318, height: 64 }}
                          onClick={() => startWarehouseSwitch(oppositeWarehouse)}
                        />

                        {/* Footer Hit Zone -> flash hotspot */}
                        <button
                          type="button"
                          className="fg-dd-hit-zone fg-dd-hit-non-target"
                          style={{ left: 1, top: 519, width: 318, height: 55 }}
                          aria-label="管理所有场地 / 新建场地"
                          onClick={triggerHotspotHint}
                        />

                        {/* Figma Prototype Blue Hotspot Flash Over Switchable Target Row */}
                        {hotspotFlashId > 0 && (
                          <div
                            key={`hs-dd-${hotspotFlashId}`}
                            className="fg-hotspot-flash"
                            data-testid="fg-hotspot-hint"
                            style={{ left: 1, top: 265, width: 318, height: 64 }}
                          />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* A replay/new switch must not carry an exiting toast from the previous warehouse. */}
                  <AnimatePresence key={switchGeneration.current}>
                    {toastText && (
                      <motion.div
                        className="fg-toast-slot"
                        data-testid="fg-toast"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.2, ease: CARD_EASE }}
                      >
                        <div className="fg-toast-pill" role="status" aria-live="polite">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <circle cx="10" cy="10" r="8.5" fill={switchError ? "#f53f3f" : "#00B42A"} />
                            <path
                              d={switchError ? "M10 5.5v5m0 3v.1" : "M6.4 10.2l2.3 2.3 4.9-5"}
                              stroke="#ffffff"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>{toastText}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Spin>
            </div>
          </div>
        </div>
      </div>
    </section>
    {withGuide ? guide : inlineGuideDock ? createPortal(guide, inlineGuideDock) : null}
    </>
  );
});

FlexGalaxyWarehouseShowcase.displayName = "FlexGalaxyWarehouseShowcase";
