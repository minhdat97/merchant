export type GatewayCode = string

export interface GatewayResponse<TData = unknown> {
  code: GatewayCode
  message: string
  data?: TData
}

export const GATEWAY_SUCCESS_CODE = '00'

export const isSuccessCode = (code: string | null | undefined): boolean => code === GATEWAY_SUCCESS_CODE

export type CoreApiErrorKind =
  | 'config'
  | 'signature'
  | 'business'
  | 'http'
  | 'network'
  | 'unknown'

export class CoreApiError extends Error {
  readonly kind: CoreApiErrorKind
  readonly status?: number
  readonly code?: string
  readonly details?: unknown

  constructor(
    kind: CoreApiErrorKind,
    message: string,
    options?: {
      status?: number
      code?: string
      details?: unknown
      cause?: unknown
    },
  ) {
    super(message)
    this.name = 'CoreApiError'
    this.kind = kind
    this.status = options?.status
    this.code = options?.code
    this.details = options?.details

    if (options?.cause !== undefined) {
      ;(this as Error & { cause?: unknown }).cause = options.cause
    }
  }
}
