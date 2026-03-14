import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { DataTableAdapter } from "@/components/adapters/data-table-adapter";
import { Button } from "@/components/ui/button";
import { useKycWriteGuard } from "@/core/auth/use-kyc-write-guard";
import { ShopFilterCard } from "@/modules/shops/components/shop-filter-card";
import {
  createShopColumns,
  defaultShopDraftFilters,
  SHOP_PAGE_SIZE,
  toShopListPayload,
  type ShopDraftFilters,
} from "@/modules/shops/shop-list.constants";
import { selectUser } from "@/state/auth/auth.slice";
import { shopSagaAction } from "@/modules/shops/state/shop.saga";
import {
  selectShopError,
  selectShopList,
  selectShopLoading,
  selectShopTotal,
} from "@/modules/shops/state/shop.slice";

export default function ShopListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const list = useAppSelector(selectShopList);
  const total = useAppSelector(selectShopTotal);
  const loading = useAppSelector(selectShopLoading);
  const error = useAppSelector(selectShopError);
  const user = useAppSelector(selectUser);
  const { canWrite, writeBlockedReason } = useKycWriteGuard();

  const queryKey = searchParams.toString();
  const queryState = useMemo(() => {
    const params = new URLSearchParams(queryKey);
    return {
      page: Number(params.get("page") ?? "1"),
      shopId: params.get("shopId") ?? "",
      shop: params.get("shop") ?? params.get("name") ?? "",
      terminalId: params.get("terminalId") ?? "",
      accountNumber: params.get("accountNumber") ?? "",
      from: params.get("from") ?? "",
      to: params.get("to") ?? "",
    };
  }, [queryKey]);

  const [draftFilters, setDraftFilters] = useState<ShopDraftFilters>({
    ...defaultShopDraftFilters,
    ...queryState,
  });

  const merchantId = user?.merchantId || "";
  const columns = useMemo(() => createShopColumns(navigate), [navigate]);
  const hasNextPage = queryState.page * SHOP_PAGE_SIZE < total;

  useEffect(() => {
    setDraftFilters({
      shopId: queryState.shopId,
      shop: queryState.shop,
      terminalId: queryState.terminalId,
      accountNumber: queryState.accountNumber,
      from: queryState.from,
      to: queryState.to,
    });
  }, [queryState]);

  useEffect(() => {
    dispatch(shopSagaAction.getShops(toShopListPayload({ ...queryState, merchantId })));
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
    setDraftFilters(defaultShopDraftFilters);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      ["shopId", "shop", "name", "terminalId", "accountNumber", "from", "to", "page"].forEach((key) =>
        next.delete(key),
      );
      return next;
    });
  };

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">{t("store.title")}</h2>
        <Button className="gap-2" disabled={!canWrite} onClick={() => navigate("/danh-sach-cua-hang/tao-cua-hang")}>
          <Plus className="size-4" />
          Tạo cửa hàng
        </Button>
      </div>
      {!canWrite && writeBlockedReason ? (
        <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
      ) : null}

      <ShopFilterCard
        draftFilters={draftFilters}
        merchantId={merchantId}
        onDraftChange={setDraftFilters}
        onClear={handleClear}
        onSearch={handleSearch}
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DataTableAdapter
        columns={columns}
        rows={list}
        rowKey={(row) => row._id || row.shopId}
        currentPage={queryState.page}
        pageSize={SHOP_PAGE_SIZE}
        hasNextPage={hasNextPage}
        onPageChange={(page) =>
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("page", String(page));
            return next;
          })
        }
        emptyState={loading ? "Đang tải dữ liệu..." : "Không có cửa hàng"}
      />
    </div>
  );
}
