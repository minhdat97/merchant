import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import type { ShopCategory, ShopCreatePayload, ShopItem, ShopListParams, ShopUpdatePayload } from '@/modules/shops/state/shop.types'

interface ShopState {
  loading: boolean
  saving: boolean
  categoriesLoading: boolean
  list: ShopItem[]
  total: number
  selectedShop: ShopItem | null
  categories: ShopCategory[]
  error: string | null
  lastListParams: ShopListParams
}

const initialState: ShopState = {
  loading: false,
  saving: false,
  categoriesLoading: false,
  list: [],
  total: 0,
  selectedShop: null,
  categories: [],
  error: null,
  lastListParams: {},
}

const shopSlice = createSlice({
  name: 'shop',
  initialState,
  reducers: {
    getShopsRequest: (state, action: PayloadAction<ShopListParams | undefined>) => {
      state.loading = true
      state.error = null
      state.lastListParams = action.payload ?? {}
    },
    getShopsSuccess: (state, action: PayloadAction<{ items: ShopItem[]; itemTotal: number }>) => {
      state.loading = false
      state.list = action.payload.items
      state.total = action.payload.itemTotal
    },
    getShopsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.list = []
      state.total = 0
    },
    getShopDetailRequest: (state, _action: PayloadAction<{ shopId: string }>) => {
      state.loading = true
      state.error = null
    },
    getShopDetailSuccess: (state, action: PayloadAction<ShopItem | null>) => {
      state.loading = false
      state.selectedShop = action.payload
    },
    getShopDetailFailure: (state, action: PayloadAction<string>) => {
      state.loading = false
      state.error = action.payload
      state.selectedShop = null
    },
    createShopRequest: (state, _action: PayloadAction<{ input: ShopCreatePayload; onSuccess?: () => void }>) => {
      state.saving = true
      state.error = null
    },
    createShopSuccess: state => {
      state.saving = false
    },
    createShopFailure: (state, action: PayloadAction<string>) => {
      state.saving = false
      state.error = action.payload
    },
    updateShopRequest: (
      state,
      _action: PayloadAction<{ input: ShopUpdatePayload; onSuccess?: () => void; onRefetch?: () => void }>,
    ) => {
      state.saving = true
      state.error = null
    },
    updateShopSuccess: state => {
      state.saving = false
    },
    updateShopFailure: (state, action: PayloadAction<string>) => {
      state.saving = false
      state.error = action.payload
    },
    getCategoriesRequest: state => {
      state.categoriesLoading = true
      state.error = null
    },
    getCategoriesSuccess: (state, action: PayloadAction<ShopCategory[]>) => {
      state.categoriesLoading = false
      state.categories = action.payload
    },
    getCategoriesFailure: (state, action: PayloadAction<string>) => {
      state.categoriesLoading = false
      state.error = action.payload
      state.categories = []
    },
    resetSelectedShop: state => {
      state.selectedShop = null
    },
  },
})

export const shopActions = shopSlice.actions

export const selectShopLoading = (state: RootState) => state.shop.loading
export const selectShopSaving = (state: RootState) => state.shop.saving
export const selectShopCategoriesLoading = (state: RootState) => state.shop.categoriesLoading
export const selectShopList = (state: RootState) => state.shop.list
export const selectShopTotal = (state: RootState) => state.shop.total
export const selectSelectedShop = (state: RootState) => state.shop.selectedShop
export const selectShopCategories = (state: RootState) => state.shop.categories
export const selectShopError = (state: RootState) => state.shop.error

export default shopSlice.reducer
