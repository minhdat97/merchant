import { restClient } from '@/api/rest-client'
import type { BaseResponse, ListResponse } from '@/types/api-response'
import type {
  WalletHistoryItem,
  WalletHistoryListParams,
} from '@/modules/wallet/state/history-wallet.types'

const getHistoryWallet = async (params: WalletHistoryListParams = {}) => {
  const response = await restClient.post<ListResponse<WalletHistoryItem>>('/merchant/wallet/history', params)
  return response.data
}

const exportWallet = async (params: WalletHistoryListParams = {}) => {
  const response = await restClient.post<Blob | BaseResponse>('/merchant/wallet/export', params, {
    responseType: 'blob',
    skipEncryption: true,
  } as never)

  return response.data
}

const getWalletBalance = async (params: WalletHistoryListParams = {}) => {
  const response = await restClient.post<BaseResponse & { data?: { cash?: number } }>(
    '/merchant/wallet/balance',
    params,
  )
  return response.data
}

export const HistoryWalletApi = {
  getHistoryWallet,
  exportWallet,
  getWalletBalance,
}
