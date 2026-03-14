import type { PropsWithChildren } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { ErrorBoundary } from 'react-error-boundary'

import { persistor, store } from '@/app/store'
import { ThemeProvider } from '@/components/theme-provider'
import { SidebarConfigProvider } from '@/contexts/sidebar-context'
import { AuthSessionSync } from '@/core/auth/session-sync'
import { ThemePresetSync } from '@/providers/theme-preset-sync'

const basename = process.env.REACT_APP_BASENAME || ''

function ErrorFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="text-xl font-semibold">Ứng dụng gặp lỗi</h1>
      <p className="text-sm text-muted-foreground">Vui lòng tải lại trang hoặc liên hệ đội kỹ thuật.</p>
    </div>
  )
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <ThemeProvider defaultTheme="system" storageKey="bo-ui-v2-theme">
            <SidebarConfigProvider>
              <BrowserRouter basename={basename}>
                <ThemePresetSync />
                <AuthSessionSync />
                {children}
              </BrowserRouter>
            </SidebarConfigProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </PersistGate>
    </Provider>
  )
}
