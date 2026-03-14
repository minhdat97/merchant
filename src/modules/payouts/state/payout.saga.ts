import { call, put, takeLatest } from 'redux-saga/effects'

import { runExportJob } from '@/lib/export-job'
import { PayoutApi } from '@/modules/payouts/state/payout.api'
import { payoutActions } from '@/modules/payouts/state/payout.slice'
import type {
  PayoutCreatePayload,
  PayoutItem,
  PayoutListParams,
  PayoutProcessReviewPayload,
  PayoutStatisticSummary,
} from '@/modules/payouts/state/payout.types'
import type { BaseResponse, ListResponse } from '@/types/api-response'
import type { BaseQueryParams } from '@/types/base-query'

const PAYOUT_LIST_SUCCESS_CODE = 155000
const PAYOUT_PROCESS_REVIEW_SUCCESS_CODE = 156000
const PAYOUT_STATISTIC_SUCCESS_CODE = 157000
const PAYOUT_CREATE_SUCCESS_CODE = 151000
const PAYOUT_BANK_LIST_SUCCESS_CODE = 1000

const exportFileName = () => {
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
  return `payout_${timestamp}.xlsx`
}

function* getPayoutWorker(action: ReturnType<typeof payoutActions.getPayoutRequest>) {
  try {
    const response: ListResponse<PayoutItem> = yield call(PayoutApi.getPayout, action.payload ?? {})

    if (response.code !== PAYOUT_LIST_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy danh sách chi hộ thất bại')
    }

    yield put(
      payoutActions.getPayoutSuccess({
        items: response.data.items ?? [],
        itemTotal: response.data.itemTotal ?? 0,
      }),
    )
  } catch (error) {
    yield put(payoutActions.getPayoutFailure(error instanceof Error ? error.message : 'Lấy danh sách chi hộ thất bại'))
  }
}

function* getPayoutStatisticWorker(action: ReturnType<typeof payoutActions.getPayoutStatisticRequest>) {
  try {
    const response: BaseResponse & { data?: PayoutStatisticSummary } = yield call(
      PayoutApi.getPayoutStatistic,
      action.payload ?? {},
    )

    if (response.code !== PAYOUT_STATISTIC_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy thống kê chi hộ thất bại')
    }

    yield put(payoutActions.getPayoutStatisticSuccess(response.data ?? null))
  } catch (error) {
    yield put(
      payoutActions.getPayoutStatisticFailure(
        error instanceof Error ? error.message : 'Lấy thống kê chi hộ thất bại',
      ),
    )
  }
}

function* processReviewWorker(action: ReturnType<typeof payoutActions.processReviewRequest>) {
  try {
    const payload: PayoutProcessReviewPayload = action.payload.input
    const response: BaseResponse = yield call(PayoutApi.processReview, payload)

    if (response.code !== PAYOUT_PROCESS_REVIEW_SUCCESS_CODE) {
      throw new Error(response.message || 'Process review thất bại')
    }

    yield put(payoutActions.processReviewSuccess())
    action.payload.onRefetch?.()
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(
      payoutActions.processReviewFailure(error instanceof Error ? error.message : 'Process review thất bại'),
    )
  }
}

function* createPayoutWorker(action: ReturnType<typeof payoutActions.createPayoutRequest>) {
  try {
    const payload: PayoutCreatePayload = action.payload.input
    const response: BaseResponse = yield call(PayoutApi.createPayout, payload)

    if (response.code !== PAYOUT_CREATE_SUCCESS_CODE) {
      throw new Error(response.message || 'Chuyển tiền đơn thất bại')
    }

    yield put(payoutActions.createPayoutSuccess())
    action.payload.onRefetch?.()
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(payoutActions.createPayoutFailure(error instanceof Error ? error.message : 'Chuyển tiền đơn thất bại'))
  }
}

function* getBanksWorker() {
  try {
    const response: BaseResponse & { data?: unknown[] } = yield call(PayoutApi.getBanks)

    if (response.code !== PAYOUT_BANK_LIST_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy danh sách ngân hàng thất bại')
    }

    yield put(payoutActions.getBanksSuccess((response.data as never[]) ?? []))
  } catch (error) {
    yield put(
      payoutActions.getBanksFailure(error instanceof Error ? error.message : 'Lấy danh sách ngân hàng thất bại'),
    )
  }
}

function* exportPayoutWorker(action: ReturnType<typeof payoutActions.exportPayoutRequest>) {
  try {
    yield call(runExportJob, {
      request: () => PayoutApi.exportPayout(action.payload.input),
      fallbackFileName: action.payload.fileName || exportFileName(),
    })

    yield put(payoutActions.exportPayoutSuccess())
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(payoutActions.exportPayoutFailure(error instanceof Error ? error.message : 'Export chi hộ thất bại'))
  }
}

export const payoutSagaAction = {
  getPayout: (input?: BaseQueryParams) => payoutActions.getPayoutRequest(input),
  getPayoutStatistic: (input?: BaseQueryParams) => payoutActions.getPayoutStatisticRequest(input),
  processReview: (input: PayoutProcessReviewPayload, onSuccess?: () => void, onRefetch?: () => void) =>
    payoutActions.processReviewRequest({ input, onSuccess, onRefetch }),
  createPayout: (input: PayoutCreatePayload, onSuccess?: () => void, onRefetch?: () => void) =>
    payoutActions.createPayoutRequest({ input, onSuccess, onRefetch }),
  getBanks: () => payoutActions.getBanksRequest(),
  exportPayout: (input: PayoutListParams, fileName?: string, onSuccess?: () => void) =>
    payoutActions.exportPayoutRequest({ input, fileName, onSuccess }),
  clearStatistic: () => payoutActions.clearPayoutStatistic(),
}

export default function* payoutWatcher() {
  yield takeLatest(payoutActions.getPayoutRequest.type, getPayoutWorker)
  yield takeLatest(payoutActions.getPayoutStatisticRequest.type, getPayoutStatisticWorker)
  yield takeLatest(payoutActions.processReviewRequest.type, processReviewWorker)
  yield takeLatest(payoutActions.createPayoutRequest.type, createPayoutWorker)
  yield takeLatest(payoutActions.getBanksRequest.type, getBanksWorker)
  yield takeLatest(payoutActions.exportPayoutRequest.type, exportPayoutWorker)
}
