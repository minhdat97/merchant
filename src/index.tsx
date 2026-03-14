import React from 'react'
import { createRoot } from 'react-dom/client'

import { assertGatewayRuntimeConfig } from '@/api/gateway-config'
import './app/i18n'
import './index.css'
import App from './App'

assertGatewayRuntimeConfig()

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found')
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
