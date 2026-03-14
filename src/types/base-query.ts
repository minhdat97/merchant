export interface BaseQueryParams {
  filter?: Record<string, unknown>
  paging?: {
    start?: number
    limit?: number
  }
  sort?: Record<string, string>
}
