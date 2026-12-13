
#!/usr/bin/env python3
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
SRC = WEB / "src"

DASHBOARD = SRC / "features/dashboard/index.tsx"
AUTH_LAYOUT = SRC / "components/layout/authenticated-layout.tsx"
TOP_NAV = SRC / "components/layout/top-nav.tsx"
ROUTES = SRC / "routes/_authenticated"
PRODUCTS = SRC / "features/products"

PRODUCTS_CONFIG = [
    ("directory", "企业黄页"),
    ("leads", "商机快讯"),
    ("tenders", "招标信息"),
    ("analytics", "数据分析"),
    ("steel-alliance", "钢铁联盟"),
    ("contact", "联系我们"),
]

NAV_ITEMS = [
    ("行情数据", "/"),
    ("企业黄页", "/directory"),
    ("商机快讯", "/leads"),
    ("招标信息", "/tenders"),
    ("数据分析", "/analytics"),
    ("钢铁联盟", "/steel-alliance"),
    ("联系我们", "/contact"),
]


def fail(message):
    print(f"[ERROR] {message}")
    sys.exit(1)


def backup(files):
    backup_root = ROOT / ".kumo-products-backup"

    for path in files:
        if path.exists():
            relative = path.relative_to(ROOT)
            target = backup_root / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target)
            print(f"[BACKUP] {relative}")

    return backup_root


def read(path):
    if not path.is_file():
        fail(f"文件不存在：{path}")
    return path.read_text(encoding="utf-8")


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    print(f"[WRITE] {path.relative_to(ROOT)}")


def make_authenticated_layout(source):
    if "export function AuthenticatedLayout" not in source:
        fail("AuthenticatedLayout 源码结构与预期不一致")

    source = source.replace(
        "import { Outlet } from '@tanstack/react-router'",
        "import { Outlet, useRouterState } from '@tanstack/react-router'"
    )

    imports = """
import { Header } from '@/components/layout/header'
import { TopNav } from '@/components/layout/top-nav'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ConfigDrawer } from '@/components/config-drawer'
import { ProfileDropdown } from '@/components/profile-dropdown'
"""

    source = source.replace(
        "import { SkipToMain } from '@/components/skip-to-main'",
        "import { SkipToMain } from '@/components/skip-to-main'\n" + imports
    )

    source = source.replace(
        "export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {\n"
        "  const defaultOpen = getCookie('sidebar_state') !== 'false'",
        """export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  const topNav = [
    { title: '行情数据', href: '/', isActive: pathname === '/' },
    { title: '企业黄页', href: '/directory', isActive: pathname.startsWith('/directory') },
    { title: '商机快讯', href: '/leads', isActive: pathname.startsWith('/leads') },
    { title: '招标信息', href: '/tenders', isActive: pathname.startsWith('/tenders') },
    { title: '数据分析', href: '/analytics', isActive: pathname.startsWith('/analytics') },
    { title: '钢铁联盟', href: '/steel-alliance', isActive: pathname.startsWith('/steel-alliance') },
    { title: '联系我们', href: '/contact', isActive: pathname.startsWith('/contact') },
  ]"""
    )

    marker = """          <SidebarInset
            className={cn("""
    if marker not in source:
        fail("找不到 SidebarInset，拒绝修改布局")

    # 在 SidebarInset 内部增加全局 Header
    source = source.replace(
        """          >
            {children ?? <Outlet />}
          </SidebarInset>""",
        """          >
            <Header>
              <TopNav
                links={topNav}
                className='me-auto min-w-0 flex-1'
              />
              <Search />
              <ThemeSwitch />
              <ConfigDrawer />
              <ProfileDropdown />
            </Header>
            {children ?? <Outlet />}
          </SidebarInset>"""
    )

    if "<TopNav" not in source:
        fail("全局 Header 注入失败")

    return source


def make_top_nav(source):
    # 桌面端不换行；空间不足时只滚动导航区域。
    old = """          'hidden items-center space-x-4 lg:flex lg:space-x-4 xl:space-x-6',"""

    new = """          'hidden min-w-0 flex-1 items-center gap-4 overflow-x-auto whitespace-nowrap lg:flex xl:gap-6',"""

    if old not in source:
        fail("TopNav 桌面导航样式与预期不一致")

    source = source.replace(old, new)

    source = source.replace(
        "className={`text-sm font-medium transition-colors hover:text-primary ${isActive ? '' : 'text-muted-foreground'}`}",
        "className={`shrink-0 whitespace-nowrap text-sm font-medium transition-colors hover:text-primary ${isActive ? '' : 'text-muted-foreground'}`}"
    )

    return source


def make_dashboard_template(source, function_name, title):
    # 移除 Dashboard 页面自己的 Header。
    source, count = re.subn(
        r"      \{/\* ===== Top Heading ===== \*/\}\s*"
        r"<Header>.*?</Header>\s*",
        "",
        source,
        count=1,
        flags=re.S,
    )
    if count != 1:
        fail("无法从 Dashboard 中提取页面主体")

    # 删除页面末尾的演示 TopNav 数据。
    source, count = re.subn(
        r"\nconst topNav = \[.*?\]\s*$",
        "\n",
        source,
        count=1,
        flags=re.S,
    )
    if count != 1:
        fail("无法删除 Dashboard 内部的演示 TopNav")

    # 删除页面级 Header 和 TopNav 对应的 import。
    imports_to_remove = [
        "import { ConfigDrawer } from '@/components/config-drawer'\n",
        "import { Header } from '@/components/layout/header'\n",
        "import { TopNav } from '@/components/layout/top-nav'\n",
        "import { ProfileDropdown } from '@/components/profile-dropdown'\n",
        "import { Search } from '@/components/search'\n",
        "import { ThemeSwitch } from '@/components/theme-switch'\n",
    ]
    for item in imports_to_remove:
        source = source.replace(item, "")

    # 模板页面复用 Dashboard 的组件，但不复制组件实现。
    source = source.replace(
        "import { Analytics } from './components/analytics'",
        "import { Analytics } from '@/features/dashboard/components/analytics'",
    )
    source = source.replace(
        "import { Overview } from './components/overview'",
        "import { Overview } from '@/features/dashboard/components/overview'",
    )
    source = source.replace(
        "import { RecentSales } from './components/recent-sales'",
        "import { RecentSales } from '@/features/dashboard/components/recent-sales'",
    )

    # 修改页面组件名。
    source = source.replace(
        "export function Dashboard()",
        f"export function {function_name}()",
        1,
    )

    # 修改页面标题。
    source = source.replace(
        "<h1 className='text-2xl font-bold tracking-tight'>Dashboard</h1>",
        f"<h1 className='text-2xl font-bold tracking-tight'>{title}</h1>",
        1,
    )

    # 只检查实际 JSX 标签，忽略注释、import 和普通文本。
    if re.search(r"<\s*/?\s*(Header|TopNav)\b", source):
        fail(f"{function_name} 仍包含页面级 Header/TopNav JSX")

    return source



def make_route(slug, function_name):
    route_path = f"/_authenticated/{slug}"
    return f"""import {{ createFileRoute }} from '@tanstack/react-router'
import {{ {function_name} }} from '@/features/products/{slug}'

export const Route = createFileRoute('{route_path}')({{
  component: {function_name},
}})
"""


def main():
    if not WEB.is_dir():
        fail("请在 kumo-group/website 仓库根目录执行此脚本")

    for path in [DASHBOARD, AUTH_LAYOUT, TOP_NAV]:
        if not path.is_file():
            fail(f"缺少必要源码：{path}")

    # 先做完整预检查，避免覆盖现有路由。
    for slug, _ in PRODUCTS_CONFIG:
        route = ROUTES / f"{slug}.tsx"
        page = PRODUCTS / f"{slug}.tsx"

        if route.exists():
            fail(f"目标路由已存在，停止执行：{route.relative_to(ROOT)}")
        if page.exists():
            fail(f"目标页面已存在，停止执行：{page.relative_to(ROOT)}")

    dashboard_source = read(DASHBOARD)
    layout_source = read(AUTH_LAYOUT)
    top_nav_source = read(TOP_NAV)

    if "===== Top Heading =====" not in dashboard_source:
        fail("Dashboard 已发生变化，请先检查页面结构")

    if "useRouterState" in layout_source:
        fail("AuthenticatedLayout 似乎已经接入过全局导航，请勿重复执行")

    # 生成内容先在内存中准备好。
    new_layout = make_authenticated_layout(layout_source)
    new_top_nav = make_top_nav(top_nav_source)

    # 当前首页保留原有主体，只把标题改为行情数据。
    new_dashboard = dashboard_source.replace(
        "<h1 className='text-2xl font-bold tracking-tight'>Dashboard</h1>",
        "<h1 className='text-2xl font-bold tracking-tight'>行情数据</h1>",
        1,
    )

    generated = []
    for slug, title in PRODUCTS_CONFIG:
        function_name = "".join(
            part.capitalize() for part in slug.split("-")
        ) + "Page"

        page_source = make_dashboard_template(
            dashboard_source,
            function_name,
            title,
        )

        generated.append((
            PRODUCTS / f"{slug}.tsx",
            page_source,
        ))
        generated.append((
            ROUTES / f"{slug}.tsx",
            make_route(slug, function_name),
        ))

    # 备份所有将被修改的已有文件。
    backup([
        AUTH_LAYOUT,
        TOP_NAV,
        DASHBOARD,
    ])

    write(AUTH_LAYOUT, new_layout)
    write(TOP_NAV, new_top_nav)
    write(DASHBOARD, new_dashboard)

    for path, content in generated:
        write(path, content)

    print()
    print("[DONE] Kumo 一级业务导航及页面路由已生成")
    print()
    print("导航：")
    for title, path in NAV_ITEMS:
        print(f"  {title:8} {path}")

    print()
    print("备份目录：.kumo-products-backup")
    print()
    print("下一步：")
    print("  cd web")
    print("  pnpm build")


if __name__ == "__main__":
    main()
