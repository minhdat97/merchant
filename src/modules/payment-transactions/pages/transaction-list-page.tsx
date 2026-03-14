import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { DataTableAdapter } from "@/components/adapters/data-table-adapter";
import { TransactionDetailModal } from "@/modules/payment-transactions/components/transaction-detail-modal";
import { TransactionFilterCard } from "@/modules/payment-transactions/components/transaction-filter-card";
import { createTransactionColumns } from "@/modules/payment-transactions/components/transaction-table-columns";
import {
  defaultTransactionDraftFilters,
  exportPayinFileName,
  PAYIN_PAGE_SIZE,
  toPayinExportPayload,
  toPayinListPayload,
  type TransactionDraftFilters,
} from "@/modules/payment-transactions/transaction-list.constants";
import { selectLocale } from "@/state/app/app.slice";
import { selectUser } from "@/state/auth/auth.slice";
import { payinSagaAction } from "@/modules/payment-transactions/state/payin.saga";
import {
  selectPayinDetail,
  selectPayinDetailLoading,
  selectPayinError,
  selectPayinExporting,
  selectPayinList,
  selectPayinLoading,
  selectPayinTotal,
} from "@/modules/payment-transactions/state/payin.slice";

export default function TransactionListPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const list = useAppSelector(selectPayinList);
  const total = useAppSelector(selectPayinTotal);
  const loading = useAppSelector(selectPayinLoading);
  const detail = useAppSelector(selectPayinDetail);
  const detailLoading = useAppSelector(selectPayinDetailLoading);
  const isExporting = useAppSelector(selectPayinExporting);
  const error = useAppSelector(selectPayinError);
  const locale = useAppSelector(selectLocale);
  const user = useAppSelector(selectUser);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTransactionId, setDetailTransactionId] = useState("");

  const queryKey = searchParams.toString();
  const queryState = useMemo(() => {
    const params = new URLSearchParams(queryKey);
    return {
      page: Number(params.get("page") ?? "1"),
      shopId: params.get("shopId") ?? "",
      partnerTransaction: params.get("partnerTransaction") ?? "",
      merchantId: params.get("merchantId") ?? "",
      method: params.get("method") ?? "",
      id: params.get("id") ?? "",
      state: params.get("state") ?? "",
      remitterNumber: params.get("remitterNumber") ?? "",
      from: params.get("from") ?? "",
      to: params.get("to") ?? "",
    };
  }, [queryKey]);

  const [draftFilters, setDraftFilters] = useState<TransactionDraftFilters>({
    ...defaultTransactionDraftFilters,
    ...queryState,
  });

  const columns = useMemo(
    () =>
      createTransactionColumns((transactionId) => {
        setDetailTransactionId(transactionId);
        setDetailOpen(true);
      }),
    [],
  );

  const hasNextPage = queryState.page * PAYIN_PAGE_SIZE < total;

  useEffect(() => {
    setDraftFilters({
      shopId: queryState.shopId,
      partnerTransaction: queryState.partnerTransaction,
      merchantId: queryState.merchantId,
      method: queryState.method,
      id: queryState.id,
      state: queryState.state,
      remitterNumber: queryState.remitterNumber,
      from: queryState.from,
      to: queryState.to,
    });
  }, [queryState]);

  useEffect(() => {
    dispatch(payinSagaAction.getPayin(toPayinListPayload(queryState)));
  }, [dispatch, queryState]);

  useEffect(() => {
    if (!detailOpen || !detailTransactionId) return;
    dispatch(payinSagaAction.getPayinDetail(detailTransactionId));
    return () => {
      dispatch(payinSagaAction.resetDetail());
    };
  }, [detailOpen, detailTransactionId, dispatch]);

  const handleSearch = () => {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(draftFilters).forEach(([key, value]) =>
      value.trim() ? nextParams.set(key, value.trim()) : nextParams.delete(key),
    );
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  };

  const handleClear = () => {
    setDraftFilters(defaultTransactionDraftFilters);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      ["shopId", "partnerTransaction", "merchantId", "method", "id", "state", "remitterNumber", "from", "to", "page"].forEach(
        (key) => next.delete(key),
      );
      return next;
    });
  };

  const handleExport = () => {
    dispatch(
      payinSagaAction.exportPayment(
        toPayinExportPayload(
          {
            shopId: queryState.shopId,
            partnerTransaction: queryState.partnerTransaction,
            merchantId: queryState.merchantId,
            method: queryState.method,
            id: queryState.id,
            state: queryState.state,
            remitterNumber: queryState.remitterNumber,
            from: queryState.from,
            to: queryState.to,
          },
          locale,
        ),
        exportPayinFileName(),
      ),
    );
  };

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{t("transaction.title")}</h2>
      <TransactionFilterCard
        draftFilters={draftFilters}
        fallbackMerchantId={user?.merchantId || ""}
        isExporting={isExporting}
        onDraftChange={setDraftFilters}
        onClear={handleClear}
        onExport={handleExport}
        onSearch={handleSearch}
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <DataTableAdapter
        columns={columns}
        rows={list}
        rowKey={(row) => row._id || row.transactionId}
        currentPage={queryState.page}
        pageSize={PAYIN_PAGE_SIZE}
        hasNextPage={hasNextPage}
        onPageChange={(page) =>
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("page", String(page));
            return next;
          })
        }
        emptyState={loading ? "Đang tải dữ liệu..." : "Không có giao dịch"}
      />

      <TransactionDetailModal
        open={detailOpen}
        transactionId={detailTransactionId}
        loading={detailLoading}
        detail={detail}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}
