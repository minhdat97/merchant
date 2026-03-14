import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { DataTableAdapter } from "@/components/adapters/data-table-adapter";
import { runExportJob } from "@/lib/export-job";
import { WalletBalanceChip } from "@/modules/wallet/components/wallet-balance-chip";
import { WalletFilterCard } from "@/modules/wallet/components/wallet-filter-card";
import {
  formatMoney,
  parseTypeList,
  toExportPayload,
  toHistoryPayload,
  toTypeListParam,
  WALLET_PAGE_SIZE,
  walletColumns,
  type WalletDraftFilters,
} from "@/modules/wallet/wallet-balance.constants";
import { selectLocale } from "@/state/app/app.slice";
import { selectUser } from "@/state/auth/auth.slice";
import { HistoryWalletApi } from "@/modules/wallet/state/history-wallet.api";
import { historyWalletSagaAction } from "@/modules/wallet/state/history-wallet.saga";
import {
  historyWalletActions,
  selectHistoryWallet,
  selectHistoryWalletBalance,
  selectHistoryWalletBalanceLoading,
  selectHistoryWalletExporting,
  selectHistoryWalletLoading,
  selectHistoryWalletTotal,
} from "@/modules/wallet/state/history-wallet.slice";

export default function WalletBalancePage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const user = useAppSelector(selectUser);
  const loading = useAppSelector(selectHistoryWalletLoading);
  const balanceLoading = useAppSelector(selectHistoryWalletBalanceLoading);
  const isExporting = useAppSelector(selectHistoryWalletExporting);
  const history = useAppSelector(selectHistoryWallet);
  const total = useAppSelector(selectHistoryWalletTotal);
  const balance = useAppSelector(selectHistoryWalletBalance);
  const locale = useAppSelector(selectLocale);

  const queryKey = searchParams.toString();
  const queryState = useMemo(() => {
    const params = new URLSearchParams(queryKey);
    return {
      page: Number(params.get("page") ?? "1"),
      transaction: params.get("transaction") ?? "",
      typeList: parseTypeList(params.get("type") ?? ""),
      from: params.get("from") ?? "",
      to: params.get("to") ?? "",
    };
  }, [queryKey]);

  const [draftFilters, setDraftFilters] = useState<WalletDraftFilters>({
    transaction: queryState.transaction,
    typeList: queryState.typeList,
    from: queryState.from,
    to: queryState.to,
  });
  const merchantId = user?.merchantId || "";
  const hasNextPage = queryState.page * WALLET_PAGE_SIZE < total;

  useEffect(() => {
    setDraftFilters({
      transaction: queryState.transaction,
      typeList: queryState.typeList,
      from: queryState.from,
      to: queryState.to,
    });
  }, [queryState]);

  useEffect(() => {
    dispatch(
      historyWalletSagaAction.getHistoryWallet(
        toHistoryPayload({ ...queryState, merchantId }),
      ),
    );
  }, [dispatch, merchantId, queryState]);

  useEffect(() => {
    dispatch(historyWalletSagaAction.getWalletBalance());
  }, [dispatch, merchantId]);

  const handleSearch = () => {
    const nextParams = new URLSearchParams(searchParams);
    if (draftFilters.transaction.trim()) {
      nextParams.set("transaction", draftFilters.transaction.trim());
    } else {
      nextParams.delete("transaction");
    }
    if (draftFilters.typeList.length) {
      nextParams.set("type", toTypeListParam(draftFilters.typeList));
    } else {
      nextParams.delete("type");
    }
    if (draftFilters.from.trim()) {
      nextParams.set("from", draftFilters.from.trim());
    } else {
      nextParams.delete("from");
    }
    if (draftFilters.to.trim()) {
      nextParams.set("to", draftFilters.to.trim());
    } else {
      nextParams.delete("to");
    }
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  };

  const handleClear = () => {
    setDraftFilters({ transaction: "", typeList: [], from: "", to: "" });
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      ["transaction", "type", "from", "to", "page"].forEach((key) =>
        next.delete(key),
      );
      return next;
    });
  };

  const handleExport = async () => {
    dispatch(historyWalletActions.setHistoryWalletExporting(true));
    try {
      await runExportJob({
        request: () =>
          HistoryWalletApi.exportWallet(
            toExportPayload({
              merchantId,
              transaction: queryState.transaction,
              typeList: queryState.typeList,
              from: queryState.from,
              to: queryState.to,
              locale,
            }),
          ),
        fallbackFileName: `wallet_${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}.xlsx`,
      });
    } finally {
      dispatch(historyWalletActions.setHistoryWalletExporting(false));
    }
  };

  const handleReloadBalance = () => {
    dispatch(historyWalletSagaAction.getWalletBalance());
  };

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{t("balance.title")}</h2>
        <WalletBalanceChip
          balanceValue={formatMoney(balance)}
          isLoading={balanceLoading}
          reloadLabel={t("balance.reload")}
          reloadAriaLabel={t("balance.reloadAria")}
          onReload={handleReloadBalance}
        />
      </div>

      <WalletFilterCard
        draftFilters={draftFilters}
        isExporting={isExporting}
        onDraftChange={setDraftFilters}
        onClear={handleClear}
        onExport={handleExport}
        onSearch={handleSearch}
      />

      <DataTableAdapter
        columns={walletColumns}
        rows={history}
        rowKey={(row) => String(row.id)}
        currentPage={queryState.page}
        pageSize={WALLET_PAGE_SIZE}
        hasNextPage={hasNextPage}
        onPageChange={(page) =>
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("page", String(page));
            return next;
          })
        }
        emptyState={loading ? "Đang tải dữ liệu..." : "Không có dữ liệu"}
      />
    </div>
  );
}
