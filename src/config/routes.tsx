import { lazy } from 'react'
import { Navigate } from 'react-router-dom'

import { useAppSelector } from '@/app/hooks'
import { AuthOnlyRoute, ProtectedRoute } from '@/core/auth/guards'
import { menuScopeConfig } from '@/core/navigation/menu-scope-config'
import { getFirstMenuPath } from '@/core/navigation/menu-scope-helpers'
import { protectedRouteMap } from '@/core/routing/route-map'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import {
  selectAccessToken,
  selectIsFetchingScope,
  selectKycStatus,
} from '@/state/auth/auth.slice'

const DangNhap = lazy(() => import('@/app/auth/dang-nhap/page'))
const DangKy = lazy(() => import('@/app/auth/dang-ky/page'))
const GuiOtp = lazy(() => import('@/app/auth/dat-lai-mat-khau/gui-otp/page'))
const DatLai = lazy(() => import('@/app/auth/dat-lai-mat-khau/dat-lai/page'))
const Unauthorized = lazy(() => import('@/app/errors/unauthorized/page'))
const NotFound = lazy(() => import('@/app/errors/not-found/page'))

function RootRedirect() {
  const accessToken = useAppSelector(selectAccessToken)
  const isFetchingScope = useAppSelector(selectIsFetchingScope)
  const kycStatus = useAppSelector(selectKycStatus)

  if (!accessToken) {
    return <Navigate to="/dang-nhap" replace />
  }

  if (isFetchingScope && kycStatus === 'unknown') {
    return <LoadingSpinner />
  }

  const firstPath = getFirstMenuPath(menuScopeConfig)

  return <Navigate to={firstPath ?? '/unauthorized'} replace />
}

export interface RouteConfig {
  path: string
  element: React.ReactNode
}

const protectedRoutes: RouteConfig[] = protectedRouteMap.map(route => ({
  path: route.path,
  element: <ProtectedRoute>{route.element}</ProtectedRoute>,
}))

export const routes: RouteConfig[] = [
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/dang-nhap',
    element: (
      <AuthOnlyRoute>
        <DangNhap />
      </AuthOnlyRoute>
    ),
  },
  {
    path: '/dang-ky',
    element: (
      <AuthOnlyRoute>
        <DangKy />
      </AuthOnlyRoute>
    ),
  },
  {
    path: '/dat-lai-mat-khau/gui-otp',
    element: (
      <AuthOnlyRoute>
        <GuiOtp />
      </AuthOnlyRoute>
    ),
  },
  {
    path: '/dat-lai-mat-khau/dat-lai',
    element: (
      <AuthOnlyRoute>
        <DatLai />
      </AuthOnlyRoute>
    ),
  },
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  ...protectedRoutes,
  {
    path: '*',
    element: <NotFound />,
  },
]
