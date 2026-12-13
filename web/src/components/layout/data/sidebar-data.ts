/**
 * @deprecated 侧栏数据已收口到 `@/config/site`（siteConfig.sidebar）。
 * 本文件仅为兼容保留，请直接从 `@/config/site` 导入。
 */
import { siteConfig } from '@/config/site'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = siteConfig.sidebar
