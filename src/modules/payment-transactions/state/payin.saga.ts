import { call, put, takeLatest } from 'redux-saga/effects'

import { runExportJob } from '@/lib/export-job'
import { PayinApi } from '@/modules/payment-transactions/state/payin.api'
import { payinActions } from '@/modules/payment-transactions/state/payin.slice'
import type { PayinItem, PayinListParams } from '@/modules/payment-transactions/state/payin.types'
import type { BaseResponse, ListResponse } from '@/types/api-response'
import type { BaseQueryParams } from '@/types/base-query'

const PAYIN_LIST_SUCCESS_CODE = 140000
const PAYIN_DETAIL_SUCCESS_CODE = 140000

const exportFileName = () => {
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
  return `payin_${timestamp}.xlsx`
}

function* getPayinWorker(action: ReturnType<typeof payinActions.getPayinRequest>) {
  try {
    const response: ListResponse<PayinItem> = yield call(PayinApi.getPayin, action.payload ?? {})

    if (response.code !== PAYIN_LIST_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy danh sách giao dịch thất bại')
    }

    yield put(
      payinActions.getPayinSuccess({
        items: response.data.items ?? [],
        itemTotal: response.data.itemTotal ?? 0,
      }),
    )
  } catch (error) {
    yield put(payinActions.getPayinFailure(error instanceof Error ? error.message : 'Lấy danh sách giao dịch thất bại'))
  }
}

function* getPayinDetailWorker(action: ReturnType<typeof payinActions.getPayinDetailRequest>) {
  try {
    const response: BaseResponse & { data?: PayinItem } = yield call(PayinApi.getDetailPayin, action.payload)

    if (response.code !== PAYIN_DETAIL_SUCCESS_CODE || !response.data) {
      throw new Error(response.message || 'Không tìm thấy chi tiết giao dịch')
    }

    yield put(payinActions.getPayinDetailSuccess(response.data))
  } catch (error) {
    yield put(
      payinActions.getPayinDetailFailure(error instanceof Error ? error.message : 'Không tìm thấy chi tiết giao dịch'),
    )
  }
}

function* exportPaymentWorker(action: ReturnType<typeof payinActions.exportPaymentRequest>) {
  try {
    yield call(runExportJob, {
      request: () => PayinApi.exportPayment(action.payload.input),
      fallbackFileName: action.payload.fileName || exportFileName(),
    })

    yield put(payinActions.exportPaymentSuccess())
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(payinActions.exportPaymentFailure(error instanceof Error ? error.message : 'Export giao dịch thất bại'))
  }
}

export const payinSagaAction = {
  getPayin: (input?: BaseQueryParams) => payinActions.getPayinRequest(input),
  getPayinDetail: (transactionId: string) => payinActions.getPayinDetailRequest({ transactionId }),
  exportPayment: (input: PayinListParams, fileName?: string, onSuccess?: () => void) =>
    payinActions.exportPaymentRequest({ input, fileName, onSuccess }),
  resetDetail: () => payinActions.resetPayinDetail(),
}

export default function* payinWatcher() {
  yield takeLatest(payinActions.getPayinRequest.type, getPayinWorker)
  yield takeLatest(payinActions.getPayinDetailRequest.type, getPayinDetailWorker)
  yield takeLatest(payinActions.exportPaymentRequest.type, exportPaymentWorker)
}
