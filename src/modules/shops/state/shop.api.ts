import { restClient } from '@/api/rest-client'
import type { BaseResponse, ListResponse, UploadResponseRaw } from '@/types/api-response'
import type { ShopCategory, ShopCreatePayload, ShopItem, ShopListParams, ShopUpdatePayload } from '@/modules/shops/state/shop.types'

const getShops = async (params: ShopListParams = {}) => {
  const response = await restClient.post<ListResponse<ShopItem>>('/merchant/shop/search', params)
  return response.data
}

const updateShop = async (payload: ShopUpdatePayload) => {
  const response = await restClient.post<BaseResponse>('/merchant/shop/update', payload)
  return response.data
}

const createShop = async (payload: ShopCreatePayload) => {
  const response = await restClient.post<BaseResponse>('/merchant/shop/create', payload)
  return response.data
}

const getCategories = async (params: ShopListParams = {}) => {
  const response = await restClient.post<BaseResponse & { data?: ShopCategory[] }>('/category/list', params)
  return response.data
}

const uploadImage = async (file: File) => {
  const formData = new FormData()
  formData.append('image', file)

  const response = await restClient.post<UploadResponseRaw>('/utility/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    skipEncryption: true,
  } as never)

  return response.data
}

export const ShopApi = {
  getShops,
  updateShop,
  createShop,
  getCategories,
  uploadImage,
}
