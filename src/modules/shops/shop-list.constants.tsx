import { Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";

import type { DataTableColumn } from "@/components/adapters/data-table-adapter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ShopItem } from "@/modules/shops/state/shop.types";
import type { BaseQueryParams } from "@/types/base-query";

export const SHOP_PAGE_SIZE = 10;

export interface ShopQueryState {
  page: number;
  shopId: string;
  shop: string;
  terminalId: string;
  accountNumber: string;
  from: string;
  to: string;
}

export type ShopDraftFilters = Omit<ShopQueryState, "page">;

export const defaultShopDraftFilters: ShopDraftFilters = {
  shopId: "",
  shop: "",
  terminalId: "",
  accountNumber: "",
  from: "",
  to: "",
};

export const toShopListPayload = (
  queryState: ShopQueryState & { merchantId: string },
): BaseQueryParams => {
  const filter: Record<string, unknown> = {};
  if (queryState.merchantId) filter.merchantIdList = [queryState.merchantId.trim()];
  if (queryState.shopId) filter.shopId = queryState.shopId.trim();
  if (queryState.shop) filter.shopIdList = [queryState.shop.trim()];
  if (queryState.terminalId) filter.terminalId = queryState.terminalId.trim();
  if (queryState.accountNumber) filter.accountNumber = queryState.accountNumber.trim();
  if (queryState.from && queryState.to) filter.createdAt = { from: queryState.from, to: queryState.to };

  return {
    ...(Object.keys(filter).length ? { filter } : {}),
    paging: {
      start: (queryState.page - 1) * SHOP_PAGE_SIZE,
      limit: SHOP_PAGE_SIZE,
    },
  };
};

export const createShopColumns = (
  navigate: ReturnType<typeof useNavigate>,
): DataTableColumn<ShopItem>[] => [
  { key: "shopId", header: "Shop ID", cell: (row) => row.shopId },
  { key: "name", header: "Tên cửa hàng", cell: (row) => row.name || "-" },
  { key: "address", header: "Địa chỉ", cell: (row) => row.address || "-" },
  { key: "hotline", header: "Hotline", cell: (row) => row.hotline || "-" },
  {
    key: "active",
    header: "Trạng thái",
    cell: (row) => (
      <Badge variant={Number(row.active) === 1 ? "default" : "secondary"}>
        {Number(row.active) === 1 ? "Hoạt động" : "Tạm dừng"}
      </Badge>
    ),
  },
  {
    key: "actions",
    header: "Thao tác",
    cell: (row) => (
      <Button
        variant="ghost"
        size="icon"
        onClick={() =>
          navigate(`/danh-sach-cua-hang/chi-tiet-cua-hang?shopId=${encodeURIComponent(row.shopId)}`)
        }
      >
        <Pencil className="size-4" />
      </Button>
    ),
  },
];
