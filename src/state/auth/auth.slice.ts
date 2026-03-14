import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { REHYDRATE } from 'redux-persist'

import type { RootState } from '@/app/store'
import type {
  IUser,
  KYCStatus,
  MerchantInformation,
  ResetPasswordParams,
} from '@/state/auth/auth.types'

interface AuthState {
  loading: boolean
  isSendingOTP: boolean
  isFetchingScope: boolean
  accessToken: string
  user: IUser | null
  merchantInfo: MerchantInformation | null
  ownerScopes: string[]
  resetPasswordParams: ResetPasswordParams | null
  kycPendingFallback: boolean
  kycStatus: KYCStatus
  error: string | null
}

const resolveMerchantId = (user: IUser | null) => {
  if (!user) {
    return ''
  }

  return user.merchantId || user.merchantIdList?.[0] || ''
}

const resolveKycStatus = (user: IUser | null, kycPendingFallback: boolean): KYCStatus => {
  if (!user) {
    return 'unknown'
  }

  if (resolveMerchantId(user)) {
    return 'verified'
  }

  return kycPendingFallback ? 'pending' : 'required'
}

const initialState: AuthState = {
  loading: false,
  isSendingOTP: false,
  isFetchingScope: false,
  accessToken: '',
  ownerScopes: [],
  user: null,
  merchantInfo: null,
  resetPasswordParams: null,
  kycPendingFallback: false,
  kycStatus: 'unknown',
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    startLoading: state => {
      state.loading = true
      state.error = null
    },
    stopLoading: state => {
      state.loading = false
    },
    setIsSendingOTP: (state, action: PayloadAction<boolean>) => {
      state.isSendingOTP = action.payload
    },
    setIsFetchingScope: (state, action: PayloadAction<boolean>) => {
      state.isFetchingScope = action.payload
    },
    setOwnerScopes: (state, action: PayloadAction<string[]>) => {
      state.ownerScopes = action.payload

      if (state.user) {
        state.user.scopes = action.payload
      }
    },
    setSession: (
      state,
      action: PayloadAction<{
        accessToken: string
        user: IUser | null
        merchantInfo?: MerchantInformation | null
      }>,
    ) => {
      state.accessToken = action.payload.accessToken
      state.user = action.payload.user
      state.merchantInfo = action.payload.merchantInfo ?? state.merchantInfo
      state.ownerScopes = action.payload.user?.scopes ?? []
      state.kycPendingFallback = false
      state.kycStatus = resolveKycStatus(action.payload.user, false)
      state.error = null
    },
    updateAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload
    },
    updateUser: (state, action: PayloadAction<IUser | null>) => {
      state.user = action.payload
      state.ownerScopes = action.payload?.scopes ?? state.ownerScopes
      state.kycStatus = resolveKycStatus(action.payload, state.kycPendingFallback)
    },
    updateMerchantInfo: (state, action: PayloadAction<MerchantInformation | null>) => {
      state.merchantInfo = action.payload
    },
    setResetPasswordParams: (state, action: PayloadAction<ResetPasswordParams>) => {
      state.resetPasswordParams = action.payload
    },
    clearResetPasswordParams: state => {
      state.resetPasswordParams = null
    },
    setKycPendingFallback: (state, action: PayloadAction<boolean>) => {
      state.kycPendingFallback = action.payload
      state.kycStatus = resolveKycStatus(state.user, action.payload)
    },
    updateError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
      state.loading = false
    },
    onLogout: () => initialState,
  },
  extraReducers: builder => {
    builder.addCase(REHYDRATE, state => {
      state.loading = false
      state.isFetchingScope = false
      state.isSendingOTP = false
      state.kycStatus = resolveKycStatus(state.user, state.kycPendingFallback)
    })
  },
})

export const {
  startLoading,
  stopLoading,
  setIsSendingOTP,
  setIsFetchingScope,
  setOwnerScopes,
  setSession,
  updateAccessToken,
  updateUser,
  updateMerchantInfo,
  setResetPasswordParams,
  clearResetPasswordParams,
  setKycPendingFallback,
  updateError,
  onLogout,
} = authSlice.actions

export const selectAccessToken = (state: RootState) => state.auth.accessToken
export const selectOwnerScopes = (state: RootState) => state.auth.ownerScopes
export const selectUser = (state: RootState) => state.auth.user
export const selectMerchantInfo = (state: RootState) => state.auth.merchantInfo
export const selectAuthLoading = (state: RootState) => state.auth.loading
export const selectAuthError = (state: RootState) => state.auth.error
export const selectIsSendingOTP = (state: RootState) => state.auth.isSendingOTP
export const selectIsFetchingScope = (state: RootState) => state.auth.isFetchingScope
export const selectResetPasswordParams = (state: RootState) => state.auth.resetPasswordParams
export const selectKycStatus = (state: RootState) => state.auth.kycStatus
export const selectKycRequired = (state: RootState) => state.auth.kycStatus === 'required'
export const selectCanWrite = (state: RootState) => state.auth.kycStatus === 'verified'

export default authSlice.reducer
