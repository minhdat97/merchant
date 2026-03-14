import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import CryptoJS from 'crypto-js'
import forge from 'node-forge'

let getAccessToken: () => string | undefined = () => undefined
let getLocale: () => string | undefined = () => undefined
let onUnauthorized: () => void = () => undefined

const API_DEBUG_STORAGE_KEY = 'bo-ui-v2.api-debug-log'
const API_DEBUG_QUERY_KEY = 'apiLog'

type ApiDebugWindow = Window & {
  __enableApiLog__?: () => void
  __disableApiLog__?: () => void
}

const LOG_REDACTED_KEYS = new Set([
  'authorization',
  'accessToken',
  'accesstoken',
  'token',
  'password',
  'newPassword',
  'newpassword',
  'oldPassword',
  'oldpassword',
  'otp',
  'secret',
  'x-api-key',
  'x-api-validate',
  'x-api-message',
  'privateKey',
  'privatekey',
  'publicKey',
  'publickey',
])

interface EncryptedRequestConfig extends InternalAxiosRequestConfig {
  __isEncrypted?: boolean
  skipEncryption?: boolean
  __requestStartedAt?: number
  __requestId?: string
  __rawRequestData?: unknown
}

export const registerAccessTokenProvider = (provider: () => string | undefined) => {
  getAccessToken = provider
}

export const registerLocaleProvider = (provider: () => string | undefined) => {
  getLocale = provider
}

export const registerUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler
}

const apiClient = process.env.REACT_APP_X_API_CLIENT || ''
const authApiBaseUrl =
  process.env.REACT_APP_AUTH_API_BASE_URL || process.env.REACT_APP_LEGACY_API_BASE_URL || process.env.REACT_APP_API_BASE_URL || ''

const isEncryptedApiEnabled = String(process.env.REACT_APP_API_ENCRYPTION ?? 'true').toLowerCase() === 'true'

export const envConfig = {
  appEnv: process.env.REACT_APP_APP_ENV,
  authApiBaseUrl,
  xApiClient: apiClient,
  telegramBot: process.env.REACT_APP_TELEGRAM_BOT,
  publicKey: process.env.REACT_APP_PUBLIC_KEY,
  privateKey: process.env.REACT_APP_PRIVATE_KEY,
  encryptionEnabled: isEncryptedApiEnabled,
}

const parseBooleanFlag = (value: unknown) => {
  if (typeof value === 'boolean') {
    return value
  }

  if (value === null || value === undefined) {
    return false
  }

  const normalized = String(value).trim().toLowerCase()

  return ['1', 'true', 'yes', 'on'].includes(normalized)
}

const setApiDebugStorage = (enabled: boolean) => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(API_DEBUG_STORAGE_KEY, enabled ? '1' : '0')
  } catch {
    // Ignore localStorage errors in private mode or restricted browsers.
  }
}

const readApiDebugStorage = () => {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    return parseBooleanFlag(window.localStorage.getItem(API_DEBUG_STORAGE_KEY))
  } catch {
    return false
  }
}

const syncApiDebugFromQuery = () => {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const searchParams = new URLSearchParams(window.location.search)

    if (!searchParams.has(API_DEBUG_QUERY_KEY)) {
      return null
    }

    const enabled = parseBooleanFlag(searchParams.get(API_DEBUG_QUERY_KEY))
    setApiDebugStorage(enabled)

    return enabled
  } catch {
    return null
  }
}

const isApiDebugEnabled = () => {
  if (parseBooleanFlag(process.env.REACT_APP_API_DEBUG_LOG)) {
    return true
  }

  if (typeof window === 'undefined') {
    return false
  }

  const queryValue = syncApiDebugFromQuery()
  if (queryValue !== null) {
    return queryValue
  }

  return readApiDebugStorage()
}

const registerApiDebugToggle = () => {
  if (typeof window === 'undefined') {
    return
  }

  const runtimeWindow = window as ApiDebugWindow

  runtimeWindow.__enableApiLog__ = () => {
    setApiDebugStorage(true)
    console.info('[API_DEBUG] enabled')
  }

  runtimeWindow.__disableApiLog__ = () => {
    setApiDebugStorage(false)
    console.info('[API_DEBUG] disabled')
  }
}

registerApiDebugToggle()

const formatFormDataValue = (value: FormDataEntryValue) => {
  if (typeof File !== 'undefined' && value instanceof File) {
    return `[File name=${value.name} size=${value.size} type=${value.type || 'n/a'}]`
  }

  return value
}

const sanitizeForLog = (value: unknown, depth = 0): unknown => {
  if (value === null || value === undefined) {
    return value
  }

  if (depth >= 5) {
    return '[MaxDepth]'
  }

  if (typeof value !== 'object') {
    return value
  }

  if (value instanceof Date) {
    return value.toISOString()
  }

  if (typeof FormData !== 'undefined' && value instanceof FormData) {
    const formDataEntries: Record<string, unknown[]> = {}

    value.forEach((entryValue, key) => {
      const normalizedValue = formatFormDataValue(entryValue)
      if (!formDataEntries[key]) {
        formDataEntries[key] = []
      }

      formDataEntries[key].push(normalizedValue)
    })

    return {
      __type: 'FormData',
      entries: Object.fromEntries(
        Object.entries(formDataEntries).map(([key, entries]) => [key, entries.length === 1 ? entries[0] : entries]),
      ),
    }
  }

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return `[Blob size=${value.size} type=${value.type || 'n/a'}]`
  }

  if (Array.isArray(value)) {
    return value.map(item => sanitizeForLog(item, depth + 1))
  }

  const recordValue = value as Record<string, unknown>
  const sanitized: Record<string, unknown> = {}

  for (const [key, item] of Object.entries(recordValue)) {
    if (LOG_REDACTED_KEYS.has(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]'
      continue
    }

    sanitized[key] = sanitizeForLog(item, depth + 1)
  }

  return sanitized
}

const toPlainHeaders = (headers: InternalAxiosRequestConfig['headers']) => {
  if (!headers) {
    return {}
  }

  const typedHeaders = headers as { toJSON?: () => unknown }
  if (typeof typedHeaders.toJSON === 'function') {
    const plainHeaders = typedHeaders.toJSON()
    if (plainHeaders && typeof plainHeaders === 'object') {
      return plainHeaders as Record<string, unknown>
    }
  }

  return headers as unknown as Record<string, unknown>
}

let requestCounter = 0

const createRequestId = () => {
  requestCounter += 1
  return `${Date.now()}-${requestCounter}`
}

const logRequest = (config: EncryptedRequestConfig) => {
  if (!isApiDebugEnabled()) {
    return
  }

  const requestId = config.__requestId || 'n/a'
  const method = (config.method || 'get').toUpperCase()
  const path = resolveRequestPath(config)

  console.groupCollapsed(`[API][REQ][${requestId}] ${method} ${path}`)
  console.log('baseURL', config.baseURL || process.env.REACT_APP_API_BASE_URL || '')
  console.log('headers', sanitizeForLog(toPlainHeaders(config.headers)))
  if (config.params) {
    console.log('params', sanitizeForLog(config.params))
  }
  if (config.__rawRequestData !== undefined) {
    console.log('data', sanitizeForLog(config.__rawRequestData))
  }
  console.log('encrypted', Boolean(config.__isEncrypted))
  console.groupEnd()
}

const logResponse = (response: AxiosResponse) => {
  if (!isApiDebugEnabled()) {
    return
  }

  const requestConfig = response.config as EncryptedRequestConfig
  const requestId = requestConfig.__requestId || 'n/a'
  const method = (requestConfig.method || 'get').toUpperCase()
  const path = resolveRequestPath(requestConfig)
  const duration = requestConfig.__requestStartedAt ? `${Date.now() - requestConfig.__requestStartedAt}ms` : 'n/a'

  console.groupCollapsed(`[API][RES][${requestId}] ${response.status} ${method} ${path} (${duration})`)
  console.log('headers', sanitizeForLog(response.headers))
  console.log('data', sanitizeForLog(response.data))
  console.groupEnd()
}

const logError = (error: unknown) => {
  if (!isApiDebugEnabled()) {
    return
  }

  const apiError = error as {
    message?: string
    config?: InternalAxiosRequestConfig
    response?: AxiosResponse
  }

  const requestConfig = apiError.config as EncryptedRequestConfig | undefined
  const requestId = requestConfig?.__requestId || 'n/a'
  const method = (requestConfig?.method || 'get').toUpperCase()
  const path = requestConfig ? resolveRequestPath(requestConfig) : 'unknown'
  const status = apiError.response?.status ?? 'NETWORK_ERROR'
  const duration =
    requestConfig?.__requestStartedAt ? `${Date.now() - requestConfig.__requestStartedAt}ms` : 'n/a'

  console.groupCollapsed(`[API][ERR][${requestId}] ${status} ${method} ${path} (${duration})`)
  console.log('message', apiError.message || 'Unknown API error')
  if (requestConfig) {
    console.log('requestHeaders', sanitizeForLog(toPlainHeaders(requestConfig.headers)))
    if (requestConfig.__rawRequestData !== undefined) {
      console.log('requestData', sanitizeForLog(requestConfig.__rawRequestData))
    }
  }
  if (apiError.response) {
    console.log('responseHeaders', sanitizeForLog(apiError.response.headers))
    console.log('responseData', sanitizeForLog(apiError.response.data))
  }
  console.groupEnd()
}

const resolveRequestPath = (config: InternalAxiosRequestConfig) => {
  const rawUrl = config.url || ''

  let path = rawUrl

  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    try {
      const parsed = new URL(rawUrl)
      path = `${parsed.pathname}${parsed.search}`
    } catch {
      path = rawUrl
    }
  }

  const hasInlineQuery = path.includes('?')

  if (config.params && !hasInlineQuery) {
    const queryParams = new URLSearchParams(
      Object.entries(config.params as Record<string, unknown>)
        .filter(([, value]) => value !== undefined && value !== null)
        .map(([key, value]) => [key, String(value)]),
    ).toString()

    if (queryParams) {
      path = `${path}?${queryParams}`
    }
  }

  return path
}

const shouldEncryptRequest = (config: EncryptedRequestConfig) => {
  if (!envConfig.encryptionEnabled) {
    return false
  }

  if (config.skipEncryption) {
    return false
  }

  const path = resolveRequestPath(config)

  if (path.includes('/utility/upload')) {
    return false
  }

  if (config.data instanceof FormData) {
    return false
  }

  return true
}

const encryptPayload = (config: InternalAxiosRequestConfig) => {
  if (!envConfig.publicKey) {
    throw new Error('Missing REACT_APP_PUBLIC_KEY for encrypted API request')
  }

  const actionPath = resolveRequestPath(config)
  const method = (config.method || 'get').toUpperCase()
  const accessToken = getAccessToken() || ''
  const payload = method === 'GET' ? {} : (config.data ?? {})

  const encryptKey = `${Math.floor(Math.random() * 10000001) || 10}`
  const publicKey = forge.pki.publicKeyFromPem(envConfig.publicKey)

  const encryptedKey = forge.util.encode64(publicKey.encrypt(encryptKey, 'RSA-OAEP'))
  const encryptedAction = CryptoJS.AES.encrypt(actionPath, encryptKey).toString()
  const encryptedMessage =
    method === 'GET' ? '' : CryptoJS.AES.encrypt(JSON.stringify(payload), encryptKey).toString()
  const encryptedValidate = CryptoJS.MD5(
    `${encryptedAction}${method}${accessToken}${encryptedMessage}${encryptKey}`,
  ).toString()

  return {
    encryptedKey,
    encryptedAction,
    encryptedMessage,
    encryptedValidate,
  }
}

const decryptResponse = (response: AxiosResponse) => {
  if (!envConfig.privateKey) {
    throw new Error('Missing REACT_APP_PRIVATE_KEY for encrypted API response')
  }

  const encryptedKey = response.headers?.['x-api-key']
  const encryptedMessage = response.data?.['x-api-message']

  if (typeof encryptedKey !== 'string' || typeof encryptedMessage !== 'string') {
    return response
  }

  const privateKey = forge.pki.privateKeyFromPem(envConfig.privateKey)
  const decodedKey = forge.util.decode64(encryptedKey)
  const decryptKey = privateKey.decrypt(decodedKey, 'RSA-OAEP')

  const decryptedText = CryptoJS.AES.decrypt(encryptedMessage, decryptKey).toString(CryptoJS.enc.Utf8)

  response.data = decryptedText ? JSON.parse(decryptedText) : {}

  return response
}

export const authClient = axios.create({
  baseURL: authApiBaseUrl,
  timeout: 60000,
  headers: {
    'x-api-client': apiClient,
  },
})

authClient.interceptors.request.use(config => {
  const requestConfig = config as EncryptedRequestConfig
  const accessToken = getAccessToken()
  const locale = getLocale()

  requestConfig.__requestStartedAt = Date.now()
  requestConfig.__requestId = createRequestId()
  requestConfig.__rawRequestData = requestConfig.data

  if (accessToken) {
    requestConfig.headers.Authorization = accessToken
  }

  if (locale) {
    requestConfig.headers.lang = locale
  }

  requestConfig.headers['x-api-client'] = apiClient

  if (!shouldEncryptRequest(requestConfig)) {
    requestConfig.__isEncrypted = false
    logRequest(requestConfig)
    return requestConfig
  }

  const encrypted = encryptPayload(requestConfig)

  requestConfig.headers['x-api-key'] = encrypted.encryptedKey
  requestConfig.headers['x-api-action'] = encrypted.encryptedAction
  requestConfig.headers['x-api-validate'] = encrypted.encryptedValidate

  if ((requestConfig.method || 'get').toUpperCase() !== 'GET') {
    requestConfig.data = {
      'x-api-message': encrypted.encryptedMessage,
    }
  }

  requestConfig.__isEncrypted = true
  logRequest(requestConfig)

  return requestConfig
})

authClient.interceptors.response.use(
  response => {
    const requestConfig = response.config as EncryptedRequestConfig

    if (!requestConfig.__isEncrypted) {
      logResponse(response)
      return response
    }

    const decryptedResponse = decryptResponse(response)
    logResponse(decryptedResponse)
    return decryptedResponse
  },
  error => {
    logError(error)

    if (error?.response?.status === 401) {
      onUnauthorized()
    }

    const message =
      error?.response?.data?.message || error?.message || 'Unexpected API error. Please try again.'

    return Promise.reject(new Error(message))
  },
)

export const restClient = authClient
