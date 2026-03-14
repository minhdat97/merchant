import { combineReducers } from '@reduxjs/toolkit'

import appReducer from '@/state/app/app.slice'
import authReducer from '@/state/auth/auth.slice'
import balanceReducer from '@/modules/wallet-adjustment/state/balance.slice'
import historyWalletReducer from '@/modules/wallet/state/history-wallet.slice'
import locationReducer from '@/state/location/location.slice'
import merchantAccountReducer from '@/modules/account/state/merchant-account.slice'
import payinReducer from '@/modules/payment-transactions/state/payin.slice'
import payoutReducer from '@/modules/payouts/state/payout.slice'
import shopReducer from '@/modules/shops/state/shop.slice'
import statisticReducer from '@/modules/reports/state/statistic.slice'

export const rootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  statistic: statisticReducer,
  historyWallet: historyWalletReducer,
  payin: payinReducer,
  payout: payoutReducer,
  shop: shopReducer,
  balance: balanceReducer,
  location: locationReducer,
  merchantAccount: merchantAccountReducer,
})

export type RootReducerState = ReturnType<typeof rootReducer>
