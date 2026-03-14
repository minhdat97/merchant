import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

export type Locale = 'vi' | 'en'

interface AppState {
  locale: Locale
}

const initialState: AppState = {
  locale: 'vi',
}

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setLocale: (state, action: PayloadAction<Locale>) => {
      state.locale = action.payload
    },
  },
})

export const { setLocale } = appSlice.actions

export const selectLocale = (state: RootState) => state.app.locale

export default appSlice.reducer
