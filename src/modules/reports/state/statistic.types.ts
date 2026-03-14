import type { BaseQueryParams } from '@/types/base-query'

export interface StatisticSummary {
  totalStatistic: {
    totalAmount: number
    count: number
  }
  todayStatistic: {
    totalAmount: number
    count: number
  }
}

export interface ShopStatisticItem {
  _id?: string
  id?: string
  shopId?: string
  name?: string
  shopName?: string
  merchantId?: string
  merchantName?: string
  totalAmountToday?: number
  transactionCountToday?: number
  totalAmount?: number
  count?: number
  transactionCount?: number
  statistic?: {
    today?: {
      totalAmount?: number
      transactionCount?: number
      count?: number
    }
    sumary?: {
      totalAmount?: number
      transactionCount?: number
      count?: number
    }
    summary?: {
      totalAmount?: number
      transactionCount?: number
      count?: number
    }
  }
  todayStatistic?: {
    totalAmount?: number
    count?: number
  }
  totalStatistic?: {
    totalAmount?: number
    count?: number
  }
  vi?: {
    name?: string
  }
  [key: string]: unknown
}

export type StatisticListParams = BaseQueryParams
