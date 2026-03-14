import { call, put, takeLatest } from 'redux-saga/effects'

import { BalanceApi } from '@/modules/wallet-adjustment/state/balance.api'
import { balanceActions } from '@/modules/wallet-adjustment/state/balance.slice'
import type { BalanceChangePayload } from '@/modules/wallet-adjustment/state/balance.types'
import type { BaseResponse } from '@/types/api-response'

const BALANCE_CHANGE_SUCCESS_CODE = 1000

function* changeBalanceWorker(action: ReturnType<typeof balanceActions.changeBalanceRequest>) {
  try {
    const payload: BalanceChangePayload = action.payload.input

    const response: BaseResponse = yield call(BalanceApi.changeBalance, payload)

    if (response.code !== BALANCE_CHANGE_SUCCESS_CODE) {
      throw new Error(response.message || 'Cộng trừ số dư thất bại')
    }

    yield put(balanceActions.changeBalanceSuccess())
    action.payload.onRefetch?.()
    action.payload.onSuccess?.()
  } catch (error) {
    yield put(
      balanceActions.changeBalanceFailure(error instanceof Error ? error.message : 'Cộng trừ số dư thất bại'),
    )
  }
}

export const balanceSagaAction = {
  changeBalance: (input: BalanceChangePayload, onSuccess?: () => void, onRefetch?: () => void) =>
    balanceActions.changeBalanceRequest({ input, onSuccess, onRefetch }),
}

export default function* balanceWatcher() {
  yield takeLatest(balanceActions.changeBalanceRequest.type, changeBalanceWorker)
}
