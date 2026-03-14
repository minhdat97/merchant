import { restClient } from '@/api/rest-client'
import type {
  BaseAuthResponse,
  ChangePasswordPayload,
  GetUserInformationResponse,
  KYCPayload,
  KYCResponse,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  ResetPasswordPayload,
  SendOtpResponse,
  VerifyOTPPayload,
  UploadFileResponse,
} from '@/state/auth/auth.types'

const login = async (args: LoginPayload) => {
  const response = await restClient.post<LoginResponse>('/account/login', args)
  return response.data
}

const getUserInfo = async () => {
  const response = await restClient.get<GetUserInformationResponse>('/account')
  return response.data
}

const sendRegisterOtp = async (args: { username: string }) => {
  const response = await restClient.post<SendOtpResponse>('/account/register/sendOTP', args)
  return response.data
}

const register = async (args: RegisterPayload) => {
  const response = await restClient.post<LoginResponse>('/account/register', args)
  return response.data
}

const uploadKYCFile = async (formData: FormData) => {
  const response = await restClient.post<UploadFileResponse | UploadFileResponse[]>('/utility/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    skipEncryption: true,
  } as never)

  return response.data
}

const kyc = async (args: KYCPayload) => {
  const response = await restClient.post<KYCResponse>('/account/kyc', args)
  return response.data
}

const changePassword = async (args: ChangePasswordPayload) => {
  const response = await restClient.post<BaseAuthResponse>('/account/changePassword', args)
  return response.data
}

const sendForgotPasswordOtp = async (args: { username: string }) => {
  const response = await restClient.post<BaseAuthResponse>('/account/forgotPassword/sendOTP', args)
  return response.data
}

const verifyOTP = async (args: VerifyOTPPayload) => {
  const response = await restClient.post<BaseAuthResponse>('/verifyOTP', args)
  return response.data
}

const resetForgotPassword = async (args: ResetPasswordPayload) => {
  const response = await restClient.post<BaseAuthResponse>('/account/forgotPassword/resetPassword', args)
  return response.data
}

export const AuthApi = {
  login,
  getUserInfo,
  sendRegisterOtp,
  register,
  uploadKYCFile,
  kyc,
  changePassword,
  sendForgotPasswordOtp,
  verifyOTP,
  resetForgotPassword,
}
