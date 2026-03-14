import type { BaseQueryParams } from '@/types/base-query'

export interface WalletHistoryItem {
  id: number
  merchantId: number
  transaction: string
  change: string
  type: string
  amount: number
  description: string
  createdAt: string
  updatedAt?: string
  balance: {
    before: {
      cash: number
    }
    after: {
      cash: number
    }
  }
  referData?: Record<string, unknown>
}

export type WalletHistoryListParams = BaseQueryParams

export interface WalletBalanceData {
  cash: number
}
