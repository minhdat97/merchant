import { restClient } from '@/api/rest-client'
import type { BaseResponse, ListResponse, UploadResponseRaw } from '@/types/api-response'
import type {
  IntegrationKeyPayload,
  MerchantAccount,
  MerchantAccountUpdatePayload,
  MerchantIntegrationKey,
} from '@/modules/account/state/merchant-account.types'

const searchMerchants = async (params: Record<string, unknown>) => {
  const response = await restClient.post<ListResponse<MerchantAccount>>('/merchant/search', params)
  return response.data
}

const getMerchantDetail = async (payload: { merchantId: string }) => {
  const response = await restClient.post<BaseResponse & { data?: MerchantAccount }>('/merchant/detail', payload)
  return response.data
}

const updateMerchant = async (payload: MerchantAccountUpdatePayload) => {
  const response = await restClient.put<BaseResponse>('/merchant', payload)
  return response.data
}

const getIntegrationKey = async () => {
  const response = await restClient.get<BaseResponse & { data?: MerchantIntegrationKey }>('/merchant/get-integration-key')
  return response.data
}

const createIntegrationKey = async (payload: IntegrationKeyPayload) => {
  const response = await restClient.post<BaseResponse>('/merchant/create-integration-key', payload)
  return response.data
}

const uploadFile = async (merchantId: string, key: string, file: File) => {
  const formData = new FormData()
  formData.append('merchantId', merchantId)
  formData.append(key, file)

  const response = await restClient.post<UploadResponseRaw>('/utility/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    skipEncryption: true,
  } as never)

  return response.data
}

export const MerchantAccountApi = {
  searchMerchants,
  getMerchantDetail,
  updateMerchant,
  getIntegrationKey,
  createIntegrationKey,
  uploadFile,
}
