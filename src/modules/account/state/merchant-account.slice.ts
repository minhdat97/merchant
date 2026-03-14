import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type {
  IntegrationKeyPayload,
  MerchantAccount,
  MerchantAccountUpdatePayload,
  MerchantIntegrationKey,
} from '@/modules/account/state/merchant-account.types'

interface MerchantAccountState {
  loading: boolean
  saving: boolean
  integrationLoading: boolean
  merchant: MerchantAccount | null
  integrationKey: MerchantIntegrationKey | null
  error: string | null
}

const initialState: MerchantAccountState = {
  loading: false,
  saving: false,
  integrationLoading: false,
  merchant: null,
  integrationKey: null,
  error: null,
}

const merchantAccountSlice = createSlice({
  name: 'merchantAccount',
  initialState,
  reducers: {
    getMerchantDetailRequest: (state, _action: PayloadAction<{ merchantId: string }>) => {
      state.loading = true
      state.error = null
    },
    getMerchantDetailSuccess: (state, action: PayloadAction<MerchantAccount | null>) => {
      state.loading = false
      state.merchant = action.payload
    },
    getMerchantDetailFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.merchant = null
    },
    updateMerchantRequest: (
      state,
      _action: PayloadAction<{ input: MerchantAccountUpdatePayload; onSuccess?: () => void; onRefetch?: () => void }>,
    ) => {
      state.saving = true
      state.error = null
    },
    updateMerchantSuccess: state => {
      state.saving = false
    },
    updateMerchantFailure: (state, action: PayloadAction<string>) => {
      state.saving = false
      state.error = action.payload
    },
    getIntegrationKeyRequest: state => {
      state.integrationLoading = true
      state.error = null
    },
    getIntegrationKeySuccess: (state, action: PayloadAction<MerchantIntegrationKey | null>) => {
      state.integrationLoading = false
      state.integrationKey = action.payload
    },
    getIntegrationKeyFailure: (state, action: PayloadAction<string>) => {
      state.integrationLoading = false
      state.error = action.payload
      state.integrationKey = null
    },
    saveIntegrationKeyRequest: (
      state,
      _action: PayloadAction<{ input: IntegrationKeyPayload; onSuccess?: () => void }>,
    ) => {
      state.saving = true
      state.error = null
    },
    saveIntegrationKeySuccess: state => {
      state.saving = false
    },
    saveIntegrationKeyFailure: (state, action: PayloadAction<string>) => {
      state.saving = false
      state.error = action.payload
    },
  },
})

export const merchantAccountActions = merchantAccountSlice.actions

export const selectMerchantAccountLoading = (state: RootState) => state.merchantAccount.loading
export const selectMerchantAccountSaving = (state: RootState) => state.merchantAccount.saving
export const selectMerchantIntegrationLoading = (state: RootState) => state.merchantAccount.integrationLoading
export const selectMerchantAccount = (state: RootState) => state.merchantAccount.merchant
export const selectMerchantIntegrationKey = (state: RootState) => state.merchantAccount.integrationKey
export const selectMerchantAccountError = (state: RootState) => state.merchantAccount.error

export default merchantAccountSlice.reducer
