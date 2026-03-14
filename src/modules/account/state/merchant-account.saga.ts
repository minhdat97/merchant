import { call, put, takeLatest } from 'redux-saga/effects'

import { MerchantAccountApi } from '@/modules/account/state/merchant-account.api'
import { merchantAccountActions } from '@/modules/account/state/merchant-account.slice'
import type {
  IntegrationKeyPayload,
  MerchantAccount,
  MerchantAccountUpdatePayload,
  MerchantIntegrationKey,
} from '@/modules/account/state/merchant-account.types'
import { unwrapUploadResponse } from '@/types/api-response'
import type { BaseResponse } from '@/types/api-response'

const MERCHANT_DETAIL_SUCCESS_CODE = 110000
const MERCHANT_UPDATE_SUCCESS_CODE = 112000
const MERCHANT_INTEGRATION_GET_SUCCESS_CODE = 211000
const MERCHANT_INTEGRATION_SAVE_SUCCESS_CODE = 210000
const UPLOAD_SUCCESS_CODE = 1000

const uploadSingleFile = async (merchantId: string, key: string, input?: File | string) => {
  if (!input) {
    return ''
  }

  if (typeof input === 'string') {
    return input
  }

  const raw = await MerchantAccountApi.uploadFile(merchantId, key, input)
  const normalized = unwrapUploadResponse(raw)

  if (normalized.code !== UPLOAD_SUCCESS_CODE || !normalized.data?.path) {
    throw new Error(normalized.message || 'Upload tệp thất bại')
  }

  return normalized.data.path
}

const uploadMultiFiles = async (merchantId: string, key: string, inputs?: (File | string)[]) => {
  if (!inputs?.length) {
    return [] as string[]
  }

  const results: string[] = []

  for (const input of inputs) {
    if (typeof input === 'string') {
      if (input) {
        results.push(input)
      }
      continue
    }

    const raw = await MerchantAccountApi.uploadFile(merchantId, key, input)
    const normalized = unwrapUploadResponse(raw)

    if (normalized.code !== UPLOAD_SUCCESS_CODE || !normalized.data?.path) {
      throw new Error(normalized.message || 'Upload tệp thất bại')
    }

    results.push(normalized.data.path)
  }

  return results
}

function* getMerchantDetailWorker(action: ReturnType<typeof merchantAccountActions.getMerchantDetailRequest>) {
  try {
    const response: BaseResponse & { data?: MerchantAccount } = yield call(MerchantAccountApi.getMerchantDetail, action.payload)

    if (response.code !== MERCHANT_DETAIL_SUCCESS_CODE) {
      throw new Error(response.message || 'Không lấy được thông tin đối tác')
    }

    yield put(merchantAccountActions.getMerchantDetailSuccess(response.data ?? null))
  } catch (error) {
    yield put(
      merchantAccountActions.getMerchantDetailFailure(
        error instanceof Error ? error.message : 'Không lấy được thông tin đối tác',
      ),
    )
  }
}

function* updateMerchantWorker(action: ReturnType<typeof merchantAccountActions.updateMerchantRequest>) {
  try {
    const payload: MerchantAccountUpdatePayload = action.payload.input

    const logo: string = yield call(uploadSingleFile, payload.merchantId, 'logo', payload.logo)
    const ccid1: string = yield call(uploadSingleFile, payload.merchantId, 'ccid_1', payload.ccid_1)
    const ccid2: string = yield call(uploadSingleFile, payload.merchantId, 'ccid_2', payload.ccid_2)
    const comDocId: string = yield call(uploadSingleFile, payload.merchantId, 'com_doc_id', payload.com_doc_id)
    const contracts: string[] = yield call(uploadMultiFiles, payload.merchantId, 'contract', payload.file_contracts)

    const response: BaseResponse = yield call(MerchantAccountApi.updateMerchant, {
      ...payload,
      ...(logo ? { logo } : {}),
      ...(ccid1 ? { ccid_1: ccid1 } : {}),
      ...(ccid2 ? { ccid_2: ccid2 } : {}),
      ...(comDocId ? { com_doc_id: comDocId } : {}),
      ...(contracts.length ? { file_contracts: contracts } : {}),
    })

    if (response.code !== MERCHANT_UPDATE_SUCCESS_CODE) {
      throw new Error(response.message || 'Cập nhật thông tin đối tác thất bại')
    }

    yield put(merchantAccountActions.updateMerchantSuccess())
    action.payload.onRefetch?.()
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(
      merchantAccountActions.updateMerchantFailure(
        error instanceof Error ? error.message : 'Cập nhật thông tin đối tác thất bại',
      ),
    )
  }
}

function* getIntegrationKeyWorker() {
  try {
    const response: BaseResponse & { data?: MerchantIntegrationKey } = yield call(MerchantAccountApi.getIntegrationKey)

    if (response.code !== MERCHANT_INTEGRATION_GET_SUCCESS_CODE) {
      throw new Error(response.message || 'Không lấy được integration key')
    }

    yield put(merchantAccountActions.getIntegrationKeySuccess(response.data ?? null))
  } catch (error) {
    yield put(
      merchantAccountActions.getIntegrationKeyFailure(
        error instanceof Error ? error.message : 'Không lấy được integration key',
      ),
    )
  }
}

function* saveIntegrationKeyWorker(action: ReturnType<typeof merchantAccountActions.saveIntegrationKeyRequest>) {
  try {
    const payload: IntegrationKeyPayload = action.payload.input

    const response: BaseResponse = yield call(MerchantAccountApi.createIntegrationKey, payload)

    if (response.code !== MERCHANT_INTEGRATION_SAVE_SUCCESS_CODE) {
      throw new Error(response.message || 'Lưu integration key thất bại')
    }

    yield put(merchantAccountActions.saveIntegrationKeySuccess())
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(
      merchantAccountActions.saveIntegrationKeyFailure(
        error instanceof Error ? error.message : 'Lưu integration key thất bại',
      ),
    )
  }
}

export const merchantAccountSagaAction = {
  getMerchantDetail: (merchantId: string) => merchantAccountActions.getMerchantDetailRequest({ merchantId }),
  updateMerchant: (input: MerchantAccountUpdatePayload, onSuccess?: () => void, onRefetch?: () => void) =>
    merchantAccountActions.updateMerchantRequest({ input, onSuccess, onRefetch }),
  getIntegrationKey: () => merchantAccountActions.getIntegrationKeyRequest(),
  saveIntegrationKey: (input: IntegrationKeyPayload, onSuccess?: () => void) =>
    merchantAccountActions.saveIntegrationKeyRequest({ input, onSuccess }),
}

export default function* merchantAccountWatcher() {
  yield takeLatest(merchantAccountActions.getMerchantDetailRequest.type, getMerchantDetailWorker)
  yield takeLatest(merchantAccountActions.updateMerchantRequest.type, updateMerchantWorker)
  yield takeLatest(merchantAccountActions.getIntegrationKeyRequest.type, getIntegrationKeyWorker)
  yield takeLatest(merchantAccountActions.saveIntegrationKeyRequest.type, saveIntegrationKeyWorker)
}
