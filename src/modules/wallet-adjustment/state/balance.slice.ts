import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type { BalanceChangePayload } from '@/modules/wallet-adjustment/state/balance.types'

interface BalanceState {
  loading: boolean
  error: string | null
}

const initialState: BalanceState = {
  loading: false,
  error: null,
}

const balanceSlice = createSlice({
  name: 'balance',
  initialState,
  reducers: {
    changeBalanceRequest: (
      state,
      _action: PayloadAction<{ input: BalanceChangePayload; onSuccess?: () => void; onRefetch?: () => void }>,
    ) => {
      state.loading = true
      state.error = null
    },
    changeBalanceSuccess: state => {
      state.loading = false
    },
    changeBalanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
    },
  },
})

export const balanceActions = balanceSlice.actions

export const selectBalanceLoading = (state: RootState) => state.balance.loading
export const selectBalanceError = (state: RootState) => state.balance.error

export default balanceSlice.reducer
