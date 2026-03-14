import { restClient } from '@/api/rest-client'
import type { BaseResponse } from '@/types/api-response'
import type { BalanceChangePayload } from '@/modules/wallet-adjustment/state/balance.types'

const changeBalance = async (payload: BalanceChangePayload) => {
  const response = await restClient.post<BaseResponse>('/merchant/wallet/bo/changeBalance', payload)
  return response.data
}

export const BalanceApi = {
  changeBalance,
}
