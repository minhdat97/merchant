import { call, put, takeLatest } from 'redux-saga/effects'

import { HistoryWalletApi } from '@/modules/wallet/state/history-wallet.api'
import { historyWalletActions } from '@/modules/wallet/state/history-wallet.slice'
import type { WalletHistoryItem } from '@/modules/wallet/state/history-wallet.types'
import type { ListResponse } from '@/types/api-response'
import type { BaseQueryParams } from '@/types/base-query'

const HISTORY_WALLET_SUCCESS_CODE = 104003
const WALLET_BALANCE_SUCCESS_CODE = 104002

function* getHistoryWalletWorker(action: ReturnType<typeof historyWalletActions.getHistoryWalletRequest>) {
  try {
    const response: ListResponse<WalletHistoryItem> = yield call(HistoryWalletApi.getHistoryWallet, action.payload ?? {})

    if (response.code !== HISTORY_WALLET_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy lịch sử ví thất bại')
    }

    yield put(
      historyWalletActions.getHistoryWalletSuccess({
        items: response.data.items ?? [],
        itemTotal: response.data.itemTotal ?? 0,
      }),
    )
  } catch (error) {
    yield put(
      historyWalletActions.getHistoryWalletFailure(
        error instanceof Error ? error.message : 'Lấy lịch sử ví thất bại',
      ),
    )
  }
}

function* getWalletBalanceWorker(action: ReturnType<typeof historyWalletActions.getWalletBalanceRequest>) {
  try {
    const response: { code: number; message: string; data?: { cash?: number } } = yield call(
      HistoryWalletApi.getWalletBalance,
      action.payload ?? {},
    )

    if (response.code !== WALLET_BALANCE_SUCCESS_CODE) {
      throw new Error(response.message || 'Lấy số dư ví thất bại')
    }

    yield put(historyWalletActions.getWalletBalanceSuccess(response.data?.cash ?? 0))
  } catch (error) {
    yield put(
      historyWalletActions.getWalletBalanceFailure(error instanceof Error ? error.message : 'Lấy số dư ví thất bại'),
    )
  }
}

export const historyWalletSagaAction = {
  getHistoryWallet: (input?: BaseQueryParams) => historyWalletActions.getHistoryWalletRequest(input),
  getWalletBalance: (input?: BaseQueryParams) => historyWalletActions.getWalletBalanceRequest(input),
  setExporting: (value: boolean) => historyWalletActions.setHistoryWalletExporting(value),
}

export default function* historyWalletWatcher() {
  yield takeLatest(historyWalletActions.getHistoryWalletRequest.type, getHistoryWalletWorker)
  yield takeLatest(historyWalletActions.getWalletBalanceRequest.type, getWalletBalanceWorker)
}
