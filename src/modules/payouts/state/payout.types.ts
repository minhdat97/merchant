import type { BaseQueryParams } from '@/types/base-query'

export interface PayoutItem {
  _id?: string
  transactionId: string
  merchantId?: string
  merchantName?: string
  partnerTransaction?: string
  supplierTransaction?: string
  bankTransaction?: string
  amount: number
  fee?: number
  total?: number
  content?: string
  state: string
  supplier?: string
  approvedAt?: string
  finishedAt?: string
  createdAt: string
  bankError?: {
    code?: string
    message?: string[]
  }
  beneficiary?: {
    accountNumber?: string
    accountName?: string
    accountType?: string
    bankCode?: string
    swiftCode?: string
    bankName?: string
    transferType?: string
  }
  [key: string]: unknown
}

export interface PayoutStatisticSummary {
  totalStatistic?: {
    totalAmount?: number
    count?: number
  }
  todayStatistic?: {
    totalAmount?: number
    count?: number
  }
}

export interface PayoutProcessReviewPayload {
  transactionList: Array<{
    transactionId: string
    state: string
    bankTransaction?: string
  }>
}

export interface PayoutCreatePayload {
  merchantId: string
  amount: number
  beneficiary: {
    accountNumber: string
    accountName?: string
    bankCode?: string
    bankName?: string
    swiftCode?: string
    transferType?: string
    accountType?: string
  }
  content: string
}

export interface PayoutBank {
  en?: string
  vi?: string
  shortName?: string
  swiftCode: string
}

export type PayoutListParams = BaseQueryParams
