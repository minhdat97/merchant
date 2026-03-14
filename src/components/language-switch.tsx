'use client'

import { useEffect } from 'react'
import { Languages } from 'lucide-react'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import i18n from '@/app/i18n'
import { Locale, selectLocale, setLocale } from '@/state/app/app.slice'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const localeOptions: Array<{ value: Locale; label: string }> = [
  { value: 'vi', label: 'VI' },
  { value: 'en', label: 'EN' },
]

export function LanguageSwitch() {
  const dispatch = useAppDispatch()
  const locale = useAppSelector(selectLocale)

  useEffect(() => {
    if (i18n.language !== locale) {
      void i18n.changeLanguage(locale)
    }
  }, [locale])

  const handleChange = (value: string) => {
    if (value !== 'vi' && value !== 'en') {
      return
    }

    const nextLocale = value as Locale

    dispatch(setLocale(nextLocale))
    void i18n.changeLanguage(nextLocale)
  }

  return (
    <Select value={locale} onValueChange={handleChange}>
      <SelectTrigger className="h-9 w-[88px] gap-1">
        <Languages className="size-4 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {localeOptions.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
