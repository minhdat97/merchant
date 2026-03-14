import type { LucideIcon } from 'lucide-react'
import { KeyRound, ShieldUser, Store, UserLock } from 'lucide-react'

import type { KYCStatus } from '@/state/auth/auth.types'

export const ACCOUNT_TAB_KEYS = ['kyc', 'profile', 'password', 'integration'] as const

export type AccountTabKey = (typeof ACCOUNT_TAB_KEYS)[number]

const ACCOUNT_TAB_KEY_SET = new Set<AccountTabKey>(ACCOUNT_TAB_KEYS)

export interface AccountTabItem {
  key: AccountTabKey
  icon: LucideIcon
  labelKey: string
}

export const ACCOUNT_TAB_ITEMS: AccountTabItem[] = [
  { key: 'kyc', icon: ShieldUser, labelKey: 'accountInfo.nav.kyc' },
  { key: 'profile', icon: Store, labelKey: 'accountInfo.nav.profile' },
  { key: 'password', icon: UserLock, labelKey: 'accountInfo.nav.password' },
  { key: 'integration', icon: KeyRound, labelKey: 'accountInfo.nav.integration' },
]

export const isAccountTabKey = (value: string | null): value is AccountTabKey => {
  if (!value) {
    return false
  }

  return ACCOUNT_TAB_KEY_SET.has(value as AccountTabKey)
}

export const resolveAccountFallbackTab = (kycStatus: KYCStatus): AccountTabKey => {
  return kycStatus === 'verified' ? 'profile' : 'kyc'
}
