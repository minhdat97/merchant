import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  ACCOUNT_TAB_ITEMS,
  type AccountTabItem,
  type AccountTabKey,
} from '@/modules/account/account-tabs'
import type { KYCStatus } from '@/state/auth/auth.types'

interface AccountSectionNavProps {
  value: AccountTabKey
  kycStatus: KYCStatus
  onChange: (value: AccountTabKey) => void
}

const KYC_STATUS_BADGE_VARIANTS = {
  unknown: 'outline',
  required: 'destructive',
  pending: 'secondary',
  verified: 'default',
} as const

function NavButton({
  item,
  active,
  kycStatus,
  onChange,
}: {
  item: AccountTabItem
  active: boolean
  kycStatus: KYCStatus
  onChange: (value: AccountTabKey) => void
}) {
  const { t } = useTranslation()
  const Icon = item.icon
  const showKycBadge = item.key === 'kyc' && (kycStatus === 'required' || kycStatus === 'pending')

  return (
    <Button
      type="button"
      variant={active ? 'secondary' : 'ghost'}
      className={cn('h-10 w-full min-w-0 justify-start gap-2 overflow-hidden px-3', !active && 'text-muted-foreground')}
      onClick={() => onChange(item.key)}
    >
      <Icon className="size-4" />
      <span className="min-w-0 flex-1 truncate text-left">{t(item.labelKey)}</span>
      {showKycBadge ? (
        <Badge variant={KYC_STATUS_BADGE_VARIANTS[kycStatus]} className="ml-2 max-w-24 shrink truncate">
          {t(`accountKyc.status.${kycStatus}`)}
        </Badge>
      ) : null}
    </Button>
  )
}

export function AccountSectionNav({ value, kycStatus, onChange }: AccountSectionNavProps) {
  const { t } = useTranslation()

  const mobileItems = useMemo(() => ACCOUNT_TAB_ITEMS, [])
  const desktopItems = useMemo(() => ACCOUNT_TAB_ITEMS, [])

  return (
    <>
      <div className="w-full overflow-hidden lg:hidden">
        <div className="w-full overflow-x-auto overscroll-x-contain pb-2 touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <div className="inline-flex min-w-max gap-2">
            {mobileItems.map(item => (
              <Button
                key={item.key}
                type="button"
                size="sm"
                variant={value === item.key ? 'secondary' : 'outline'}
                className="h-9 shrink-0 gap-2 whitespace-nowrap px-3"
                onClick={() => onChange(item.key)}
              >
                <item.icon className="size-4" />
                <span>{t(item.labelKey)}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>

      <Card className="hidden h-fit border-dashed lg:block">
        <CardHeader className="space-y-1 pb-3">
          <CardTitle className="text-base">{t('accountInfo.nav.title')}</CardTitle>
          <p className="text-xs text-muted-foreground">{t('accountInfo.nav.helper')}</p>
        </CardHeader>
        <CardContent className="grid gap-1 overflow-hidden p-2 pt-0">
          {desktopItems.map(item => (
            <NavButton
              key={item.key}
              item={item}
              active={value === item.key}
              kycStatus={kycStatus}
              onChange={onChange}
            />
          ))}
        </CardContent>
      </Card>
    </>
  )
}
