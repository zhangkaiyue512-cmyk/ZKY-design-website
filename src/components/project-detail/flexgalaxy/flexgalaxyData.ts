export type WarehouseId = "sanlitun" | "shanghai";

export interface SiteListItem {
  id: string;
  warehouseId?: WarehouseId;
  name: string;
  codeCity: string;
  online: number;
  total: number;
  dotColor: string;
  switchable: boolean;
}

export interface TaskMonitorRow {
  id: string;
  type: string;
  aisle: string;
  device: string;
  duration: string;
  durationWarn?: boolean;
  status: string;
  statusType: "danger" | "primary";
}

export interface TodoItem {
  title: string;
  meta: string;
  tag: string;
  tagType: "urgent" | "pending";
}

export interface NoticeItem {
  isNew?: boolean;
  text: string;
  date: string;
}

export interface WarehouseDashboardData {
  id: WarehouseId;
  name: string;
  toastText: string;
  kpiRate: {
    rate: number;
    delta: number;
    completed: number;
    target: number;
  };
  kpiBacklog: {
    backlog: number;
    pending: number;
    running: number;
    timeout: number;
  };
  kpiDevice: {
    online: number;
    total: number;
    running: number;
    idle: number;
    charging: number;
    fault: number;
    offline: number;
  };
  completionChart: {
    yTicks: string[];
    xTicks: string[];
    actual: number[];
    plan: number[];
    yMax: number;
  };
  backlogChart: {
    yTicks: string[];
    xTicks: string[];
    unfinished: number[];
    timeout: number[];
    yMax: number;
  };
  taskSummary: {
    all: number;
    running: number;
    warning: number;
    error: number;
  };
  taskRows: TaskMonitorRow[];
  todoTabs: [string, string, string];
  todos: TodoItem[];
  ranking: {
    name: string;
    accuracy: string;
    count: number;
  };
}

export const SITE_LIST: SiteListItem[] = [
  {
    id: "sanlitun",
    warehouseId: "sanlitun",
    name: "三里屯 SOHO",
    codeCity: "BJ-100 · 北京",
    online: 55,
    total: 65,
    dotColor: "#ff7d00",
    switchable: true,
  },
  {
    id: "yizhuang",
    name: "北京亦庄一号仓",
    codeCity: "BJ-201 · 北京",
    online: 28,
    total: 36,
    dotColor: "#ff7d00",
    switchable: false,
  },
  {
    id: "shanghai",
    warehouseId: "shanghai",
    name: "上海青浦中心仓",
    codeCity: "SH-101 · 上海",
    online: 50,
    total: 50,
    dotColor: "#00b42a",
    switchable: true,
  },
  {
    id: "guangzhou",
    name: "广州黄埔运营仓",
    codeCity: "GZ-201 · 广州",
    online: 18,
    total: 24,
    dotColor: "#ff7d00",
    switchable: false,
  },
  {
    id: "shenzhen",
    name: "深圳宝安智能仓",
    codeCity: "SZ-108 · 深圳",
    online: 12,
    total: 12,
    dotColor: "#00b42a",
    switchable: false,
  },
  {
    id: "hangzhou",
    name: "杭州萧山二号仓",
    codeCity: "HZ-202 · 杭州",
    online: 0,
    total: 20,
    dotColor: "#86909c",
    switchable: false,
  },
];

export const NOTICES: NoticeItem[] = [
  {
    isNew: true,
    text: "megacosmOS 1.0.31 软件更...",
    date: "2026.10.26",
  },
  {
    isNew: true,
    text: "新功能 V 2.6.0 作业模板动态切...",
    date: "2026.10.26",
  },
  {
    text: "功能优化 V 2.5.8 优化装配流程, 支...",
    date: "2026.04.08",
  },
  {
    text: "问题修复 V 2.5.7 修复设备异常恢复...",
    date: "2026.04.03",
  },
  {
    text: "规则调整 V 2.5.7 支持配置缺货重试...",
    date: "2026.03.23",
  },
];

export const WAREHOUSE_DATA: Record<WarehouseId, WarehouseDashboardData> = {
  sanlitun: {
    id: "sanlitun",
    name: "三里屯 SOHO",
    toastText: "已切换至三里屯 SOHO",
    kpiRate: {
      rate: 76.3,
      delta: 2.3,
      completed: 3816,
      target: 5000,
    },
    kpiBacklog: {
      backlog: 684,
      pending: 184,
      running: 500,
      timeout: 36,
    },
    kpiDevice: {
      online: 55,
      total: 65,
      running: 52,
      idle: 3,
      charging: 4,
      fault: 6,
      offline: 1,
    },
    completionChart: {
      yTicks: ["5.0k", "4.0k", "3.0k", "2.0k", "0"],
      xTicks: ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],
      actual: [2.25, 1.9, 2.3, 2.32, 2.48, 2.7, 3.4, 3.6, 3.82, 3.62, 4.25, 4.42, 4.58],
      plan: [2.2, 2.52, 2.86, 2.75, 3.18, 3.16, 3.48, 3.74, 3.96, 4.05, 4.28, 4.55, 4.82],
      yMax: 5.0,
    },
    backlogChart: {
      yTicks: ["2.0k", "1.5k", "1.0k", "500", "0"],
      xTicks: ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],
      unfinished: [980, 1040, 840, 1100, 720, 840, 800, 520, 840, 720, 750, 750],
      timeout: [460, 510, 500, 540, 480, 500, 540, 450, 550, 510, 480, 460],
      yMax: 2000,
    },
    taskSummary: {
      all: 56,
      running: 46,
      warning: 4,
      error: 2,
    },
    taskRows: [
      {
        id: "JX-12311",
        type: "拣选",
        aisle: "A01",
        device: "小旋风-R-345",
        duration: "35min",
        durationWarn: true,
        status: "缺货异常",
        statusType: "danger",
      },
      {
        id: "JX-12312",
        type: "拣选",
        aisle: "D01",
        device: "小旋风-R-890",
        duration: "38min",
        durationWarn: true,
        status: "通道阻塞",
        statusType: "danger",
      },
      {
        id: "JX-12313",
        type: "拣选",
        aisle: "A01",
        device: "小旋风-R-456",
        duration: "24min",
        status: "执行中",
        statusType: "primary",
      },
      {
        id: "JX-12314",
        type: "拣选",
        aisle: "E01",
        device: "小旋风-R-567",
        duration: "28min",
        status: "执行中",
        statusType: "primary",
      },
      {
        id: "JX-12315",
        type: "拣选",
        aisle: "A01",
        device: "小旋风-R-901",
        duration: "17min",
        status: "执行中",
        statusType: "primary",
      },
    ],
    todoTabs: ["全部(6)", "紧急优先(2)", "待处理(4)"],
    todos: [
      {
        title: "EVT-001 · R-017 设备故障影响作业",
        meta: "设备告警  B02 通道 · 影响 8 项任务",
        tag: "紧急",
        tagType: "urgent",
      },
      {
        title: "拣选区缺货待协调",
        meta: "任务异常  SKU-10293 · 影响 3 单",
        tag: "紧急",
        tagType: "urgent",
      },
      {
        title: "库位 A-03-12 条码无法识别",
        meta: "作业异常  A 区 · 待现场核实",
        tag: "待处理",
        tagType: "pending",
      },
      {
        title: "受阻任务待重新分配",
        meta: "调度异常  B02 通道 · 5 项待协调",
        tag: "待处理",
        tagType: "pending",
      },
      {
        title: "拣选任务超时预警",
        meta: "任务预警  36 项待关注",
        tag: "待处理",
        tagType: "pending",
      },
    ],
    ranking: {
      name: "冯祁山",
      accuracy: "准确率 99.7%",
      count: 342,
    },
  },
  shanghai: {
    id: "shanghai",
    name: "上海青浦中心仓",
    toastText: "已切换至上海青浦中心仓",
    kpiRate: {
      rate: 85.0,
      delta: 1.2,
      completed: 4250,
      target: 5000,
    },
    kpiBacklog: {
      backlog: 430,
      pending: 130,
      running: 300,
      timeout: 18,
    },
    kpiDevice: {
      online: 50,
      total: 50,
      running: 42,
      idle: 5,
      charging: 3,
      fault: 0,
      offline: 0,
    },
    completionChart: {
      yTicks: ["5.0k", "3.75k", "2.5k", "1.25k", "0"],
      xTicks: ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],
      actual: [0.55, 1.15, 1.85, 2.52, 3.12, 3.72, 4.25],
      plan: [0.52, 1.1, 1.78, 2.42, 3.0, 3.58, 4.18],
      yMax: 5.0,
    },
    backlogChart: {
      yTicks: ["2.0k", "1.5k", "1.0k", "500", "0"],
      xTicks: ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],
      unfinished: [1160, 1020, 880, 800, 620, 520, 430],
      timeout: [58, 52, 48, 42, 34, 28, 18],
      yMax: 2000,
    },
    taskSummary: {
      all: 48,
      running: 39,
      warning: 3,
      error: 2,
    },
    taskRows: [
      {
        id: "SH-JX-2101",
        type: "拣选",
        aisle: "C02",
        device: "小旋风-R-501",
        duration: "33min",
        durationWarn: true,
        status: "缺货异常",
        statusType: "danger",
      },
      {
        id: "SH-JX-2102",
        type: "拣选",
        aisle: "D03",
        device: "小旋风-R-506",
        duration: "36min",
        durationWarn: true,
        status: "通道阻塞",
        statusType: "danger",
      },
      {
        id: "SH-JX-2103",
        type: "拣选",
        aisle: "C01",
        device: "小旋风-R-514",
        duration: "21min",
        status: "执行中",
        statusType: "primary",
      },
      {
        id: "SH-JX-2104",
        type: "拣选",
        aisle: "D02",
        device: "小旋风-R-518",
        duration: "16min",
        status: "执行中",
        statusType: "primary",
      },
      {
        id: "SH-JX-2105",
        type: "拣选",
        aisle: "C03",
        device: "小旋风-R-522",
        duration: "14min",
        status: "执行中",
        statusType: "primary",
      },
      {
        id: "SH-JX-2106",
        type: "拣选",
        aisle: "B01",
        device: "小旋风-R-509",
        duration: "19min",
        status: "执行中",
        statusType: "primary",
      },
    ],
    todoTabs: ["全部(5)", "紧急优先(2)", "待处理(3)"],
    todos: [
      {
        title: "青浦 C02 通道受阻待协调",
        meta: "通道异常  C02 通道 · 影响 4 项任务",
        tag: "紧急",
        tagType: "urgent",
      },
      {
        title: "青浦拣选区缺货待补货",
        meta: "任务异常  SKU-SH-0321 · 影响 2 单",
        tag: "紧急",
        tagType: "urgent",
      },
      {
        title: "库位 C-04-08 条码待核验",
        meta: "作业异常  C 区 · 待现场核实",
        tag: "待处理",
        tagType: "pending",
      },
      {
        title: "D03 拣选任务待改派",
        meta: "调度异常  D03 通道 · 3 项待协调",
        tag: "待处理",
        tagType: "pending",
      },
      {
        title: "青浦拣选超时任务待跟进",
        meta: "任务预警  本场地 18 项超时 · 待复核",
        tag: "待处理",
        tagType: "pending",
      },
    ],
    ranking: {
      name: "林致远",
      accuracy: "准确率 99.8%",
      count: 368,
    },
  },
};

export const SIDEBAR_MENU = [
  { label: "工作台", icon: "/images/flexgalaxy/sidebar-work.svg", active: true },
  { label: "场地管理", icon: "/images/flexgalaxy/sidebar-site.svg", hasArrow: true },
  { label: "地图管理", icon: "/images/flexgalaxy/sidebar-map.svg", hasArrow: true },
  { label: "设备管理", icon: "/images/flexgalaxy/sidebar-device.svg", hasArrow: true },
  { label: "充电管理", icon: "/images/flexgalaxy/sidebar-charge.svg", hasArrow: true },
  { label: "工具管理", icon: "/images/flexgalaxy/sidebar-tool.svg", hasArrow: true },
  { label: "小程序管理", icon: "/images/flexgalaxy/sidebar-mini.svg", hasArrow: true },
  { label: "PDA 授权", icon: "/images/flexgalaxy/sidebar-pda.svg", hasArrow: true },
];

export const SITE_MANAGEMENT_SUBMENU = [
  "订单数据",
  "货品资料",
  "任务数据",
  "仓库绩效",
] as const;

export interface OrderKpiCard {
  label: string;
  value: number;
  sub: string;
  icon: string;
}

export const ORDER_KPI_CARDS: OrderKpiCard[] = [
  {
    label: "今日拣货单",
    value: 22,
    sub: "今日已生成订单",
    icon: "/images/flexgalaxy/order-kpi-1.svg",
  },
  {
    label: "进行中",
    value: 22,
    sub: "待下发 / 待拣 / 拣选中",
    icon: "/images/flexgalaxy/order-kpi-2.svg",
  },
  {
    label: "已完成",
    value: 22,
    sub: "复核通过",
    icon: "/images/flexgalaxy/order-kpi-3.svg",
  },
  {
    label: "异常",
    value: 22,
    sub: "缺货 / 故障 / 不符",
    icon: "/images/flexgalaxy/order-kpi-4.svg",
  },
  {
    label: "超时预警",
    value: 22,
    sub: "超承诺时效",
    icon: "/images/flexgalaxy/order-kpi-5.svg",
  },
];

export interface OrderTableRow {
  priority: "P0" | "P1" | "P2";
  orderNo: string;
  customer: string;
  waveNo: string;
  status: "未开始" | "作业中" | "已完成" | "缺货";
  startTime: string;
  duration: string;
  durationDot: "gray" | "blue" | "green";
  progress: number;
}

export const ORDER_TABLE_ROWS: OrderTableRow[] = [
  {
    priority: "P2",
    orderNo: "DD91390",
    customer: "莫勒责任有限公司",
    waveNo: "-",
    status: "未开始",
    startTime: "-",
    duration: "待开始",
    durationDot: "gray",
    progress: 0,
  },
  {
    priority: "P1",
    orderNo: "DD91383",
    customer: "唐山港北京国际贸易有限公司",
    waveNo: "WV26092008",
    status: "作业中",
    startTime: "2026/12/15 08:47:13",
    duration: "25min",
    durationDot: "blue",
    progress: 50,
  },
  {
    priority: "P0",
    orderNo: "DD91369",
    customer: "北京微超科技有限公司",
    waveNo: "WV26092008",
    status: "作业中",
    startTime: "2026/12/15 08:47:13",
    duration: "25min",
    durationDot: "blue",
    progress: 50,
  },
  {
    priority: "P2",
    orderNo: "DD91355",
    customer: "上信资产管理有限公司",
    waveNo: "WV26092008",
    status: "作业中",
    startTime: "2026/12/15 08:47:13",
    duration: "25min",
    durationDot: "blue",
    progress: 50,
  },
  {
    priority: "P2",
    orderNo: "DD91349",
    customer: "北京恒城实业发展公司",
    waveNo: "WV26092008",
    status: "作业中",
    startTime: "2026/12/15 08:47:13",
    duration: "25min",
    durationDot: "blue",
    progress: 50,
  },
  {
    priority: "P2",
    orderNo: "DD91335",
    customer: "北京世纪凯创科技有限公司",
    waveNo: "WV26092007",
    status: "已完成",
    startTime: "2026/12/15 08:46:23",
    duration: "35min",
    durationDot: "green",
    progress: 100,
  },
  {
    priority: "P2",
    orderNo: "DD91334",
    customer: "开联信息技术有限公司连心卡销售服务中心(建国门)",
    waveNo: "WV26092007",
    status: "已完成",
    startTime: "2026/12/15 08:46:23",
    duration: "35min",
    durationDot: "green",
    progress: 100,
  },
  {
    priority: "P2",
    orderNo: "DD91323",
    customer: "北京东方盈联科技有限公司",
    waveNo: "WV26092007",
    status: "已完成",
    startTime: "2026/12/15 08:46:23",
    duration: "35min",
    durationDot: "green",
    progress: 100,
  },
  {
    priority: "P2",
    orderNo: "DD91309",
    customer: "北京正沃科技有限公司",
    waveNo: "WV26092007",
    status: "已完成",
    startTime: "2026/12/15 08:46:23",
    duration: "35min",
    durationDot: "green",
    progress: 100,
  },
  {
    priority: "P0",
    orderNo: "DD91307",
    customer: "北京超极限文化传播有限公司",
    waveNo: "WV26092007",
    status: "缺货",
    startTime: "2026/12/15 08:46:23",
    duration: "35min",
    durationDot: "green",
    progress: 75,
  },
];
