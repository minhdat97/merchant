import type { BaseQueryParams } from "@/types/base-query";

export const PAYOUT_PAGE_SIZE = 10;
export const ALL_PAYOUT_STATUS_VALUE = "__ALL__";

export const payoutStatusLabel: Record<string, string> = {
  SUCCEEDED: "Thành công",
  FAILED: "Thất bại",
  PROCESSING: "Đang xử lý",
  WAITING: "Đang chờ",
  REJECTED: "Từ chối",
};

export interface PayoutQueryState {
  page: number;
  state: string;
  accountNumber: string;
  partnerTransaction: string;
  id: string;
  from: string;
  to: string;
}

export interface PayoutDraftFilters {
  state: string;
  accountNumber: string;
  partnerTransaction: string;
  id: string;
  from: string;
  to: string;
}

export interface CreatePayoutFormState {
  merchantId: string;
  amount: string;
  accountNumber: string;
  accountName: string;
  swiftCode: string;
  bankName: string;
  content: string;
}

export const defaultCreatePayoutForm: CreatePayoutFormState = {
  merchantId: "",
  amount: "",
  accountNumber: "",
  accountName: "",
  swiftCode: "",
  bankName: "",
  content: "",
};

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);

export const formatDate = (value?: string) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("vi-VN");
};

const buildPayoutFilter = (
  queryState: Omit<PayoutQueryState, "page"> & { merchantId: string; locale?: string },
) => {
  const filter: Record<string, unknown> = {};

  if (queryState.merchantId) {
    filter.merchantIdList = [queryState.merchantId.trim()];
  }
  if (queryState.state) {
    filter.stateList = [queryState.state.trim()];
  }
  if (queryState.accountNumber) {
    filter.accountNumber = queryState.accountNumber.trim();
  }
  if (queryState.partnerTransaction) {
    filter.partnerTransaction = queryState.partnerTransaction.trim();
  }
  if (queryState.id) {
    filter.transactionId = queryState.id.trim();
  }
  if (queryState.from && queryState.to) {
    filter.createdAt = { from: queryState.from, to: queryState.to };
  }
  if (queryState.locale) {
    filter.lang = queryState.locale;
  }

  return filter;
};

export const toPayoutListPayload = (
  queryState: PayoutQueryState & { merchantId: string },
): BaseQueryParams => {
  const filter = buildPayoutFilter(queryState);
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
    paging: {
      start: (queryState.page - 1) * PAYOUT_PAGE_SIZE,
      limit: PAYOUT_PAGE_SIZE,
    },
  };
};

export const toPayoutStatisticPayload = (
  queryState: Omit<PayoutQueryState, "page"> & { merchantId: string },
): BaseQueryParams => {
  const filter = buildPayoutFilter(queryState);
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
  };
};

export const toPayoutExportPayload = (
  queryState: Omit<PayoutQueryState, "page"> & { merchantId: string; locale: string },
): BaseQueryParams => {
  const filter = buildPayoutFilter(queryState);
  return {
    ...(Object.keys(filter).length ? { filter } : {}),
  };
};

export const exportPayoutFileName = () =>
  `payout_${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}.xlsx`;
