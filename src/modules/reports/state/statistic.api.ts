import { restClient } from '@/api/rest-client'
import type { BaseResponse } from '@/types/api-response'
import type {
  ShopStatisticItem,
  StatisticListParams,
  StatisticSummary,
} from '@/modules/reports/state/statistic.types'

interface StatisticResponse extends BaseResponse {
  data?: StatisticSummary
}

interface ShopStatisticResponse extends BaseResponse {
  data?: {
    items?: ShopStatisticItem[]
    itemTotal?: number
  }
}

const getStatistic = async (params: StatisticListParams = {}) => {
  const response = await restClient.post<StatisticResponse>('/merchant/statistic', params)
  return response.data
}

const getShopStatistic = async (params: StatisticListParams = {}) => {
  const response = await restClient.post<ShopStatisticResponse>('/merchant/statistic', params)
  return response.data
}

export const StatisticApi = {
  getStatistic,
  getShopStatistic,
}
