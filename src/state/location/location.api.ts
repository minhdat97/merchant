import { restClient } from '@/api/rest-client'
import type { LocationPayload, LocationResponse } from '@/state/location/location.types'

const getLocations = async (payload: LocationPayload) => {
  const response = await restClient.post<LocationResponse>('/location', payload)
  return response.data
}

export const LocationApi = {
  getLocations,
}
