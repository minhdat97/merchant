export interface LocationPayload {
  type: 'province' | 'district' | 'ward'
  province_code?: string
  district_code?: string
  wards_code?: string
}

export interface LocationItem {
  district_code?: string
  district_name?: string
  province_code?: string
  province_name?: string
  wards_code?: string
  wards_name?: string
  type?: string
  level?: string
}

export interface LocationResponse {
  code: number
  message: string
  data?: LocationItem[]
}
