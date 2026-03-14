'use client'

import * as React from 'react'
import { Link } from 'react-router-dom'

import i18n from '@/app/i18n'
import { selectLocale } from '@/state/app/app.slice'
import { Logo } from '@/components/logo'
import { NavMain } from '@/components/nav-main'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { menuScopeConfig } from '@/core/navigation/menu-scope-config'
import { useAppSelector } from '@/app/hooks'
import { selectMerchantInfo, selectUser } from '@/state/auth/auth.slice'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAppSelector(selectUser)
  const merchant = useAppSelector(selectMerchantInfo)
  const locale = useAppSelector(selectLocale)

  const navGroups = React.useMemo(() => {
    const titleByKey: Record<string, string> = {
      statistics: i18n.t('menu.statistics', { lng: locale, defaultValue: 'Báo cáo' }),
      'wallet-balance': i18n.t('menu.balanceManagement', { lng: locale, defaultValue: 'Quản lý ví' }),
      shops: i18n.t('menu.storeList', { lng: locale, defaultValue: 'Danh mục cửa hàng' }),
      transactions: i18n.t('menu.transactionList', { lng: locale, defaultValue: 'Giao dịch thanh toán' }),
      payout: i18n.t('menu.payout', { lng: locale, defaultValue: 'Vận hành chi hộ' }),
    }

    return menuScopeConfig.map(group => ({
      label: group.label,
      items: group.items.map(item => ({
        title: titleByKey[item.key] || item.title,
        url: item.path ?? '#',
        icon: item.icon,
        items: item.children?.map(child => ({
          title: child.title,
          url: child.path,
        })),
      })),
    }))
  }, [locale])

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Logo size={24} className="text-current" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Bitcake Merchant</span>
                  <span className="truncate text-xs">Console V2</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map(group => (
          <NavMain key={group.label} label={group.label} items={group.items} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: user?.username || 'Unknown User',
            email: merchant?.email || 'no-session@local',
            avatar: '',
          }}
        />
      </SidebarFooter>
    </Sidebar>
  )
}
