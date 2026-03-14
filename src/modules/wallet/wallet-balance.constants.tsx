import type { DataTableColumn } from "@/components/adapters/data-table-adapter";
import { Badge } from "@/components/ui/badge";
import type { WalletHistoryItem } from "@/modules/wallet/state/history-wallet.types";
import type { BaseQueryParams } from "@/types/base-query";

export const WALLET_PAGE_SIZE = 10;
export const ALL_WALLET_TYPE_VALUE = "__ALL_WALLET_TYPE__";

export const walletTypeOptions = [
  { value: "PAYOUT", label: "Chi hộ" },
  { value: "SETTLEMENT", label: "Đối soát" },
  { value: "STAFF", label: "Hệ thống" },
  { value: "TOP_UP", label: "Nạp tiền" },
];

export interface WalletQueryState {
  page: number;
  transaction: string;
  typeList: string[];
  from: string;
  to: string;
}

export type WalletDraftFilters = Omit<WalletQueryState, "page">;

export const parseTypeList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const toTypeListParam = (value: string[]) => value.join(",");

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);

const buildWalletFilter = (
  queryState: WalletDraftFilters & { merchantId: string; locale?: string },
) => {
  const filter: Record<string, unknown> = {};
  if (queryState.merchantId) filter.merchantIdList = [queryState.merchantId];
  if (queryState.transaction) filter.transaction = queryState.transaction.trim();
  if (queryState.typeList.length) filter.typeList = queryState.typeList;
  if (queryState.from || queryState.to) {
    filter.createdAt = {
      ...(queryState.from ? { from: queryState.from } : {}),
      ...(queryState.to ? { to: queryState.to } : {}),
    };
  }
  if (queryState.locale) filter.lang = queryState.locale;
  return filter;
};

export const toHistoryPayload = (
  queryState: WalletQueryState & { merchantId: string },
): BaseQueryParams => {
  const filter = buildWalletFilter(queryState);
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
    paging: {
      start: (queryState.page - 1) * WALLET_PAGE_SIZE,
      limit: WALLET_PAGE_SIZE,
    },
  };
};

export const toExportPayload = (
  queryState: WalletDraftFilters & { merchantId: string; locale: string },
): BaseQueryParams => {
  const filter = buildWalletFilter(queryState);
  return { ...(Object.keys(filter).length ? { filter } : {}) };
};

export const walletColumns: DataTableColumn<WalletHistoryItem>[] = [
  {
    key: "createdAt",
    header: "Thời gian",
    className: "w-44",
    cell: (row) => (row.createdAt ? new Date(row.createdAt).toLocaleString("vi-VN") : "-"),
  },
  { key: "transaction", header: "Mã giao dịch", cell: (row) => row.transaction || "-" },
  { key: "description", header: "Nội dung", cell: (row) => row.description || "-" },
  {
    key: "change",
    header: "Biến động",
    cell: (row) => <Badge variant={row.change === "+" ? "default" : "secondary"}>{row.change || "-"}</Badge>,
  },
  {
    key: "amount",
    header: "Số tiền",
    className: "text-right",
    cell: (row) => formatMoney(row.amount || 0),
  },
  {
    key: "balanceAfter",
    header: "Số dư sau GD",
    className: "text-right",
    cell: (row) => formatMoney(row.balance?.after?.cash || 0),
  },
];
