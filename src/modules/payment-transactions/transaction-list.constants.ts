import type { BaseQueryParams } from "@/types/base-query";

export const PAYIN_PAGE_SIZE = 10;
export const ALL_PAYIN_STATUS_VALUE = "__ALL__";

export const payinStatusLabel: Record<string, string> = {
  SUCCEEDED: "Thành công",
  FAILED: "Thất bại",
  PROCESSING: "Đang xử lý",
  REFUNDED: "Đã hoàn tiền",
  WAITING: "Đang chờ",
};

export interface TransactionQueryState {
  page: number;
  shopId: string;
  partnerTransaction: string;
  merchantId: string;
  method: string;
  id: string;
  state: string;
  remitterNumber: string;
  from: string;
  to: string;
}

export type TransactionDraftFilters = Omit<TransactionQueryState, "page">;

export const defaultTransactionDraftFilters: TransactionDraftFilters = {
  shopId: "",
  partnerTransaction: "",
  merchantId: "",
  method: "",
  id: "",
  state: "",
  remitterNumber: "",
  from: "",
  to: "",
};

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);

export const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN");
};

const buildPayinFilter = (
  queryState: Omit<TransactionQueryState, "page">,
  locale?: string,
) => {
  const filter: Record<string, unknown> = {};

  if (queryState.from && queryState.to) {
    filter.createdAt = { from: queryState.from, to: queryState.to };
  }
  if (queryState.shopId) {
    filter.shopIdList = [queryState.shopId.trim()];
  }
  if (queryState.partnerTransaction) {
    filter.partnerTransaction = queryState.partnerTransaction.trim();
  }
  if (queryState.merchantId) {
    filter.merchantIdList = [queryState.merchantId.trim()];
  }
  if (queryState.method) {
    filter.method = queryState.method.trim();
  }
  if (queryState.id) {
    filter.transactionId = queryState.id.trim();
  }
  if (queryState.state) {
    filter.stateList = [queryState.state.trim()];
  }
  if (queryState.remitterNumber) {
    filter.remitterNumber = queryState.remitterNumber.trim();
  }
  if (locale) {
    filter.lang = locale;
  }

  return filter;
};

export const toPayinListPayload = (queryState: TransactionQueryState): BaseQueryParams => {
  const filter = buildPayinFilter(queryState);
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
    paging: {
      start: (queryState.page - 1) * PAYIN_PAGE_SIZE,
      limit: PAYIN_PAGE_SIZE,
    },
    sort: { paidAt: "DESC" },
  };
};

export const toPayinExportPayload = (
  queryState: Omit<TransactionQueryState, "page">,
  locale: string,
): BaseQueryParams => {
  const filter = buildPayinFilter(queryState, locale);
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
    sort: { paidAt: "DESC" },
  };
};

export const exportPayinFileName = () =>
  `payin_${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}.xlsx`;
