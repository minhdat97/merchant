import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { DataTableAdapter } from "@/components/adapters/data-table-adapter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatisticsFilterCard } from "@/modules/reports/components/statistics-filter-card";
import { StatisticsSummaryCards } from "@/modules/reports/components/statistics-summary-cards";
import {
  normalizeShopStatisticRow,
  parsePage,
  statisticColumns,
  STATISTICS_PAGE_SIZE,
  toShopStatisticPayload,
  toStatisticPayload,
  type StatisticsDraftFilters,
} from "@/modules/reports/statistics.constants";
import { selectUser } from "@/state/auth/auth.slice";
import { statisticSagaAction } from "@/modules/reports/state/statistic.saga";
import {
  selectShopStatistic,
  selectStatisticError,
  selectStatisticLoading,
  selectStatisticShopLoading,
  selectStatisticShopTotal,
  selectStatisticSummary,
} from "@/modules/reports/state/statistic.slice";

export default function StatisticsPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const user = useAppSelector(selectUser);
  const loading = useAppSelector(selectStatisticLoading);
  const statistic = useAppSelector(selectStatisticSummary);
  const shopStatistic = useAppSelector(selectShopStatistic);
  const shopLoading = useAppSelector(selectStatisticShopLoading);
  const shopTotal = useAppSelector(selectStatisticShopTotal);
  const error = useAppSelector(selectStatisticError);

  const queryKey = searchParams.toString();
  const queryState = useMemo(() => {
    const params = new URLSearchParams(queryKey);
    return {
      page: parsePage(params.get("page")),
      shopId: params.get("shopId") ?? "",
      method: params.get("method") ?? "",
      from: params.get("from") ?? "",
      to: params.get("to") ?? "",
    };
  }, [queryKey]);

  const [draftFilters, setDraftFilters] = useState<StatisticsDraftFilters>({
    shopId: queryState.shopId,
    method: queryState.method,
    from: queryState.from,
    to: queryState.to,
  });

  const merchantId = user?.merchantId || "";
  const shopRows = useMemo(
    () => shopStatistic.map((item, index) => normalizeShopStatisticRow(item, index)),
    [shopStatistic],
  );
  const hasNextPage = queryState.page * STATISTICS_PAGE_SIZE < shopTotal;

  useEffect(() => {
    setDraftFilters({
      shopId: queryState.shopId,
      method: queryState.method,
      from: queryState.from,
      to: queryState.to,
    });
  }, [queryState]);

  useEffect(() => {
    dispatch(statisticSagaAction.getStatistic(toStatisticPayload({ ...queryState, merchantId })));
  }, [dispatch, merchantId, queryState]);

  useEffect(() => {
    dispatch(statisticSagaAction.getShopStatistic(toShopStatisticPayload({ ...queryState, merchantId })));
  }, [dispatch, merchantId, queryState]);

  const handleSearch = () => {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(draftFilters).forEach(([key, value]) =>
      value.trim() ? nextParams.set(key, value.trim()) : nextParams.delete(key),
    );
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  };

  const handleClear = () => {
    setDraftFilters({ shopId: "", method: "", from: "", to: "" });
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      ["shopId", "method", "from", "to", "page"].forEach((key) => next.delete(key));
      return next;
    });
  };

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{t("statistics.title")}</h2>
      <section className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <p className="text-sm font-medium text-muted-foreground">{t("statistics.summaryPanel.title")}</p>
          <p className="hidden text-xs text-muted-foreground lg:block">{t("statistics.summaryPanel.description")}</p>
        </div>
        <StatisticsSummaryCards statistic={statistic} />
      </section>
      <StatisticsFilterCard
        draftFilters={draftFilters}
        merchantId={merchantId}
        onDraftChange={setDraftFilters}
        onClear={handleClear}
        onSearch={handleSearch}
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Card>
        <CardHeader>
          <CardTitle>Danh sách cửa hàng thuộc merchant</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTableAdapter
            columns={statisticColumns}
            rows={shopRows}
            rowKey={(row) => row.rowKey}
            currentPage={queryState.page}
            pageSize={STATISTICS_PAGE_SIZE}
            hasNextPage={hasNextPage}
            onPageChange={(page) =>
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set("page", String(page));
                return next;
              })
            }
            emptyState={shopLoading ? "Đang tải thống kê theo cửa hàng..." : "Không có dữ liệu cửa hàng"}
          />
        </CardContent>
      </Card>

      {loading ? <p className="text-sm text-muted-foreground">Đang tải thống kê...</p> : null}
    </div>
  );
}
