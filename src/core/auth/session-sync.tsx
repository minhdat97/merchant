import { useEffect, useRef } from 'react'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { authSagaAction } from '@/state/auth/auth.saga'
import { selectAccessToken } from '@/state/auth/auth.slice'

export function AuthSessionSync() {
  const dispatch = useAppDispatch()
  const accessToken = useAppSelector(selectAccessToken)
  const syncedTokenRef = useRef<string | null>(null)

  useEffect(() => {
    if (!accessToken) {
      syncedTokenRef.current = null
      return
    }

    if (syncedTokenRef.current === accessToken) {
      return
    }

    syncedTokenRef.current = accessToken
    dispatch(authSagaAction.syncSessionScope())
  }, [accessToken, dispatch])

  return null
}
