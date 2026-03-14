import { all, fork } from 'redux-saga/effects'

import authWatcher from '@/state/auth/auth.saga'
import balanceWatcher from '@/modules/wallet-adjustment/state/balance.saga'
import historyWalletWatcher from '@/modules/wallet/state/history-wallet.saga'
import locationWatcher from '@/state/location/location.saga'
import merchantAccountWatcher from '@/modules/account/state/merchant-account.saga'
import payinWatcher from '@/modules/payment-transactions/state/payin.saga'
import payoutWatcher from '@/modules/payouts/state/payout.saga'
import shopWatcher from '@/modules/shops/state/shop.saga'
import statisticWatcher from '@/modules/reports/state/statistic.saga'

export default function* rootSaga() {
  yield all([
    fork(authWatcher),
    fork(statisticWatcher),
    fork(historyWalletWatcher),
    fork(payinWatcher),
    fork(payoutWatcher),
    fork(shopWatcher),
    fork(balanceWatcher),
    fork(locationWatcher),
    fork(merchantAccountWatcher),
  ])
}
