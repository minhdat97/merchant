import { createAction, type PayloadAction } from '@reduxjs/toolkit'
import { all, call, put, select, takeLatest } from 'redux-saga/effects'

import { collectAllScopesFromMenu } from '@/core/navigation/menu-scope-helpers'
import { menuScopeConfig } from '@/core/navigation/menu-scope-config'
import { AuthApi } from '@/state/auth/auth.api'
import {
  onLogout,
  selectAccessToken,
  selectUser,
  setIsFetchingScope,
  setIsSendingOTP,
  setKycPendingFallback,
  setOwnerScopes,
  setSession,
  startLoading,
  stopLoading,
  updateAccessToken,
  updateError,
  updateMerchantInfo,
  updateUser,
} from '@/state/auth/auth.slice'
import type {
  ChangePasswordPayload,
  GetUserInformationResponse,
  KYCPayload,
  KYCResponse,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  SendOtpPayload,
  SendOtpResponse,
  UploadFileResponse,
  IUser,
} from '@/state/auth/auth.types'

const LOGIN_SUCCESS_CODE = 100000
const REGISTER_SUCCESS_CODE = 181000
const SEND_OTP_SUCCESS_CODE = 180000
const SEND_OTP_LOCKED_CODE = 180002
const CHANGE_PASSWORD_SUCCESS_CODE = 123000
// const GET_USER_INFO_SUCCESS_CODE = 110000
const KYC_SUCCESS_CODE = 182000

const createDevSession = (username: string) => {
  return {
    accessToken: `dev-token-${Date.now()}`,
    user: {
      id: 0,
      merchantId: 'dev-merchant',
      role: 'developer',
      staffId: 'dev-staff',
      name: username,
      username,
      scopes: collectAllScopesFromMenu(menuScopeConfig),
    },
  }
}

const extractScopeStrings = (value: unknown): string[] => {
  if (!value) {
    return []
  }

  if (typeof value === 'string') {
    return [value]
  }

  if (!Array.isArray(value)) {
    return []
  }

  return value.flatMap(item => {
    if (typeof item === 'string') {
      return [item]
    }

    if (!item || typeof item !== 'object') {
      return []
    }

    const objectItem = item as Record<string, unknown>

    for (const key of ['scope', 'code', 'name', 'key', 'permission']) {
      if (typeof objectItem[key] === 'string') {
        return [objectItem[key] as string]
      }
    }

    return []
  })
}

const resolveAccountScopes = (accountInfo: IUser | null) => {
  if (!accountInfo) {
    return []
  }

  const directScopes = Array.isArray(accountInfo.scopes) ? accountInfo.scopes : []
  const fallbackSources = [
    (accountInfo as Record<string, unknown>).scope,
    (accountInfo as Record<string, unknown>).scopeList,
    (accountInfo as Record<string, unknown>).permissions,
    (accountInfo as Record<string, unknown>).permissionList,
    (accountInfo as Record<string, unknown>).ownerScopes,
    (accountInfo as Record<string, unknown>).roleScopes,
  ]

  const normalizedScopes = [
    ...extractScopeStrings(directScopes),
    ...fallbackSources.flatMap(source => extractScopeStrings(source)),
  ].filter(Boolean)

  return Array.from(new Set(normalizedScopes))
}

const resolveMerchantId = (accountInfo: IUser | null) =>
  accountInfo?.merchantId || accountInfo?.merchantIdList?.[0] || ''

const normalizeUploadPath = (response: UploadFileResponse | UploadFileResponse[] | undefined) => {
  if (!response) {
    return ''
  }

  if (Array.isArray(response)) {
    return response[0]?.data?.path || ''
  }

  return response.data?.path || ''
}

function* loginWorker(action: PayloadAction<{ input: LoginPayload }>) {
  const { username } = action.payload.input
  const bypassAuth = process.env.NODE_ENV === 'development' && process.env.REACT_APP_DEV_BYPASS_AUTH === 'true'

  try {
    yield put(startLoading())

    if (bypassAuth) {
      const session = createDevSession(username)
      yield put(setSession(session))
      yield put(stopLoading())
      return
    }

    const response: LoginResponse = yield call(AuthApi.login, action.payload.input)

    if (response.code !== LOGIN_SUCCESS_CODE || !response.data?.accessToken) {
      throw new Error(response.message || 'Đăng nhập thất bại')
    }

    yield put(setIsFetchingScope(true))
    yield put(
      setSession({
        accessToken: response.data.accessToken,
        user: response.data.account ?? null,
      }),
    )
    yield put(stopLoading())
    yield put(syncSessionScope())
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Đăng nhập thất bại'
    yield put(updateError(message))
    yield put(stopLoading())
  }
}

function* registerWorker(action: PayloadAction<{ input: RegisterPayload; onSuccess?: () => void }>) {
  try {
    yield put(startLoading())

    const response: LoginResponse = yield call(AuthApi.register, action.payload.input)

    if (response.code !== REGISTER_SUCCESS_CODE || !response.data?.accessToken) {
      throw new Error(response.message || 'Đăng ký thất bại')
    }

    yield put(setIsFetchingScope(true))
    yield put(
      setSession({
        accessToken: response.data.accessToken,
        user: response.data.account ?? null,
      }),
    )

    yield put(stopLoading())
    yield put(syncSessionScope())
    action.payload.onSuccess?.()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Đăng ký thất bại'
    yield put(updateError(message))
    yield put(stopLoading())
  }
}

function* sendRegisterOtpWorker(action: PayloadAction<{ input: SendOtpPayload }>) {
  try {
    yield put(updateError(null))
    yield put(setIsSendingOTP(true))

    const response: SendOtpResponse = yield call(AuthApi.sendRegisterOtp, {
      username: action.payload.input.username,
    })

    if (response.code === SEND_OTP_SUCCESS_CODE) {
      action.payload.input.onSuccess?.()
      return
    }

    if (response.code === SEND_OTP_LOCKED_CODE) {
      action.payload.input.onLockOtp?.(response.data?.lockSecondRemaining ?? 60)
      return
    }

    throw new Error(response.message || 'Gửi OTP thất bại')
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gửi OTP thất bại'
    yield put(updateError(message))
  } finally {
    yield put(setIsSendingOTP(false))
  }
}

function* syncAccountContext() {
  const response: GetUserInformationResponse = yield call(AuthApi.getUserInfo)
  const accountInfo = response.data?.accountInfo ?? null
  const merchantInfo = response.data?.merchantInfo ?? null

  // if (response.code !== GET_USER_INFO_SUCCESS_CODE && !accountInfo) {
  //   throw new Error(response.message || 'Không thể tải thông tin tài khoản')
  // }

  const scopes = resolveAccountScopes(accountInfo)
  const merchantId = resolveMerchantId(accountInfo)

  yield put(setOwnerScopes(scopes))
  yield put(updateMerchantInfo(merchantInfo))

  const currentUser: IUser | null = yield select(selectUser)

  if (accountInfo) {
    yield put(
      updateUser({
        ...(currentUser ?? {}),
        ...accountInfo,
        merchantId: merchantId || undefined,
        scopes,
      }),
    )
  }

  if (merchantId) {
    yield put(setKycPendingFallback(false))
  }

  return Boolean(merchantId)
}

function* syncSessionScopeWorker() {
  const accessToken: string = yield select(selectAccessToken)
  const bypassAuth = process.env.NODE_ENV === 'development' && process.env.REACT_APP_DEV_BYPASS_AUTH === 'true'

  if (!accessToken || bypassAuth) {
    return
  }

  try {
    yield put(setIsFetchingScope(true))
    yield call(syncAccountContext)
  } catch (error) {
    yield put(setOwnerScopes([]))

    if (error instanceof Error) {
      yield put(updateError(error.message))
    }
  } finally {
    yield put(setIsFetchingScope(false))
  }
}

function* kycWorker(action: PayloadAction<{ input: KYCPayload }>) {
  try {
    yield put(startLoading())

    const { comDocId, ccid1, ccid2, onSuccess, ...rest } = action.payload.input

    const createUploadTask = (field: string, file: File) => {
      const formData = new FormData()
      formData.append(field, file)
      return call(AuthApi.uploadKYCFile, formData)
    }

    const [comDocResponse, ccid1Response, ccid2Response]: [
      UploadFileResponse | UploadFileResponse[] | undefined,
      UploadFileResponse | UploadFileResponse[] | undefined,
      UploadFileResponse | UploadFileResponse[] | undefined,
    ] = yield all([
      comDocId instanceof File ? createUploadTask('comDocId', comDocId) : undefined,
      ccid1 instanceof File ? createUploadTask('ccid1', ccid1) : undefined,
      ccid2 instanceof File ? createUploadTask('ccid2', ccid2) : undefined,
    ])

    const payload: KYCPayload = {
      ...rest,
      ...(typeof comDocId === 'string' ? { comDocId } : {}),
      ...(typeof ccid1 === 'string' ? { ccid1 } : {}),
      ...(typeof ccid2 === 'string' ? { ccid2 } : {}),
      ...(normalizeUploadPath(comDocResponse) ? { comDocId: normalizeUploadPath(comDocResponse) } : {}),
      ...(normalizeUploadPath(ccid1Response) ? { ccid1: normalizeUploadPath(ccid1Response) } : {}),
      ...(normalizeUploadPath(ccid2Response) ? { ccid2: normalizeUploadPath(ccid2Response) } : {}),
    }

    const response: KYCResponse = yield call(AuthApi.kyc, payload)

    if (response.code !== KYC_SUCCESS_CODE) {
      throw new Error(response.message || 'KYC thất bại')
    }

    yield put(setKycPendingFallback(true))

    const refreshToken = response.data?.refreshToken

    if (refreshToken) {
      yield put(updateAccessToken(refreshToken))
    } else {
      yield put(setIsFetchingScope(true))
      yield call(syncAccountContext)
      yield put(setIsFetchingScope(false))
    }

    yield put(stopLoading())
    onSuccess?.()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'KYC thất bại'
    yield put(updateError(message))
    yield put(setIsFetchingScope(false))
    yield put(stopLoading())
  }
}

function* changePasswordWorker(action: PayloadAction<{ input: ChangePasswordPayload; onSuccess?: () => void }>) {
  try {
    yield put(startLoading())
    const response: { code: number; message: string } = yield call(AuthApi.changePassword, action.payload.input)

    if (response.code !== CHANGE_PASSWORD_SUCCESS_CODE) {
      throw new Error(response.message || 'Cập nhật mật khẩu thất bại')
    }

    yield put(stopLoading())
    yield put(onLogout())
    action.payload.onSuccess?.()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Cập nhật mật khẩu thất bại'
    yield put(updateError(message))
    yield put(stopLoading())
  }
}

const login = createAction('auth/login', (input: LoginPayload) => ({
  payload: { input },
}))

const register = createAction('auth/register', (input: RegisterPayload, onSuccess?: () => void) => ({
  payload: { input, onSuccess },
}))

const sendRegisterOtp = createAction('auth/send-register-otp', (input: SendOtpPayload) => ({
  payload: { input },
}))

const kyc = createAction('auth/kyc', (input: KYCPayload) => ({
  payload: { input },
}))

const logout = createAction('auth/logout')

const changePassword = createAction('auth/change-password', (input: ChangePasswordPayload, onSuccess?: () => void) => ({
  payload: { input, onSuccess },
}))

const syncSessionScope = createAction('auth/sync-session-scope')

function* logoutWorker() {
  yield put(onLogout())
}

export const authSagaAction = {
  login,
  register,
  sendRegisterOtp,
  kyc,
  logout,
  changePassword,
  syncSessionScope,
}

export default function* authWatcher() {
  yield takeLatest(login.type, loginWorker)
  yield takeLatest(register.type, registerWorker)
  yield takeLatest(sendRegisterOtp.type, sendRegisterOtpWorker)
  yield takeLatest(kyc.type, kycWorker)
  yield takeLatest(logout.type, logoutWorker)
  yield takeLatest(changePassword.type, changePasswordWorker)
  yield takeLatest(syncSessionScope.type, syncSessionScopeWorker)
}
