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
  ALL_WALLET_TYPE_VALUE,
  walletTypeOptions,
  type WalletDraftFilters,
} from "@/modules/wallet/wallet-balance.constants";

interface WalletFilterCardProps {
  draftFilters: WalletDraftFilters;
  isExporting: boolean;
  onDraftChange: (next: WalletDraftFilters) => void;
  onClear: () => void;
  onExport: () => void;
  onSearch: () => void;
}

export function WalletFilterCard({
  draftFilters,
  isExporting,
  onDraftChange,
  onClear,
  onExport,
  onSearch,
}: WalletFilterCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bộ lọc</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <Input
            placeholder="Mã giao dịch"
            value={draftFilters.transaction}
            onChange={(event) => onDraftChange({ ...draftFilters, transaction: event.target.value })}
          />
          <Select
            value={draftFilters.typeList[0] || ALL_WALLET_TYPE_VALUE}
            onValueChange={(value) =>
              onDraftChange({
                ...draftFilters,
                typeList: value === ALL_WALLET_TYPE_VALUE ? [] : [value],
              })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Loại biến động" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_WALLET_TYPE_VALUE}>Tất cả loại biến động</SelectItem>
              {walletTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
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
