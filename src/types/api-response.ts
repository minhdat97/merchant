export interface BaseResponse {
  code: number
  message: string
}

export interface ApiList<TData> {
  itemTotal: number
  items: TData[]
}

export type ListResponse<TData> = BaseResponse & {
  data: ApiList<TData>
}

export interface UploadResponse extends BaseResponse {
  data?: {
    path?: string
    checksum?: string
  }
}

export type UploadResponseRaw = UploadResponse | UploadResponse[]

export const unwrapUploadResponse = (payload: UploadResponseRaw): UploadResponse => {
  if (Array.isArray(payload)) {
    return payload[0] ?? { code: 0, message: 'Invalid upload response' }
  }

  return payload
}
