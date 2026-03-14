import { DateRangeFilterAdapter } from "@/components/adapters/date-range-filter-adapter";
import { FilterActionButtons } from "@/components/filters/filter-action-buttons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALL_PAYOUT_STATUS_VALUE,
  payoutStatusLabel,
  type PayoutDraftFilters,
} from "@/modules/payouts/payout-list.constants";

interface PayoutFilterCardProps {
  draftFilters: PayoutDraftFilters;
  onDraftChange: (next: PayoutDraftFilters) => void;
  onClear: () => void;
  onExport: () => void;
  onSearch: () => void;
  isExporting: boolean;
}

export function PayoutFilterCard({
  draftFilters,
  onDraftChange,
  onClear,
  onExport,
  onSearch,
  isExporting,
}: PayoutFilterCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bộ lọc</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <Input
            placeholder="Transaction ID"
            value={draftFilters.id}
            onChange={(event) =>
              onDraftChange({ ...draftFilters, id: event.target.value })
            }
          />
          <Input
            placeholder="Partner transaction"
            value={draftFilters.partnerTransaction}
            onChange={(event) =>
              onDraftChange({
                ...draftFilters,
                partnerTransaction: event.target.value,
              })
            }
          />
          <Input
            placeholder="Số tài khoản nhận"
            value={draftFilters.accountNumber}
            onChange={(event) =>
              onDraftChange({ ...draftFilters, accountNumber: event.target.value })
            }
          />
          <Select
            value={draftFilters.state || ALL_PAYOUT_STATUS_VALUE}
            onValueChange={(value) =>
              onDraftChange({
                ...draftFilters,
                state: value === ALL_PAYOUT_STATUS_VALUE ? "" : value,
              })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_PAYOUT_STATUS_VALUE}>
                Tất cả trạng thái
              </SelectItem>
              {Object.entries(payoutStatusLabel).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilterAdapter
            value={{ from: draftFilters.from, to: draftFilters.to }}
            onChange={(nextRange) =>
              onDraftChange({
                ...draftFilters,
                from: nextRange.from,
                to: nextRange.to,
              })
            }
            placeholder="Khoảng thời gian"
          />
        </div>

        <FilterActionButtons onClear={onClear} onExport={onExport} isExporting={isExporting} onSearch={onSearch} />
      </CardContent>
    </Card>
  );
}
