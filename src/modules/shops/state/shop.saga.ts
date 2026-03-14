import { call, put, takeLatest } from 'redux-saga/effects'

import { ShopApi } from '@/modules/shops/state/shop.api'
import { shopActions } from '@/modules/shops/state/shop.slice'
import type { ShopCreatePayload, ShopItem, ShopUpdatePayload } from '@/modules/shops/state/shop.types'
import type { BaseResponse, ListResponse } from '@/types/api-response'
import { unwrapUploadResponse } from '@/types/api-response'
import type { BaseQueryParams } from '@/types/base-query'

const SHOP_LIST_SUCCESS_CODE = 130000
const SHOP_UPDATE_SUCCESS_CODE = 131000
const SHOP_CREATE_SUCCESS_CODE = 132000
const CATEGORY_LIST_SUCCESS_CODE = 1000

const uploadImages = async (images: (File | string)[] | undefined) => {
  if (!images?.length) {
    return [] as string[]
  }

  const results: string[] = []

  for (const image of images) {
    if (typeof image === 'string') {
      if (image) {
        results.push(image)
      }

      continue
    }

    const raw = await ShopApi.uploadImage(image)
    const normalized = unwrapUploadResponse(raw)

    if (normalized.code !== CATEGORY_LIST_SUCCESS_CODE || !normalized.data?.path) {
      throw new Error(normalized.message || 'Upload ảnh cửa hàng thất bại')
    }

    results.push(normalized.data.path)
  }

  return results
}

function* getShopsWorker(action: ReturnType<typeof shopActions.getShopsRequest>) {
  try {
    const response: ListResponse<ShopItem> = yield call(ShopApi.getShops, action.payload ?? {})

    if (response.code !== SHOP_LIST_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy danh sách cửa hàng thất bại')
    }

    yield put(
      shopActions.getShopsSuccess({
        items: response.data.items ?? [],
        itemTotal: response.data.itemTotal ?? 0,
      }),
    )
  } catch (error) {
    yield put(shopActions.getShopsFailure(error instanceof Error ? error.message : 'Lấy danh sách cửa hàng thất bại'))
  }
}

function* getShopDetailWorker(action: ReturnType<typeof shopActions.getShopDetailRequest>) {
  try {
    const response: ListResponse<ShopItem> = yield call(ShopApi.getShops, {
      filter: {
        shopId: action.payload.shopId,
      },
      paging: {
        start: 0,
        limit: 1,
      },
    })

    if (response.code !== SHOP_LIST_SUCCESS_CODE) {
      throw new Error(response.message || 'Không tìm thấy thông tin cửa hàng')
    }

    yield put(shopActions.getShopDetailSuccess(response.data.items?.[0] ?? null))
  } catch (error) {
    yield put(
      shopActions.getShopDetailFailure(error instanceof Error ? error.message : 'Không tìm thấy thông tin cửa hàng'),
    )
  }
}

function* createShopWorker(action: ReturnType<typeof shopActions.createShopRequest>) {
  try {
    const payload: ShopCreatePayload = action.payload.input

    const imagePaths: string[] = yield call(uploadImages, payload.images)

    const response: BaseResponse = yield call(ShopApi.createShop, {
      ...payload,
      images: imagePaths,
    })

    if (response.code !== SHOP_CREATE_SUCCESS_CODE) {
      throw new Error(response.message || 'Tạo cửa hàng thất bại')
    }

    yield put(shopActions.createShopSuccess())
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(shopActions.createShopFailure(error instanceof Error ? error.message : 'Tạo cửa hàng thất bại'))
  }
}

function* updateShopWorker(action: ReturnType<typeof shopActions.updateShopRequest>) {
  try {
    const payload: ShopUpdatePayload = action.payload.input
    const imagePaths: string[] = yield call(uploadImages, payload.images)

    const response: BaseResponse = yield call(ShopApi.updateShop, {
      ...payload,
      ...(imagePaths.length ? { images: imagePaths } : {}),
    })

    if (response.code !== SHOP_UPDATE_SUCCESS_CODE) {
      throw new Error(response.message || 'Cập nhật cửa hàng thất bại')
    }

    yield put(shopActions.updateShopSuccess())
    action.payload.onRefetch?.()
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(shopActions.updateShopFailure(error instanceof Error ? error.message : 'Cập nhật cửa hàng thất bại'))
  }
}

function* getCategoriesWorker() {
  try {
    const response: BaseResponse & { data?: unknown[] } = yield call(ShopApi.getCategories)

    if (response.code !== CATEGORY_LIST_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy danh mục cửa hàng thất bại')
    }

    yield put(shopActions.getCategoriesSuccess((response.data as never[]) ?? []))
  } catch (error) {
    yield put(
      shopActions.getCategoriesFailure(error instanceof Error ? error.message : 'Lấy danh mục cửa hàng thất bại'),
    )
  }
}

export const shopSagaAction = {
  getShops: (input?: BaseQueryParams) => shopActions.getShopsRequest(input),
  getShopDetail: (shopId: string) => shopActions.getShopDetailRequest({ shopId }),
  createShop: (input: ShopCreatePayload, onSuccess?: () => void) =>
    shopActions.createShopRequest({ input, onSuccess }),
  updateShop: (input: ShopUpdatePayload, onSuccess?: () => void, onRefetch?: () => void) =>
    shopActions.updateShopRequest({ input, onSuccess, onRefetch }),
  getCategories: () => shopActions.getCategoriesRequest(),
  resetSelectedShop: () => shopActions.resetSelectedShop(),
}

export default function* shopWatcher() {
  yield takeLatest(shopActions.getShopsRequest.type, getShopsWorker)
  yield takeLatest(shopActions.getShopDetailRequest.type, getShopDetailWorker)
  yield takeLatest(shopActions.createShopRequest.type, createShopWorker)
  yield takeLatest(shopActions.updateShopRequest.type, updateShopWorker)
  yield takeLatest(shopActions.getCategoriesRequest.type, getCategoriesWorker)
}
