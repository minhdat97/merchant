import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type {
  ShopStatisticItem,
  StatisticListParams,
  StatisticSummary,
} from '@/modules/reports/state/statistic.types'

interface StatisticState {
  loading: boolean
  shopLoading: boolean
  statistic: StatisticSummary | null
  shopStatistic: ShopStatisticItem[]
  shopTotal: number
  error: string | null
  lastListParams: StatisticListParams
}

const initialState: StatisticState = {
  loading: false,
  shopLoading: false,
  statistic: null,
  shopStatistic: [],
  shopTotal: 0,
  error: null,
  lastListParams: {},
}

const statisticSlice = createSlice({
  name: 'statistic',
  initialState,
  reducers: {
    getStatisticRequest: (state, action: PayloadAction<StatisticListParams | undefined>) => {
      state.loading = true
      state.error = null
      state.lastListParams = action.payload ?? {}
    },
    getStatisticSuccess: (state, action: PayloadAction<StatisticSummary | null>) => {
      state.loading = false
      state.statistic = action.payload
    },
    getStatisticFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.statistic = null
    },
    getShopStatisticRequest: (state, action: PayloadAction<StatisticListParams | undefined>) => {
      state.shopLoading = true
      state.error = null
      state.lastListParams = action.payload ?? {}
    },
    getShopStatisticSuccess: (state, action: PayloadAction<{ items: ShopStatisticItem[]; itemTotal: number }>) => {
      state.shopLoading = false
      state.shopStatistic = action.payload.items
      state.shopTotal = action.payload.itemTotal
    },
    getShopStatisticFailure: (state, action: PayloadAction<string>) => {
      state.shopLoading = false
      state.error = action.payload
      state.shopStatistic = []
      state.shopTotal = 0
    },
    clearStatisticState: state => {
      state.statistic = null
      state.shopStatistic = []
      state.shopTotal = 0
    },
  },
})

export const statisticActions = statisticSlice.actions

export const selectStatisticLoading = (state: RootState) => state.statistic.loading
export const selectStatisticShopLoading = (state: RootState) => state.statistic.shopLoading
export const selectStatisticSummary = (state: RootState) => state.statistic.statistic
export const selectShopStatistic = (state: RootState) => state.statistic.shopStatistic
export const selectStatisticShopTotal = (state: RootState) => state.statistic.shopTotal
export const selectStatisticError = (state: RootState) => state.statistic.error

export default statisticSlice.reducer
