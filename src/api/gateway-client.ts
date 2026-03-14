import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'

import { getGatewayRuntimeConfig } from '@/api/gateway-config'
import { canonicalizePayload, signPayload, verifyPayloadSignature } from '@/api/gateway-signature'
import { CoreApiError, type GatewayResponse, isSuccessCode } from '@/types/gateway-api'

interface GatewayRequestConfig extends InternalAxiosRequestConfig {
  __gatewayCanonicalPayload?: string
  __gatewayTimestamp?: string
}

const gatewayConfig = getGatewayRuntimeConfig()

const getHeaderValue = (headers: unknown, name: string): string | undefined => {
  if (!headers || typeof headers !== 'object') {
    return undefined
  }

  const target = name.toLowerCase()

  for (const [key, value] of Object.entries(headers as Record<string, unknown>)) {
    if (key.toLowerCase() === target) {
      if (Array.isArray(value)) {
        return value.join(',')
      }
      return typeof value === 'string' ? value : String(value)
    }
  }

  return undefined
}

const parseGatewayResponse = <TData>(response: AxiosResponse<unknown>): GatewayResponse<TData> => {
  if (typeof response.data === 'string') {
    const raw = response.data.trim()
    if (!raw) {
      return { code: '', message: '', data: undefined }
    }

    return JSON.parse(raw) as GatewayResponse<TData>
  }

  if (typeof response.data === 'object' && response.data !== null) {
    return response.data as GatewayResponse<TData>
  }

  return {
    code: '',
    message: 'Invalid gateway response payload',
  }
}

const verifyResponseSignature = (response: AxiosResponse<unknown>) => {
  const rawPayload = typeof response.data === 'string' ? response.data : JSON.stringify(response.data ?? {})
  const signature = getHeaderValue(response.headers, 'x-signature')

  if (!signature) {
    throw new CoreApiError('signature', 'Missing X-Signature header in gateway response', {
      status: response.status,
      details: response.data,
    })
  }

  const isValid = verifyPayloadSignature(rawPayload, signature, gatewayConfig.systemPublicKey)

  if (!isValid) {
    throw new CoreApiError('signature', 'Invalid gateway response signature', {
      status: response.status,
      details: response.data,
    })
  }
}

const toCoreApiError = (error: unknown): CoreApiError => {
  if (error instanceof CoreApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const response = error.response

    if (response) {
      try {
        verifyResponseSignature(response)
      } catch (signatureError) {
        if (signatureError instanceof CoreApiError) {
          return signatureError
        }
      }

      try {
        const payload = parseGatewayResponse(response)
        return new CoreApiError('http', payload.message || error.message || 'Gateway request failed', {
          status,
          code: payload.code,
          details: payload,
          cause: error,
        })
      } catch {
        return new CoreApiError('http', error.message || 'Gateway request failed', {
          status,
          details: response.data,
          cause: error,
        })
      }
    }

    return new CoreApiError('network', error.message || 'Network error', {
      cause: error,
    })
  }

  if (error instanceof Error) {
    return new CoreApiError('unknown', error.message, { cause: error })
  }

  return new CoreApiError('unknown', 'Unknown gateway error', { details: error })
}

export const gatewayClient = axios.create({
  baseURL: gatewayConfig.baseUrl,
  timeout: 60000,
  transformResponse: [data => data],
  headers: {
    'Content-Type': 'application/json',
  },
})

gatewayClient.interceptors.request.use(config => {
  const requestConfig = config as GatewayRequestConfig
  const method = (requestConfig.method || 'post').toUpperCase()
  const payload = method === 'GET' ? {} : (requestConfig.data ?? {})
  const canonicalPayload = canonicalizePayload(payload)
  const timestamp = Date.now().toString()

  requestConfig.__gatewayCanonicalPayload = canonicalPayload
  requestConfig.__gatewayTimestamp = timestamp

  requestConfig.headers['Content-Type'] = 'application/json'
  requestConfig.headers['X-Partner-Id'] = gatewayConfig.partnerId
  requestConfig.headers['X-Timestamp'] = timestamp
  requestConfig.headers['X-Signature'] = signPayload(canonicalPayload, gatewayConfig.merchantPrivateKey)

  if (method !== 'GET') {
    requestConfig.data = canonicalPayload
  }

  return requestConfig
})

gatewayClient.interceptors.response.use(
  response => {
    verifyResponseSignature(response)

    const payload = parseGatewayResponse(response)

    if (!isSuccessCode(payload.code)) {
      throw new CoreApiError('business', payload.message || 'Gateway business error', {
        status: response.status,
        code: payload.code,
        details: payload,
      })
    }

    response.data = payload as unknown

    return response
  },
  error => Promise.reject(toCoreApiError(error)),
)
