import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type {
  PayoutBank,
  PayoutCreatePayload,
  PayoutItem,
  PayoutListParams,
  PayoutProcessReviewPayload,
  PayoutStatisticSummary,
} from '@/modules/payouts/state/payout.types'

interface PayoutState {
  loading: boolean
  actionLoading: boolean
  statisticLoading: boolean
  isExporting: boolean
  list: PayoutItem[]
  total: number
  statistic: PayoutStatisticSummary | null
  banks: PayoutBank[]
  error: string | null
  lastListParams: PayoutListParams
}

const initialState: PayoutState = {
  loading: false,
  actionLoading: false,
  statisticLoading: false,
  isExporting: false,
  list: [],
  total: 0,
  statistic: null,
  banks: [],
  error: null,
  lastListParams: {},
}

const payoutSlice = createSlice({
  name: 'payout',
  initialState,
  reducers: {
    getPayoutRequest: (state, action: PayloadAction<PayoutListParams | undefined>) => {
      state.loading = true
      state.error = null
      state.lastListParams = action.payload ?? {}
    },
    getPayoutSuccess: (state, action: PayloadAction<{ items: PayoutItem[]; itemTotal: number }>) => {
      state.loading = false
      state.list = action.payload.items
      state.total = action.payload.itemTotal
    },
    getPayoutFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.list = []
      state.total = 0
    },
    getPayoutStatisticRequest: (state, _action: PayloadAction<PayoutListParams | undefined>) => {
      state.statisticLoading = true
      state.error = null
    },
    getPayoutStatisticSuccess: (state, action: PayloadAction<PayoutStatisticSummary | null>) => {
      state.statisticLoading = false
      state.statistic = action.payload
    },
    getPayoutStatisticFailure: (state, action: PayloadAction<string>) => {
      state.statisticLoading = false
      state.error = action.payload
      state.statistic = null
    },
    processReviewRequest: (
      state,
      _action: PayloadAction<{ input: PayoutProcessReviewPayload; onSuccess?: () => void; onRefetch?: () => void }>,
    ) => {
      state.actionLoading = true
      state.error = null
    },
    processReviewSuccess: state => {
      state.actionLoading = false
    },
    processReviewFailure: (state, action: PayloadAction<string>) => {
      state.actionLoading = false
      state.error = action.payload
    },
    createPayoutRequest: (
      state,
      _action: PayloadAction<{ input: PayoutCreatePayload; onSuccess?: () => void; onRefetch?: () => void }>,
    ) => {
      state.actionLoading = true
      state.error = null
    },
    createPayoutSuccess: state => {
      state.actionLoading = false
    },
    createPayoutFailure: (state, action: PayloadAction<string>) => {
      state.actionLoading = false
      state.error = action.payload
    },
    getBanksRequest: state => {
      state.actionLoading = true
      state.error = null
    },
    getBanksSuccess: (state, action: PayloadAction<PayoutBank[]>) => {
      state.actionLoading = false
      state.banks = action.payload
    },
    getBanksFailure: (state, action: PayloadAction<string>) => {
      state.actionLoading = false
      state.error = action.payload
      state.banks = []
    },
    exportPayoutRequest: (
      state,
      _action: PayloadAction<{ input: PayoutListParams; fileName?: string; onSuccess?: () => void }>,
    ) => {
      state.isExporting = true
      state.error = null
    },
    exportPayoutSuccess: state => {
      state.isExporting = false
    },
    exportPayoutFailure: (state, action: PayloadAction<string>) => {
      state.isExporting = false
      state.error = action.payload
    },
    clearPayoutStatistic: state => {
      state.statistic = null
      state.statisticLoading = false
    },
  },
})

export const payoutActions = payoutSlice.actions

export const selectPayoutLoading = (state: RootState) => state.payout.loading
export const selectPayoutActionLoading = (state: RootState) => state.payout.actionLoading
export const selectPayoutStatisticLoading = (state: RootState) => state.payout.statisticLoading
export const selectPayoutExporting = (state: RootState) => state.payout.isExporting
export const selectPayoutList = (state: RootState) => state.payout.list
export const selectPayoutTotal = (state: RootState) => state.payout.total
export const selectPayoutStatistic = (state: RootState) => state.payout.statistic
export const selectPayoutBanks = (state: RootState) => state.payout.banks
export const selectPayoutError = (state: RootState) => state.payout.error

export default payoutSlice.reducer
