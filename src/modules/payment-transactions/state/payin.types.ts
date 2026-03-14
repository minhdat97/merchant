import type { BaseQueryParams } from '@/types/base-query'

export interface PayinHistoryItem {
  state: string
  description: string
  target: string
  data: string
  createdAt: string
}

export interface PayinItem {
  _id?: string
  transactionId: string
  merchantId?: string
  merchantName?: string
  shopId?: string
  shopName?: string
  partnerTransaction?: string
  supplierTransaction?: string
  bankTransaction?: string
  supplier?: string
  state: string
  method?: string
  methodName?: string
  amount: number
  fee?: number
  total?: number
  createdAt: string
  paidAt?: string
  remitterInfo?: {
    number?: string
    fullName?: string
    bankCode?: string
    bankName?: string
    swiftCode?: string
    content?: string
  }
  settlement?: {
    id?: string
    state?: string
    settledAt?: string
  }
  history?: PayinHistoryItem[]
  [key: string]: unknown
}

export type PayinListParams = BaseQueryParams
