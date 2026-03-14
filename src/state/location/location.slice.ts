import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type { LocationItem, LocationPayload } from '@/state/location/location.types'

interface LocationState {
  loading: {
    province: boolean
    district: boolean
    ward: boolean
  }
  provinces: LocationItem[]
  districts: LocationItem[]
  wards: LocationItem[]
  error: string | null
}

const initialState: LocationState = {
  loading: {
    province: false,
    district: false,
    ward: false,
  },
  provinces: [],
  districts: [],
  wards: [],
  error: null,
}

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    getLocationsRequest: (state, action: PayloadAction<LocationPayload>) => {
      state.loading[action.payload.type] = true
      state.error = null
    },
    getLocationsSuccess: (state, action: PayloadAction<{ input: LocationPayload; data: LocationItem[] }>) => {
      const { input, data } = action.payload
      state.loading[input.type] = false

      if (input.type === 'province') {
        state.provinces = data
      }

      if (input.type === 'district') {
        state.districts = data
      }

      if (input.type === 'ward') {
        state.wards = data
      }
    },
    getLocationsFailure: (state, action: PayloadAction<{ type: LocationPayload['type']; error: string }>) => {
      state.loading[action.payload.type] = false
      state.error = action.payload.error
    },
    clearDistrictWard: state => {
      state.districts = []
      state.wards = []
    },
    clearWard: state => {
      state.wards = []
    },
  },
})

export const locationActions = locationSlice.actions

export const selectLocationLoading = (state: RootState) => state.location.loading
export const selectProvinces = (state: RootState) => state.location.provinces
export const selectDistricts = (state: RootState) => state.location.districts
export const selectWards = (state: RootState) => state.location.wards
export const selectLocationError = (state: RootState) => state.location.error

export default locationSlice.reducer
