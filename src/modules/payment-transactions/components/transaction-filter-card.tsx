import { DateRangeFilterAdapter } from "@/components/adapters/date-range-filter-adapter";
import { ShopSearchSelectAdapter } from "@/components/adapters/shop-search-select-adapter";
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
  ALL_PAYIN_STATUS_VALUE,
  payinStatusLabel,
  type TransactionDraftFilters,
} from "@/modules/payment-transactions/transaction-list.constants";

interface TransactionFilterCardProps {
  draftFilters: TransactionDraftFilters;
  fallbackMerchantId: string;
  isExporting: boolean;
  onDraftChange: (next: TransactionDraftFilters) => void;
  onClear: () => void;
  onExport: () => void;
  onSearch: () => void;
}

export function TransactionFilterCard({
  draftFilters,
  fallbackMerchantId,
  isExporting,
  onDraftChange,
  onClear,
  onExport,
  onSearch,
}: TransactionFilterCardProps) {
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
            onChange={(event) => onDraftChange({ ...draftFilters, id: event.target.value })}
          />
          <Input
            placeholder="Partner transaction"
            value={draftFilters.partnerTransaction}
            onChange={(event) =>
              onDraftChange({ ...draftFilters, partnerTransaction: event.target.value })
            }
          />
          <Input
            placeholder="Merchant ID"
            value={draftFilters.merchantId}
            onChange={(event) => onDraftChange({ ...draftFilters, merchantId: event.target.value })}
          />
          <ShopSearchSelectAdapter
            value={draftFilters.shopId}
            merchantId={draftFilters.merchantId.trim() || fallbackMerchantId}
            placeholder="Cửa hàng"
            onValueChange={(value) => onDraftChange({ ...draftFilters, shopId: value })}
          />
          <Input
            placeholder="Phương thức"
            value={draftFilters.method}
            onChange={(event) => onDraftChange({ ...draftFilters, method: event.target.value })}
          />
          <Select
            value={draftFilters.state || ALL_PAYIN_STATUS_VALUE}
            onValueChange={(value) =>
              onDraftChange({
                ...draftFilters,
                state: value === ALL_PAYIN_STATUS_VALUE ? "" : value,
              })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_PAYIN_STATUS_VALUE}>Tất cả trạng thái</SelectItem>
              {Object.entries(payinStatusLabel).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Số tài khoản chuyển"
            value={draftFilters.remitterNumber}
            onChange={(event) =>
              onDraftChange({ ...draftFilters, remitterNumber: event.target.value })
            }
          />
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
