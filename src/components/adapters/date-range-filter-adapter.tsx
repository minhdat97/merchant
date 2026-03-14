import { useMemo, useState } from 'react'
import { CalendarDays, X } from 'lucide-react'
import type { DateRange } from 'react-day-picker'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface DateRangeFilterAdapterValue {
  from: string
  to: string
}

interface DateRangeFilterAdapterProps {
  value: DateRangeFilterAdapterValue
  onChange: (nextValue: DateRangeFilterAdapterValue) => void
  placeholder?: string
  className?: string
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN')

const parseDate = (input: string) => {
  if (!input) {
    return undefined
  }

  const parsed = new Date(input)

  if (Number.isNaN(parsed.getTime())) {
    return undefined
  }

  return parsed
}

const formatRangeLabel = (value: DateRangeFilterAdapterValue, placeholder: string) => {
  const fromDate = parseDate(value.from)
  const toDate = parseDate(value.to)

  if (fromDate && toDate) {
    return `${dateFormatter.format(fromDate)} - ${dateFormatter.format(toDate)}`
  }

  if (fromDate) {
    return `Từ ${dateFormatter.format(fromDate)}`
  }

  return placeholder
}

export function DateRangeFilterAdapter({
  value,
  onChange,
  placeholder = 'Chọn khoảng thời gian',
  className,
}: DateRangeFilterAdapterProps) {
  const [open, setOpen] = useState(false)

  const selected = useMemo<DateRange | undefined>(() => {
    const fromDate = parseDate(value.from)
    const toDate = parseDate(value.to)

    if (!fromDate && !toDate) {
      return undefined
    }

    return {
      from: fromDate ?? toDate,
      ...(toDate ? { to: toDate } : {}),
    }
  }, [value.from, value.to])

  const hasValue = Boolean(value.from || value.to)

  const handleSelect = (range: DateRange | undefined) => {
    const nextValue = {
      from: range?.from ? range.from.toISOString() : '',
      to: range?.to ? range.to.toISOString() : '',
    }

    onChange(nextValue)

    if (range?.from && range?.to) {
      setOpen(false)
    }
  }

  return (
    <div className={cn('flex gap-2', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              'w-full justify-start bg-transparent text-left font-normal hover:bg-transparent dark:bg-input/30 dark:hover:bg-input/30',
              !hasValue && 'text-muted-foreground',
            )}
          >
            <CalendarDays className="mr-2 size-4" />
            {formatRangeLabel(value, placeholder)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={selected}
            onSelect={handleSelect}
            numberOfMonths={2}
            className="w-full [&_[role=gridcell]_button]:cursor-pointer [&_button]:cursor-pointer"
          />
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn('shrink-0', !hasValue && 'invisible')}
        aria-label="Xóa khoảng thời gian"
        onClick={() => onChange({ from: '', to: '' })}
      >
        <X className="size-4" />
      </Button>
    </div>
  )
}
