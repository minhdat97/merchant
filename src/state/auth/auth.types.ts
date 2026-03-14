export interface IUser {
  id?: number
  accountId?: string
  username: string
  name: string
  scopes: string[]
  role?: string
  staffId?: string
  merchantId?: string
  merchantIdList?: string[]
  isActive?: boolean
  isDeleted?: boolean
  [key: string]: unknown
}

export type KYCStatus = 'unknown' | 'required' | 'pending' | 'verified'

export interface MerchantInformation {
  merchantId?: string
  merchantName?: string
  email?: string
  [key: string]: unknown
}

export interface LoginPayload {
  username: string
  password: string
}

export interface RegisterPayload {
  username: string
  password: string
  otp: string
}

export interface SendOtpPayload {
  username: string
  onSuccess?: () => void
  onLockOtp?: (remainSeconds: number) => void
}

export interface ChangePasswordPayload {
  oldPassword: string
  newPassword: string
}

export interface ResetPasswordParams {
  username: string
  otp: string
}

export interface VerifyOTPPayload extends ResetPasswordParams {
  type: string
}

export interface ResetPasswordPayload extends ResetPasswordParams {
  password: string
}

export interface KYCPayload {
  merchantName: string
  contactName: string
  phone: string
  settlementMails: string
  comDocId?: File | string
  ccid1?: File | string
  ccid2?: File | string
  onSuccess?: () => void
}

export interface UploadFileResponse {
  code: number
  message: string
  data?: {
    path?: string
    checksum?: string
  }
}

export interface LoginResponse {
  code: number
  message: string
  data?: {
    accessToken?: string
    account?: IUser
  }
}

export interface SendOtpResponse {
  code: number
  message: string
  data?: {
    lockSecondRemaining?: number
  }
}

export interface KYCResponse {
  code: number
  message: string
  data?: {
    refreshToken?: string
  }
}

export interface GetUserInformationResponse {
  code: number
  message: string
  data?: {
    accountInfo?: IUser
    merchantInfo?: MerchantInformation
  }
}

export interface BaseAuthResponse {
  code: number
  message: string
  data?: Record<string, unknown>
}
