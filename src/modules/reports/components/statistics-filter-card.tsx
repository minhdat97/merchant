import { DateRangeFilterAdapter } from "@/components/adapters/date-range-filter-adapter";
import { ShopSearchSelectAdapter } from "@/components/adapters/shop-search-select-adapter";
import { FilterActionButtons } from "@/components/filters/filter-action-buttons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { StatisticsDraftFilters } from "@/modules/reports/statistics.constants";

interface StatisticsFilterCardProps {
  draftFilters: StatisticsDraftFilters;
  merchantId: string;
  onDraftChange: (next: StatisticsDraftFilters) => void;
  onClear: () => void;
  onSearch: () => void;
}

export function StatisticsFilterCard({
  draftFilters,
  merchantId,
  onDraftChange,
  onClear,
  onSearch,
}: StatisticsFilterCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Bộ lọc</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          <ShopSearchSelectAdapter
            value={draftFilters.shopId}
            merchantId={merchantId}
            placeholder="Cửa hàng"
            onValueChange={(value) => onDraftChange({ ...draftFilters, shopId: value })}
          />
          <Input
            placeholder="Phương thức"
            value={draftFilters.method}
            onChange={(event) => onDraftChange({ ...draftFilters, method: event.target.value })}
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
        <FilterActionButtons onClear={onClear} onSearch={onSearch} className="pt-1" />
      </CardContent>
    </Card>
  );
}
