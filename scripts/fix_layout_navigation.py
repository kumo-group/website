
#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def patch(path, replacements):
    file = ROOT / path
    if not file.exists():
        raise SystemExit(f"文件不存在：{path}")

    content = file.read_text(encoding="utf-8")

    for old, new, description in replacements:
        count = content.count(old)
        if count != 1:
            raise SystemExit(
                f"修改中止：{path}\n"
                f"目标片段「{description}」应出现 1 次，实际 {count} 次。"
            )
        content = content.replace(old, new, 1)

    file.write_text(content, encoding="utf-8")
    print(f"已修改：{path}")


# 1. 删除 Dashboard 自己的 Header。
#    全局 Header 由 AuthenticatedLayout 统一渲染。
patch(
    "web/src/features/dashboard/index.tsx",
    [
        (
            "import { ConfigDrawer } from '@/components/config-drawer'\n",
            "",
            "ConfigDrawer import",
        ),
        (
            "import { Header } from '@/components/layout/header'\n",
            "",
            "Header import",
        ),
        (
            "import { TopNav } from '@/components/layout/top-nav'\n",
            "",
            "TopNav import",
        ),
        (
            "import { ProfileDropdown } from '@/components/profile-dropdown'\n",
            "",
            "ProfileDropdown import",
        ),
        (
            "import { Search } from '@/components/search'\n",
            "",
            "Search import",
        ),
        (
            "import { ThemeSwitch } from '@/components/theme-switch'\n",
            "",
            "ThemeSwitch import",
        ),
        (
            """      {/* ===== Top Heading ===== */}
      <Header>
        <TopNav links={topNav} className='me-auto' />
        <Search />
        <ThemeSwitch />
        <ConfigDrawer />
        <ProfileDropdown />
      </Header>

""",
            "",
            "Dashboard duplicate Header",
        ),
        (
            """
const topNav = [
  {
    title: 'Overview',
    href: 'dashboard/overview',
    isActive: true,
    disabled: false,
  },
  {
    title: 'Customers',
    href: 'dashboard/customers',
    isActive: false,
    disabled: true,
  },
  {
    title: 'Products',
    href: 'dashboard/products',
    isActive: false,
    disabled: true,
  },
  {
    title: 'Settings',
    href: 'dashboard/settings',
    isActive: false,
    disabled: true,
  },
]
""",
            "\n",
            "Dashboard obsolete topNav data",
        ),
    ],
)


# 2. TopNav 不再使用横向滚动。
#    七个业务入口保持单行，Search 不能挤占导航空间。
patch(
    "web/src/components/layout/top-nav.tsx",
    [
        (
            "'hidden min-w-0 flex-1 items-center gap-4 overflow-x-auto whitespace-nowrap lg:flex xl:gap-6'",
            "'hidden flex-none items-center gap-3 whitespace-nowrap lg:flex xl:gap-4'",
            "TopNav desktop layout",
        ),
    ],
)


# 3. Search 在桌面导航空间紧张时缩为图标。
#    2xl 屏幕才恢复文字搜索框。
patch(
    "web/src/components/search.tsx",
    [
        (
            "'group relative h-8 w-full flex-1 justify-start rounded-md bg-muted/25 text-sm font-normal text-muted-foreground shadow-none hover:bg-accent sm:w-40 sm:pe-12 md:flex-none lg:w-52 xl:w-64'",
            "'group relative h-8 w-full flex-1 justify-start rounded-md bg-muted/25 text-sm font-normal text-muted-foreground shadow-none hover:bg-accent sm:w-40 sm:pe-12 md:flex-none lg:w-8 lg:flex-none lg:justify-center lg:px-0 lg:pe-0 2xl:w-40 2xl:justify-start 2xl:px-3 2xl:pe-12'",
            "Search responsive width",
        ),
        (
            "className='absolute inset-s-1.5 top-1/2 -translate-y-1/2'",
            "className='absolute inset-s-1.5 top-1/2 -translate-y-1/2 lg:static lg:translate-y-0 2xl:absolute 2xl:inset-s-1.5 2xl:top-1/2 2xl:-translate-y-1/2'",
            "Search icon responsive position",
        ),
        (
            "<span className='ms-4'>{placeholder}</span>",
            "<span className='ms-4 lg:hidden 2xl:inline'>{placeholder}</span>",
            "Search placeholder responsive visibility",
        ),
        (
            "className='pointer-events-none absolute inset-e-[0.3rem] top-[0.3rem] hidden h-5 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 select-none group-hover:bg-accent sm:flex'",
            "className='pointer-events-none absolute inset-e-[0.3rem] top-[0.3rem] hidden h-5 items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 select-none group-hover:bg-accent sm:flex lg:hidden 2xl:flex'",
            "Search shortcut responsive visibility",
        ),
    ],
)


# 4. 全局 Header 保留唯一用户入口 NavUser。
#    删除顶部重复的 ProfileDropdown。
patch(
    "web/src/components/layout/authenticated-layout.tsx",
    [
        (
            "import { ProfileDropdown } from '@/components/profile-dropdown'\n",
            "",
            "ProfileDropdown import",
        ),
        (
            "              <ProfileDropdown />\n",
            "",
            "ProfileDropdown render",
        ),
    ],
)


# 5. 检查项目中 Header 的 JSX 使用位置，方便发现其他重复渲染。
print("\nHeader JSX 使用位置：")
for file in (ROOT / "web/src").rglob("*.tsx"):
    source = file.read_text(encoding="utf-8")
    if "<Header" in source:
        print(f"  {file.relative_to(ROOT)}")

print("\n布局与导航修改完成。")
