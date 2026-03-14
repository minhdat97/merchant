import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type { PayinItem, PayinListParams } from '@/modules/payment-transactions/state/payin.types'

interface PayinState {
  loading: boolean
  detailLoading: boolean
  isExporting: boolean
  list: PayinItem[]
  detail: PayinItem | null
  total: number
  error: string | null
  lastListParams: PayinListParams
}

const initialState: PayinState = {
  loading: false,
  detailLoading: false,
  isExporting: false,
  list: [],
  detail: null,
  total: 0,
  error: null,
  lastListParams: {},
}

const payinSlice = createSlice({
  name: 'payin',
  initialState,
  reducers: {
    getPayinRequest: (state, action: PayloadAction<PayinListParams | undefined>) => {
      state.loading = true
      state.error = null
      state.lastListParams = action.payload ?? {}
    },
    getPayinSuccess: (state, action: PayloadAction<{ items: PayinItem[]; itemTotal: number }>) => {
      state.loading = false
      state.list = action.payload.items
      state.total = action.payload.itemTotal
    },
    getPayinFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.list = []
      state.total = 0
    },
    getPayinDetailRequest: (state, _action: PayloadAction<{ transactionId: string }>) => {
      state.detailLoading = true
      state.error = null
      state.detail = null
    },
    getPayinDetailSuccess: (state, action: PayloadAction<PayinItem | null>) => {
      state.detailLoading = false
      state.detail = action.payload
    },
    getPayinDetailFailure: (state, action: PayloadAction<string>) => {
      state.detailLoading = false
      state.error = action.payload
      state.detail = null
    },
    exportPaymentRequest: (
      state,
      _action: PayloadAction<{ input: PayinListParams; fileName?: string; onSuccess?: () => void }>,
    ) => {
      state.isExporting = true
      state.error = null
    },
    exportPaymentSuccess: state => {
      state.isExporting = false
    },
    exportPaymentFailure: (state, action: PayloadAction<string>) => {
      state.isExporting = false
      state.error = action.payload
    },
    resetPayinDetail: state => {
      state.detail = null
      state.detailLoading = false
    },
  },
})

export const payinActions = payinSlice.actions

export const selectPayinLoading = (state: RootState) => state.payin.loading
export const selectPayinDetailLoading = (state: RootState) => state.payin.detailLoading
export const selectPayinExporting = (state: RootState) => state.payin.isExporting
export const selectPayinList = (state: RootState) => state.payin.list
export const selectPayinDetail = (state: RootState) => state.payin.detail
export const selectPayinTotal = (state: RootState) => state.payin.total
export const selectPayinError = (state: RootState) => state.payin.error

export default payinSlice.reducer
