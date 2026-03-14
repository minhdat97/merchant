'use client'

import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'

import { routes } from '@/config/routes'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

export function AppRouter() {
  return (
    <Routes>
      {routes.map(route => (
        <Route
          key={route.path}
          path={route.path}
          element={<Suspense fallback={<LoadingSpinner />}>{route.element}</Suspense>}
        />
      ))}
    </Routes>
  )
}
