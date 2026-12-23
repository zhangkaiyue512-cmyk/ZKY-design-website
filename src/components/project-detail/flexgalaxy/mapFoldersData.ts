export type MapFolderId = 'f1' | 'f2' | 'f3' | 'b1'
export type InteractiveFolderId = 'f1' | 'f2'

export interface MapFolderItem {
  id: MapFolderId
  name: string
  countText: string
  headerCountText: string
  iconFile: string
  interactive: boolean
}

export interface MapCardItem {
  id: string
  title: string
  status: string
  mapId: string
  lastEdited: string
  thumbnailFile: string
  active?: boolean
}

export const MAP_FOLDER_ASSET_BASE = `${import.meta.env.BASE_URL}project-details/flexgalaxy-ai/map-folders`

export const mapFolderAsset = (file: string) => `${MAP_FOLDER_ASSET_BASE}/${file}`

export const INITIAL_MAP_FOLDERS: readonly MapFolderItem[] = [
  {
    id: 'f1',
    name: 'F1-拣选作业区',
    countText: '8 个地图',
    headerCountText: '共 8 张地图',
    iconFile: 'icon-folder-f1.svg',
    interactive: true,
  },
  {
    id: 'f2',
    name: 'F2-高位存储区',
    countText: '7 个地图',
    headerCountText: '共 7 张地图',
    iconFile: 'icon-folder-f2.svg',
    interactive: true,
  },
  {
    id: 'f3',
    name: 'F3-地堆存储区',
    countText: '5 个地图',
    headerCountText: '共 5 张地图',
    iconFile: 'icon-folder-f3.svg',
    interactive: false,
  },
  {
    id: 'b1',
    name: 'B1-充电维护区',
    countText: '3 个地图',
    headerCountText: '共 3 张地图',
    iconFile: 'icon-folder-b1.svg',
    interactive: false,
  },
] as const

export const FOLDER_MAPS: Record<InteractiveFolderId, readonly MapCardItem[]> = {
  f1: [
    {
      id: 'f1-map-1',
      title: 'V06-优化绕行路线',
      status: '已发布',
      mapId: '210022587323690',
      lastEdited: '2026-10-12 12:15',
      thumbnailFile: 'thumb-a.webp',
      active: true,
    },
    {
      id: 'f1-map-2',
      title: 'V06-优化绕行路线',
      status: '已发布',
      mapId: '211275674015318',
      lastEdited: '2026-10-10 20:18',
      thumbnailFile: 'thumb-b.webp',
    },
    {
      id: 'f1-map-3',
      title: 'V06-优化绕行路线',
      status: '已发布',
      mapId: '2112718696929787',
      lastEdited: '2026-10-10 15:10',
      thumbnailFile: 'thumb-b.webp',
    },
    {
      id: 'f1-map-4',
      title: 'V06-优化绕行路线',
      status: '已发布',
      mapId: '210200765048854',
      lastEdited: '2026-10-09 10:13',
      thumbnailFile: 'thumb-c.webp',
    },
    {
      id: 'f1-map-5',
      title: 'V06-优化绕行路线',
      status: '已发布',
      mapId: '210038699461488',
      lastEdited: '2026-10-08 15:23',
      thumbnailFile: 'thumb-d.webp',
    },
    {
      id: 'f1-map-6',
      title: 'V06-优化绕行路线',
      status: '已发布',
      mapId: '2112718696929780',
      lastEdited: '2026-10-08 11:21',
      thumbnailFile: 'thumb-c.webp',
    },
  ],
  f2: [
    {
      id: 'f2-map-1',
      title: 'V07-高位货架主通道',
      status: '已发布',
      mapId: '220026731850101',
      lastEdited: '2026-10-12 12:15',
      thumbnailFile: 'thumb-b.webp',
      active: true,
    },
    {
      id: 'f2-map-2',
      title: 'V06-货架区路线校验',
      status: '已发布',
      mapId: '220026731850102',
      lastEdited: '2026-10-10 20:18',
      thumbnailFile: 'thumb-c.webp',
    },
    {
      id: 'f2-map-3',
      title: 'V05-窄巷道避障优化',
      status: '已发布',
      mapId: '220026731850103',
      lastEdited: '2026-10-10 15:10',
      thumbnailFile: 'thumb-d.webp',
    },
    {
      id: 'f2-map-4',
      title: 'V04-补货通道调整',
      status: '已发布',
      mapId: '220026731850104',
      lastEdited: '2026-10-09 10:13',
      thumbnailFile: 'thumb-c.webp',
    },
    {
      id: 'f2-map-5',
      title: 'V03-高位区点位校准',
      status: '已发布',
      mapId: '220026731850105',
      lastEdited: '2026-10-08 15:23',
      thumbnailFile: 'thumb-a.webp',
    },
    {
      id: 'f2-map-6',
      title: 'V02-货架区初始建图',
      status: '已发布',
      mapId: '220026731850106',
      lastEdited: '2026-10-08 11:21',
      thumbnailFile: 'thumb-b.webp',
    },
  ],
}

export const MAP_FOLDER_MENU_ITEMS = [
  { key: 'pin', label: '置顶', iconFile: 'icon-menu-pin.svg' },
  { key: 'up', label: '上移一位', iconFile: 'icon-menu-up.svg' },
  { key: 'down', label: '下移一位', iconFile: 'icon-menu-down.svg' },
  { key: 'rename', label: '重命名', iconFile: 'icon-menu-rename.svg' },
  { key: 'delete', label: '删除', iconFile: 'icon-menu-delete.svg', danger: true },
] as const
