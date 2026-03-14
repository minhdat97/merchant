import type { ReactElement } from 'react'

import PayoutListPage from '@/modules/payouts/pages/payout-list-page'
import ShopCreatePage from '@/modules/shops/pages/shop-create-page'
import ShopDetailPage from '@/modules/shops/pages/shop-detail-page'
import ShopListPage from '@/modules/shops/pages/shop-list-page'
import TransactionListPage from '@/modules/payment-transactions/pages/transaction-list-page'
import BalanceAdjustPage from '@/modules/wallet-adjustment/pages/balance-adjust-page'
import WalletBalancePage from '@/modules/wallet/pages/wallet-balance-page'
import StatisticsPage from '@/modules/reports/pages/statistics-page'
import AccountInfoPage from '@/modules/account/pages/account-info-page'

export interface RouteMapEntry {
  key: string
  module: string
  path: string
  title: string
  requiredScopes: string[]
  element: ReactElement
}

export const protectedRouteMap: RouteMapEntry[] = [
  {
    key: 'statistics',
    module: 'thong-ke',
    path: '/thong-ke',
    title: 'Báo cáo',
    requiredScopes: ['payment.getAll', 'payment.get'],
    element: <StatisticsPage />,
  },
  {
    key: 'account-info',
    module: 'thong-tin-tai-khoan',
    path: '/thong-tin-tai-khoan',
    title: 'Thông tin doanh nghiệp',
    requiredScopes: [],
    element: <AccountInfoPage />,
  },
  {
    key: 'shop-list',
    module: 'cua-hang',
    path: '/danh-sach-cua-hang',
    title: 'Danh mục cửa hàng',
    requiredScopes: ['shop.getAll', 'shop.get'],
    element: <ShopListPage />,
  },
  {
    key: 'shop-create',
    module: 'cua-hang',
    path: '/danh-sach-cua-hang/tao-cua-hang',
    title: 'Tạo cửa hàng',
    requiredScopes: ['shop.getAll', 'shop.get'],
    element: <ShopCreatePage />,
  },
  {
    key: 'shop-detail',
    module: 'cua-hang',
    path: '/danh-sach-cua-hang/chi-tiet-cua-hang',
    title: 'Chi tiết cửa hàng',
    requiredScopes: ['shop.getAll', 'shop.get'],
    element: <ShopDetailPage />,
  },
  {
    key: 'transaction-list',
    module: 'giao-dich',
    path: '/danh-sach-giao-dich',
    title: 'Giao dịch thanh toán',
    requiredScopes: ['payment.getAll', 'payment.get'],
    element: <TransactionListPage />,
  },
  {
    key: 'payout-list',
    module: 'chi-ho',
    path: '/danh-sach-chi-ho',
    title: 'Vận hành chi hộ',
    requiredScopes: ['payout.getAll', 'payout.get'],
    element: <PayoutListPage />,
  },
  {
    key: 'wallet-management',
    module: 'quan-ly-so-du',
    path: '/quan-ly-so-du',
    title: 'Quản lý ví',
    requiredScopes: ['balance.getAll', 'balance.get'],
    element: <WalletBalancePage />,
  },
  {
    key: 'balance-adjust',
    module: 'cong-tru-so-du',
    path: '/cong-tru-so-du',
    title: 'Cộng trừ ví',
    requiredScopes: ['balance.change'],
    element: <BalanceAdjustPage />,
  },
]
