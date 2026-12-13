import {
  Construction,
  LayoutDashboard,
  Bug,
  ListTodo,
  FileX,
  HelpCircle,
  Lock,
  Package,
  ServerOff,
  UserX,
  Users,
  MessagesSquare,
  ShieldCheck,
  Command,
} from 'lucide-react'
import { type SidebarData } from '@/components/layout/types'

/**
 * ============================================================
 * KUMO TEMPLATE — 站点配置（下游项目唯一需要修改的配置文件）
 * ============================================================
 *
 * 定制新站点：修改本文件 + src/locales/ + public/brand/ + web/index.html
 * 详见仓库根目录 TEMPLATE.md
 *
 * 说明：
 * - 图标使用 lucide-react 组件引用，保持 TS 类型检查
 * - 导航/菜单均为数组驱动：加项=push，删项=删元素
 * - 修改后运行 `pnpm build`，路由或字段错误会在编译期暴露
 */

// ------------------------------------------------------------
// 站点基础信息
// ------------------------------------------------------------
export const siteConfig = {
  /** 站点名（品牌名） */
  name: 'Kumo',
  /** 页面标题（浏览器标签页标题，也用于 index.html） */
  tagline: '我就是钢铁侠。',
  /** 默认语言（i18n 基准语言） */
  defaultLang: 'zh' as const,

  /**
   * 会员专属页面前缀。游客不该停留的页面（设置、充值、账户管理）。
   * 退出登录时若位于这些页面，会自动回退到首页。
   */
  memberOnlyPrefixes: ['/settings'],

  /**
   * 顶栏主导航。titleKey 对应 locales 里的 nav.*。
   * 英文示例只改了这些标题，其余文案与中文相同。
   */
  topNav: [
    { titleKey: 'nav.market', href: '/' },
    { titleKey: 'nav.directory', href: '/directory' },
    { titleKey: 'nav.leads', href: '/leads' },
    { titleKey: 'nav.tenders', href: '/tenders' },
    { titleKey: 'nav.analytics', href: '/analytics' },
    { titleKey: 'nav.alliance', href: '/steel-alliance' },
    { titleKey: 'nav.contact', href: '/contact' },
  ],

  /**
   * 侧栏数据（组切换 + 导航组）
   * teams: 左上角组织/组切换器数据，name=组名, plan=副标题
   */
  sidebar: {
    teams: [
      {
        name: '钢铁侠',
        logo: Command,
        plan: 'fighting!',
      },
    ],
    navGroups: [
      {
        title: 'General',
        items: [
          {
            title: 'Dashboard',
            url: '/',
            icon: LayoutDashboard,
          },
          {
            title: 'Tasks',
            url: '/tasks',
            icon: ListTodo,
          },
          {
            title: 'Apps',
            url: '/apps',
            icon: Package,
          },
          {
            title: 'Chats',
            url: '/chats',
            badge: '3',
            icon: MessagesSquare,
          },
          {
            title: 'Users',
            url: '/users',
            icon: Users,
          },
        ],
      },
      {
        title: 'Pages',
        items: [
          {
            title: 'Auth',
            icon: ShieldCheck,
            items: [
              {
                title: 'Sign In',
                url: '/sign-in',
              },
              {
                title: 'Sign In (2 Col)',
                url: '/sign-in-2',
              },
              {
                title: 'Sign Up',
                url: '/sign-up',
              },
              {
                title: 'Forgot Password',
                url: '/forgot-password',
              },
              {
                title: 'OTP',
                url: '/otp',
              },
            ],
          },
          {
            title: 'Errors',
            icon: Bug,
            items: [
              {
                title: 'Unauthorized',
                url: '/errors/unauthorized',
                icon: Lock,
              },
              {
                title: 'Forbidden',
                url: '/errors/forbidden',
                icon: UserX,
              },
              {
                title: 'Not Found',
                url: '/errors/not-found',
                icon: FileX,
              },
              {
                title: 'Internal Server Error',
                url: '/errors/internal-server-error',
                icon: ServerOff,
              },
              {
                title: 'Maintenance Error',
                url: '/errors/maintenance-error',
                icon: Construction,
              },
            ],
          },
        ],
      },
      {
        title: 'Other',
        items: [
          {
            title: 'Help Center',
            url: '/help-center',
            icon: HelpCircle,
          },
        ],
      },
    ],
  } satisfies SidebarData,
}
