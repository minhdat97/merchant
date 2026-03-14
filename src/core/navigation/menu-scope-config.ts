import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeftRight,
  ChartNoAxesCombined,
  HandCoins,
  Store,
  Wallet,
} from 'lucide-react'

export interface MenuScopeSubItem {
  key: string
  title: string
  path: string
  scope: string[]
}

export interface MenuScopeItem {
  key: string
  title: string
  scope: string[]
  path?: string
  icon: LucideIcon
  children?: MenuScopeSubItem[]
}

export interface MenuScopeGroup {
  key: string
  label: string
  items: MenuScopeItem[]
}

export const menuScopeConfig: MenuScopeGroup[] = [
  {
    key: 'merchant-operations',
    label: 'Merchant',
    items: [
      {
        key: 'statistics',
        title: 'Báo cáo',
        scope: ['payment.getAll', 'payment.get'],
        path: '/thong-ke',
        icon: ChartNoAxesCombined,
      },
      {
        key: 'wallet-balance',
        title: 'Quản lý ví',
        scope: ['balance.getAll', 'balance.get'],
        path: '/quan-ly-so-du',
        icon: Wallet,
      },
      {
        key: 'shops',
        title: 'Danh mục cửa hàng',
        scope: ['shop.getAll', 'shop.get'],
        path: '/danh-sach-cua-hang',
        icon: Store,
      },
      {
        key: 'transactions',
        title: 'Giao dịch thanh toán',
        scope: ['payment.getAll', 'payment.get'],
        path: '/danh-sach-giao-dich',
        icon: ArrowLeftRight,
      },
      {
        key: 'payout',
        title: 'Vận hành chi hộ',
        scope: ['payout.getAll', 'payout.get'],
        path: '/danh-sach-chi-ho',
        icon: HandCoins,
      },
    ],
  },
]
