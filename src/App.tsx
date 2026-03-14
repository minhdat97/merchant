import { AppRouter } from '@/components/router/app-router'
import { AppProviders } from '@/providers/app-providers'

function App() {
  return (
    <div className="font-sans antialiased" style={{ fontFamily: 'var(--font-inter)' }}>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </div>
  )
}

export default App
