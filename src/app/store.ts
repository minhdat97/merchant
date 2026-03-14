import { configureStore } from '@reduxjs/toolkit'
import logger from 'redux-logger'
import { createTransform, persistReducer, persistStore } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import createSagaMiddleware from 'redux-saga'
import type { PersistConfig } from 'redux-persist'

import {
  registerAccessTokenProvider,
  registerLocaleProvider,
  registerUnauthorizedHandler,
} from '@/api/rest-client'
import { onLogout } from '@/state/auth/auth.slice'
import { rootReducer, type RootReducerState } from '@/state/root-reducer'
import rootSaga from '@/state/root-saga'

const authTransientStateTransform = createTransform<
  RootReducerState['auth'],
  RootReducerState['auth'],
  RootReducerState
>(
  (inboundState: RootReducerState['auth']) => ({
    ...inboundState,
    loading: false,
    isSendingOTP: false,
    isFetchingScope: false,
    error: null,
  }),
  (outboundState: RootReducerState['auth']) => ({
    ...outboundState,
    loading: false,
    isSendingOTP: false,
    isFetchingScope: false,
    error: null,
  }),
  { whitelist: ['auth'] },
)

const persistConfig: PersistConfig<RootReducerState> = {
  key: 'bo-ui-v2',
  version: 1,
  storage,
  whitelist: ['app', 'auth'],
  transforms: [authTransientStateTransform],
}

const sagaMiddleware = createSagaMiddleware()

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware => {
    const base = getDefaultMiddleware({
      serializableCheck: false,
    }).prepend(sagaMiddleware)

    if (process.env.NODE_ENV !== 'production') {
      return base.concat(logger)
    }

    return base
  },
})

registerAccessTokenProvider(() => store.getState().auth.accessToken)
registerLocaleProvider(() => store.getState().app.locale)
registerUnauthorizedHandler(() => {
  store.dispatch(onLogout())
})

sagaMiddleware.run(rootSaga)

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
