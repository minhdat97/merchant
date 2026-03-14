import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

import { useAppSelector } from '@/app/hooks'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { BaseLayout } from '@/components/layouts/base-layout'
import { getFirstMenuPath } from '@/core/navigation/menu-scope-helpers'
import { menuScopeConfig } from '@/core/navigation/menu-scope-config'
import {
  selectAccessToken,
  selectIsFetchingScope,
  selectKycStatus,
} from '@/state/auth/auth.slice'

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const accessToken = useAppSelector(selectAccessToken)
  const isFetchingScope = useAppSelector(selectIsFetchingScope)
  const kycStatus = useAppSelector(selectKycStatus)

  if (!accessToken) {
    return <Navigate to="/dang-nhap" replace />
  }

  if (isFetchingScope && kycStatus === 'unknown') {
    return <LoadingSpinner />
  }

  return <BaseLayout>{children}</BaseLayout>
}

interface AuthOnlyRouteProps {
  children: ReactNode
}

export function AuthOnlyRoute({ children }: AuthOnlyRouteProps) {
  const accessToken = useAppSelector(selectAccessToken)
  const isFetchingScope = useAppSelector(selectIsFetchingScope)
  const kycStatus = useAppSelector(selectKycStatus)

  if (accessToken) {
    if (isFetchingScope && kycStatus === 'unknown') {
      return <LoadingSpinner />
    }

    const nextPath = getFirstMenuPath(menuScopeConfig)

    return <Navigate to={nextPath ?? '/unauthorized'} replace />
  }

  return <div className="mx-auto min-h-screen flex flex-col justify-center items-center px-6">{children}</div>
}
