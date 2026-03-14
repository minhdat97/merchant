import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type {
  WalletHistoryItem,
  WalletHistoryListParams,
} from '@/modules/wallet/state/history-wallet.types'

interface HistoryWalletState {
  loading: boolean
  balanceLoading: boolean
  isExporting: boolean
  history: WalletHistoryItem[]
  balance: number
  total: number
  error: string | null
  lastListParams: WalletHistoryListParams
}

const initialState: HistoryWalletState = {
  loading: false,
  balanceLoading: false,
  isExporting: false,
  history: [],
  balance: 0,
  total: 0,
  error: null,
  lastListParams: {},
}

const historyWalletSlice = createSlice({
  name: 'historyWallet',
  initialState,
  reducers: {
    getHistoryWalletRequest: (state, action: PayloadAction<WalletHistoryListParams | undefined>) => {
      state.loading = true
      state.error = null
      state.lastListParams = action.payload ?? {}
    },
    getHistoryWalletSuccess: (
      state,
      action: PayloadAction<{ items: WalletHistoryItem[]; itemTotal: number }>,
    ) => {
      state.loading = false
      state.history = action.payload.items
      state.total = action.payload.itemTotal
    },
    getHistoryWalletFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.history = []
      state.total = 0
    },
    getWalletBalanceRequest: (state, _action: PayloadAction<WalletHistoryListParams | undefined>) => {
      state.balanceLoading = true
      state.error = null
    },
    getWalletBalanceSuccess: (state, action: PayloadAction<number>) => {
      state.balanceLoading = false
      state.balance = action.payload
    },
    getWalletBalanceFailure: (state, action: PayloadAction<string>) => {
      state.balanceLoading = false
      state.error = action.payload
      state.balance = 0
    },
    setHistoryWalletExporting: (state, action: PayloadAction<boolean>) => {
      state.isExporting = action.payload
    },
  },
})

export const historyWalletActions = historyWalletSlice.actions

export const selectHistoryWalletLoading = (state: RootState) => state.historyWallet.loading
export const selectHistoryWalletBalanceLoading = (state: RootState) => state.historyWallet.balanceLoading
export const selectHistoryWalletExporting = (state: RootState) => state.historyWallet.isExporting
export const selectHistoryWallet = (state: RootState) => state.historyWallet.history
export const selectHistoryWalletBalance = (state: RootState) => state.historyWallet.balance
export const selectHistoryWalletTotal = (state: RootState) => state.historyWallet.total
export const selectHistoryWalletError = (state: RootState) => state.historyWallet.error

export default historyWalletSlice.reducer
