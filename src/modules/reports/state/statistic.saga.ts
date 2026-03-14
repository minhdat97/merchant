import { call, put, takeLatest } from 'redux-saga/effects'

import { StatisticApi } from '@/modules/reports/state/statistic.api'
import { statisticActions } from '@/modules/reports/state/statistic.slice'
import type {
  ShopStatisticItem,
  StatisticSummary,
} from '@/modules/reports/state/statistic.types'
import type { BaseResponse } from '@/types/api-response'
import type { BaseQueryParams } from '@/types/base-query'

const STATISTIC_SUCCESS_CODE = 111000

type StatisticResponse = BaseResponse & {
  data?: StatisticSummary
}

type ShopStatisticResponse = BaseResponse & {
  data?: {
    items?: ShopStatisticItem[]
    itemTotal?: number
  }
}

function* getStatisticWorker(action: ReturnType<typeof statisticActions.getStatisticRequest>) {
  try {
    const response: StatisticResponse = yield call(StatisticApi.getStatistic, action.payload ?? {})

    if (response.code !== STATISTIC_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy thống kê thất bại')
    }

    yield put(statisticActions.getStatisticSuccess(response.data ?? null))
  } catch (error) {
    yield put(statisticActions.getStatisticFailure(error instanceof Error ? error.message : 'Lấy thống kê thất bại'))
  }
}

function* getShopStatisticWorker(action: ReturnType<typeof statisticActions.getShopStatisticRequest>) {
  try {
    const response: ShopStatisticResponse = yield call(StatisticApi.getShopStatistic, action.payload ?? {})

    if (response.code !== STATISTIC_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy thống kê theo shop thất bại')
    }

    yield put(
      statisticActions.getShopStatisticSuccess({
        items: response.data?.items ?? [],
        itemTotal: response.data?.itemTotal ?? 0,
      }),
    )
  } catch (error) {
    yield put(
      statisticActions.getShopStatisticFailure(
        error instanceof Error ? error.message : 'Lấy thống kê theo shop thất bại',
      ),
    )
  }
}

export const statisticSagaAction = {
  getStatistic: (input?: BaseQueryParams) => statisticActions.getStatisticRequest(input),
  getShopStatistic: (input?: BaseQueryParams) => statisticActions.getShopStatisticRequest(input),
  clearStatistic: () => statisticActions.clearStatisticState(),
}

export default function* statisticWatcher() {
  yield takeLatest(statisticActions.getStatisticRequest.type, getStatisticWorker)
  yield takeLatest(statisticActions.getShopStatisticRequest.type, getShopStatisticWorker)
}
