import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'

import { ShopApi } from '@/modules/shops/state/shop.api'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const SHOP_LIST_SUCCESS_CODE = 130000
const OPTION_LIMIT = 20

interface ShopOption {
  shopId: string
  name: string
}

interface ShopSearchSelectAdapterProps {
  value: string
  onValueChange: (value: string) => void
  merchantId?: string
  placeholder?: string
  searchPlaceholder?: string
  emptyLabel?: string
  allLabel?: string
  className?: string
}

const mapShopOptions = (items: Array<{ shopId?: string; name?: string; vi?: { name?: string } }>) => {
  const mapped = items
    .map(item => ({
      shopId: item.shopId?.trim() || '',
      name: item.name?.trim() || item.vi?.name?.trim() || '',
    }))
    .filter(item => item.shopId)

  return Array.from(new Map(mapped.map(item => [item.shopId, item])).values())
}

export function ShopSearchSelectAdapter({
  value,
  onValueChange,
  merchantId,
  placeholder = 'Chọn cửa hàng',
  searchPlaceholder = 'Tìm theo tên shop...',
  emptyLabel = 'Không tìm thấy cửa hàng',
  allLabel = 'Tất cả cửa hàng',
  className,
}: ShopSearchSelectAdapterProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [options, setOptions] = useState<ShopOption[]>([])
  const [selectedOption, setSelectedOption] = useState<ShopOption | null>(null)

  const activeMerchantId = merchantId?.trim() || ''
  const selectedValue = value.trim()

  useEffect(() => {
    if (!open) {
      setSearchValue('')
    }
  }, [open])

  useEffect(() => {
    let isCancelled = false
    const timer = window.setTimeout(async () => {
      setLoading(true)

      try {
        const response = await ShopApi.getShops({
          filter: {
            ...(activeMerchantId ? { merchantIdList: [activeMerchantId] } : {}),
            ...(searchValue.trim() ? { name: searchValue.trim() } : {}),
          },
          paging: {
            start: 0,
            limit: OPTION_LIMIT,
          },
        })

        if (isCancelled) {
          return
        }

        if (response.code !== SHOP_LIST_SUCCESS_CODE) {
          setOptions([])
          return
        }

        setOptions(mapShopOptions(response.data.items ?? []))
      } catch {
        if (!isCancelled) {
          setOptions([])
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }, 250)

    return () => {
      isCancelled = true
      window.clearTimeout(timer)
    }
  }, [activeMerchantId, searchValue])

  useEffect(() => {
    if (!selectedValue) {
      setSelectedOption(null)
      return
    }

    const existing = options.find(option => option.shopId === selectedValue)

    if (existing) {
      setSelectedOption(existing)
      return
    }

    let isCancelled = false

    const fetchSelectedOption = async () => {
      try {
        const response = await ShopApi.getShops({
          filter: {
            ...(activeMerchantId ? { merchantIdList: [activeMerchantId] } : {}),
            shopIdList: [selectedValue],
          },
          paging: {
            start: 0,
            limit: 1,
          },
        })

        if (isCancelled || response.code !== SHOP_LIST_SUCCESS_CODE) {
          return
        }

        const nextOptions = mapShopOptions(response.data.items ?? [])
        setSelectedOption(nextOptions[0] ?? null)
      } catch {
        if (!isCancelled) {
          setSelectedOption(null)
        }
      }
    }

    void fetchSelectedOption()

    return () => {
      isCancelled = true
    }
  }, [activeMerchantId, options, selectedValue])

  const selectedLabel = useMemo(() => {
    if (!selectedValue) {
      return placeholder
    }

    return selectedOption?.name || selectedOption?.shopId || selectedValue
  }, [placeholder, selectedOption, selectedValue])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between bg-transparent font-normal hover:bg-transparent dark:bg-input/30 dark:hover:bg-input/30',
            !selectedValue && 'text-muted-foreground',
            className,
          )}
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="p-0" style={{ width: 'var(--radix-popover-trigger-width)' }}>
        <Command shouldFilter={false}>
          <CommandInput
            value={searchValue}
            onValueChange={nextValue => setSearchValue(nextValue)}
            placeholder={searchPlaceholder}
          />
          <CommandList>
            <CommandEmpty>{loading ? 'Đang tải...' : emptyLabel}</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="__all_shop__"
                onSelect={() => {
                  onValueChange('')
                  setOpen(false)
                }}
              >
                <Check className={cn('mr-2 size-4', !selectedValue ? 'opacity-100' : 'opacity-0')} />
                <span>{allLabel}</span>
              </CommandItem>
              {options.map(option => {
                const isSelected = selectedValue === option.shopId

                return (
                  <CommandItem
                    key={option.shopId}
                    value={`${option.name} ${option.shopId}`}
                    onSelect={() => {
                      onValueChange(option.shopId)
                      setOpen(false)
                    }}
                  >
                    <Check className={cn('mr-2 size-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                    <div className="min-w-0">
                      <p className="truncate">{option.name || option.shopId}</p>
                      {option.name ? <p className="text-xs text-muted-foreground truncate">{option.shopId}</p> : null}
                    </div>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
