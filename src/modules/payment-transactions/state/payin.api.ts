import { restClient } from '@/api/rest-client'
import type { BaseResponse, ListResponse } from '@/types/api-response'
import type { PayinItem, PayinListParams } from '@/modules/payment-transactions/state/payin.types'

const getPayin = async (params: PayinListParams = {}) => {
  const response = await restClient.post<ListResponse<PayinItem>>('/merchant/payment/search', params)
  return response.data
}

const getDetailPayin = async (payload: { transactionId: string }) => {
  const response = await restClient.post<BaseResponse & { data?: PayinItem }>('/merchant/payment/detail', payload)
  return response.data
}

const exportPayment = async (params: PayinListParams = {}) => {
  const response = await restClient.post<Blob | BaseResponse>('/merchant/payment/export', params, {
    responseType: 'blob',
    skipEncryption: true,
  } as never)

  return response.data
}

export const PayinApi = {
  getPayin,
  getDetailPayin,
  exportPayment,
}
