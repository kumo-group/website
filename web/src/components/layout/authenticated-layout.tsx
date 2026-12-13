import { useTranslation } from 'react-i18next'
import { Outlet, useRouterState } from '@tanstack/react-router'
import { getCookie } from '@/lib/cookies'
import { cn } from '@/lib/utils'
import { siteConfig } from '@/config/site'
import { stripLang } from '@/lib/locale-path'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { SkipToMain } from '@/components/skip-to-main'

import { Header } from '@/components/layout/header'
import { TopNav } from '@/components/layout/top-nav'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { LangSwitch } from '@/components/lang-switch'
import { ConfigDrawer } from '@/components/config-drawer'


type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  const { t } = useTranslation()
  const barePath = stripLang(pathname)
  const topNav = siteConfig.topNav.map((item) => ({
    title: t(item.titleKey),
    href: item.href,
    isActive:
      item.href === '/'
        ? barePath === '/'
        : barePath.startsWith(item.href),
  }))
  return (
    <SearchProvider>
      <LayoutProvider>
        <SidebarProvider defaultOpen={defaultOpen}>
          <SkipToMain />
          <AppSidebar />
          <SidebarInset
            className={cn(
              // Set content container, so we can use container queries
              '@container/content',

              // If layout is fixed, set the height
              // to 100svh to prevent overflow
              'has-data-[layout=fixed]:h-svh',

              // If layout is fixed and sidebar is inset,
              // set the height to 100svh - spacing (total margins) to prevent overflow
              'peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]'
            )}
          >
            <Header>
              <TopNav
                links={topNav}
                className='me-auto min-w-0 flex-1'
              />
              <Search />
              <LangSwitch />
              <ThemeSwitch />
              <ConfigDrawer />
            </Header>
            {children ?? <Outlet />}
          </SidebarInset>
        </SidebarProvider>
      </LayoutProvider>
    </SearchProvider>
  )
}
