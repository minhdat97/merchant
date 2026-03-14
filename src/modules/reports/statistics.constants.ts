import type { DataTableColumn } from "@/components/adapters/data-table-adapter";
import type { ShopStatisticItem } from "@/modules/reports/state/statistic.types";
import type { BaseQueryParams } from "@/types/base-query";

export const STATISTICS_PAGE_SIZE = 10;

export interface StatisticsQueryState {
  page: number;
  shopId: string;
  method: string;
  from: string;
  to: string;
}

export type StatisticsDraftFilters = Omit<StatisticsQueryState, "page">;

export interface ShopStatisticRow {
  rowKey: string;
  name: string;
  totalAmountToday: number;
  transactionCountToday: number;
  totalAmount: number;
  transactionCount: number;
}

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);

export const parsePage = (value: string | null) => {
  const parsed = Number(value ?? "1");
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.floor(parsed);
};

const toNumber = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const asRecord = (value: unknown) =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

export const toStatisticPayload = (input: StatisticsDraftFilters & { merchantId: string }): BaseQueryParams => {
  const filter: Record<string, unknown> = {};
  if (input.merchantId) filter.merchantIdList = [input.merchantId];
  if (input.from && input.to) filter.createdAt = { from: input.from, to: input.to };
  if (input.shopId) filter.shopIdList = [input.shopId.trim()];
  if (input.method) filter.methods = [input.method.trim()];
  return { ...(Object.keys(filter).length ? { filter } : {}) };
};

export const toShopStatisticPayload = (
  input: StatisticsQueryState & { merchantId: string },
): BaseQueryParams => {
  const filter: Record<string, unknown> = {};
  if (input.merchantId) filter.merchantIdList = [input.merchantId];
  if (input.from && input.to) filter.createdAt = { from: input.from, to: input.to };
  if (input.shopId) filter.shopIdList = [input.shopId.trim()];
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
    paging: {
      start: (input.page - 1) * STATISTICS_PAGE_SIZE,
      limit: STATISTICS_PAGE_SIZE,
    },
  };
};

export const normalizeShopStatisticRow = (
  item: ShopStatisticItem,
  index: number,
): ShopStatisticRow => {
  const record = asRecord(item);
  const vi = asRecord(record.vi);
  const statistic = asRecord(record.statistic);
  const today = asRecord(statistic.today);
  const sumary = asRecord(statistic.sumary);
  const summary = asRecord(statistic.summary);
  const todayStatistic = asRecord(record.todayStatistic);
  const totalStatistic = asRecord(record.totalStatistic);

  const rowKey =
    (typeof record.shopId === "string" && record.shopId) ||
    (typeof record._id === "string" && record._id) ||
    (typeof record.id === "string" && record.id) ||
    `stat-row-${index}`;

  const name =
    (typeof record.shopName === "string" && record.shopName) ||
    (typeof record.name === "string" && record.name) ||
    (typeof vi.name === "string" && vi.name) ||
    (typeof record.shopId === "string" && record.shopId) ||
    "-";

  return {
    rowKey,
    name,
    totalAmountToday: toNumber(
      record.totalAmountToday ?? today.totalAmount ?? todayStatistic.totalAmount,
    ),
    transactionCountToday: toNumber(
      record.transactionCountToday ?? today.transactionCount ?? today.count ?? todayStatistic.count,
    ),
    totalAmount: toNumber(
      record.totalAmount ?? sumary.totalAmount ?? summary.totalAmount ?? totalStatistic.totalAmount,
    ),
    transactionCount: toNumber(
      record.transactionCount ?? record.count ?? sumary.transactionCount ?? sumary.count ?? totalStatistic.count,
    ),
  };
};

export const statisticColumns: DataTableColumn<ShopStatisticRow>[] = [
  { key: "name", header: "Cửa hàng", cell: (row) => row.name },
  {
    key: "totalAmountToday",
    header: "Số tiền hôm nay",
    className: "text-right",
    cell: (row) => formatMoney(row.totalAmountToday),
  },
  {
    key: "transactionCountToday",
    header: "GD hôm nay",
    className: "text-right",
    cell: (row) => row.transactionCountToday,
  },
  {
    key: "totalAmount",
    header: "Tổng số tiền",
    className: "text-right",
    cell: (row) => formatMoney(row.totalAmount),
  },
  {
    key: "transactionCount",
    header: "Tổng GD",
    className: "text-right",
    cell: (row) => row.transactionCount,
  },
];
