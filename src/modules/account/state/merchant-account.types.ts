export interface MerchantAccount {
  merchantId: string
  merchant_name?: string
  merchantName?: string
  contact_name?: string
  contact_phone?: string
  email?: string
  address?: string
  province_code?: string
  district_code?: string
  ward_code?: string
  logo?: string
  ccid_1?: string
  ccid_2?: string
  com_doc_id?: string
  file_contracts?: string[]
  tax_id?: string
  represent_name?: string
  represent_position?: string
  settlementInfo?: {
    settlementDay?: number
    settlementTime?: number
    transferTime?: number
  }
  [key: string]: unknown
}

export interface MerchantIntegrationKey {
  partnerId?: string
  publicKey?: string
  publicKeyMerchant?: string
  payinCallbackURL?: string
  payoutCallbackURL?: string
}

export interface MerchantAccountUpdatePayload {
  merchantId: string
  merchant_name?: string
  contact_name?: string
  contact_phone?: string
  email?: string
  address?: string
  wardCode?: string
  tax_id?: string
  represent_name?: string
  represent_position?: string
  settlementInfo?: {
    settlementDay?: number
    settlementTime?: number
    transferTime?: number
  }
  logo?: File | string
  ccid_1?: File | string
  ccid_2?: File | string
  com_doc_id?: File | string
  file_contracts?: (File | string)[]
  [key: string]: unknown
}

export interface IntegrationKeyPayload {
  partnerId?: string
  publicKey?: string
  publicKeyMerchant?: string
  payinCallbackURL?: string
  payoutCallbackURL?: string
}
