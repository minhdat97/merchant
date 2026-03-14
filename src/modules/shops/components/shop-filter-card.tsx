import { DateRangeFilterAdapter } from "@/components/adapters/date-range-filter-adapter";
import { ShopSearchSelectAdapter } from "@/components/adapters/shop-search-select-adapter";
import { FilterActionButtons } from "@/components/filters/filter-action-buttons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ShopDraftFilters } from "@/modules/shops/shop-list.constants";

interface ShopFilterCardProps {
  draftFilters: ShopDraftFilters;
  merchantId: string;
  onDraftChange: (next: ShopDraftFilters) => void;
  onClear: () => void;
  onSearch: () => void;
}

export function ShopFilterCard({
  draftFilters,
  merchantId,
  onDraftChange,
  onClear,
  onSearch,
}: ShopFilterCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Bộ lọc</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <Input
            placeholder="Shop ID"
            value={draftFilters.shopId}
            onChange={(event) => onDraftChange({ ...draftFilters, shopId: event.target.value })}
          />
          <ShopSearchSelectAdapter
            value={draftFilters.shop}
            merchantId={merchantId}
            placeholder="Cửa hàng"
            onValueChange={(value) => onDraftChange({ ...draftFilters, shop: value })}
          />
          <Input
            placeholder="Terminal ID"
            value={draftFilters.terminalId}
            onChange={(event) =>
              onDraftChange({ ...draftFilters, terminalId: event.target.value })
            }
          />
          <Input
            placeholder="Số tài khoản"
            value={draftFilters.accountNumber}
            onChange={(event) =>
              onDraftChange({ ...draftFilters, accountNumber: event.target.value })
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
            className="md:col-span-2 xl:col-span-1"
          />
        </div>
        <FilterActionButtons onClear={onClear} onSearch={onSearch} />
      </CardContent>
    </Card>
  );
}
