import { restClient } from '@/api/rest-client'
import type { BaseResponse, ListResponse } from '@/types/api-response'
import type {
  PayoutBank,
  PayoutCreatePayload,
  PayoutItem,
  PayoutListParams,
  PayoutProcessReviewPayload,
  PayoutStatisticSummary,
} from '@/modules/payouts/state/payout.types'

const getPayout = async (params: PayoutListParams = {}) => {
  const response = await restClient.post<ListResponse<PayoutItem>>('/merchant/payout/search', params)
  return response.data
}

const getPayoutStatistic = async (params: PayoutListParams = {}) => {
  const response = await restClient.post<BaseResponse & { data?: PayoutStatisticSummary }>('/merchant/payout/statistic', params)
  return response.data
}

const processReview = async (payload: PayoutProcessReviewPayload) => {
  const response = await restClient.post<BaseResponse>('/merchant/payout/processReview', payload)
  return response.data
}

const exportPayout = async (params: PayoutListParams = {}) => {
  const response = await restClient.post<Blob | BaseResponse>('/merchant/payout/export', params, {
    responseType: 'blob',
    skipEncryption: true,
  } as never)

  return response.data
}

const createPayout = async (payload: PayoutCreatePayload) => {
  const response = await restClient.post<BaseResponse>('/merchant/payout/bo/create', payload)
  return response.data
}

const getBanks = async (params: PayoutListParams = {}) => {
  const response = await restClient.post<BaseResponse & { data?: PayoutBank[] }>('/bank/list', params)
  return response.data
}

const detectBank = async (payload: { accountNumber: string; swiftCode: string }) => {
  const response = await restClient.post<BaseResponse>('/bank/detect', payload)
  return response.data
}

export const PayoutApi = {
  getPayout,
  getPayoutStatistic,
  processReview,
  exportPayout,
  createPayout,
  getBanks,
  detectBank,
}
