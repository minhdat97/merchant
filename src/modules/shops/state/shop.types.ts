import type { BaseQueryParams } from '@/types/base-query'

export interface ShopItem {
  _id?: string
  shopId: string
  name?: string
  merchantId?: string
  merchantName?: string
  address?: string
  hotline?: string
  active?: number
  terminalId?: string
  terminalName?: string
  terminalStatus?: string
  mbAccountNumber?: string
  provinceCode?: string
  districtCode?: string
  wardCode?: string
  images?: string[]
  createdAt?: string
  updatedAt?: string
  [key: string]: unknown
}

export interface ShopCategory {
  id?: string
  type?: string
  keywords?: string
  updated_at?: string
  vi?: {
    name?: string
    description?: string
  }
  image?: string
  [key: string]: unknown
}

export interface ShopCreatePayload {
  name: string
  merchantId: string
  wardCode: string
  address: string
  images?: (File | string)[]
}

export interface ShopUpdatePayload {
  shopId: string
  active?: number
  hotline?: string
  images?: (File | string)[]
  [key: string]: unknown
}

export type ShopListParams = BaseQueryParams
