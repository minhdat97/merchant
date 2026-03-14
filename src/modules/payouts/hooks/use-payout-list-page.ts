import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { createPayoutColumns } from "@/modules/payouts/components/payout-table-columns";
import { useKycWriteGuard } from "@/core/auth/use-kyc-write-guard";
import {
  defaultCreatePayoutForm,
  exportPayoutFileName,
  PAYOUT_PAGE_SIZE,
  toPayoutExportPayload,
  toPayoutListPayload,
  toPayoutStatisticPayload,
  type CreatePayoutFormState,
  type PayoutDraftFilters,
} from "@/modules/payouts/payout-list.constants";
import { selectLocale } from "@/state/app/app.slice";
import { selectUser } from "@/state/auth/auth.slice";
import { payoutSagaAction } from "@/modules/payouts/state/payout.saga";
import {
  selectPayoutActionLoading,
  selectPayoutBanks,
  selectPayoutError,
  selectPayoutExporting,
  selectPayoutList,
  selectPayoutLoading,
  selectPayoutStatistic,
  selectPayoutStatisticLoading,
  selectPayoutTotal,
} from "@/modules/payouts/state/payout.slice";

export function usePayoutListPage() {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const list = useAppSelector(selectPayoutList);
  const total = useAppSelector(selectPayoutTotal);
  const loading = useAppSelector(selectPayoutLoading);
  const statistic = useAppSelector(selectPayoutStatistic);
  const statisticLoading = useAppSelector(selectPayoutStatisticLoading);
  const actionLoading = useAppSelector(selectPayoutActionLoading);
  const isExporting = useAppSelector(selectPayoutExporting);
  const banks = useAppSelector(selectPayoutBanks);
  const error = useAppSelector(selectPayoutError);
  const user = useAppSelector(selectUser);
  const locale = useAppSelector(selectLocale);
  const { canWrite, writeBlockedReason } = useKycWriteGuard();

  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewTargetTransactionId, setReviewTargetTransactionId] = useState("");
  const [reviewState, setReviewState] = useState("SUCCEEDED");
  const [reviewBankTransaction, setReviewBankTransaction] = useState("");
  const [createPayoutOpen, setCreatePayoutOpen] = useState(false);
  const [createPayoutForm, setCreatePayoutForm] = useState<CreatePayoutFormState>(defaultCreatePayoutForm);

  const queryState = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString());
    return {
      page: Number(params.get("page") ?? "1"),
      state: params.get("state") ?? "",
      accountNumber: params.get("accountNumber") ?? "",
      partnerTransaction: params.get("partnerTransaction") ?? "",
      id: params.get("id") ?? "",
      from: params.get("from") ?? "",
      to: params.get("to") ?? "",
    };
  }, [searchParams]);

  const [draftFilters, setDraftFilters] = useState<PayoutDraftFilters>({
    state: queryState.state,
    accountNumber: queryState.accountNumber,
    partnerTransaction: queryState.partnerTransaction,
    id: queryState.id,
    from: queryState.from,
    to: queryState.to,
  });

  const merchantId = user?.merchantId || "";
  const hasNextPage = queryState.page * PAYOUT_PAGE_SIZE < total;
  const columns = useMemo(
    () =>
      createPayoutColumns({
        actionLoading,
        canWrite,
        onReview: (transactionId) => {
          if (!canWrite) {
            return;
          }
          setReviewTargetTransactionId(transactionId);
          setReviewState("SUCCEEDED");
          setReviewBankTransaction("");
          setReviewOpen(true);
        },
      }),
    [actionLoading, canWrite],
  );

  useEffect(() => {
    setDraftFilters({
      state: queryState.state,
      accountNumber: queryState.accountNumber,
      partnerTransaction: queryState.partnerTransaction,
      id: queryState.id,
      from: queryState.from,
      to: queryState.to,
    });
  }, [queryState]);

  useEffect(() => {
    dispatch(payoutSagaAction.getPayout(toPayoutListPayload({ ...queryState, merchantId })));
    dispatch(payoutSagaAction.getPayoutStatistic(toPayoutStatisticPayload({ ...queryState, merchantId })));
  }, [dispatch, merchantId, queryState]);

  useEffect(() => {
    dispatch(payoutSagaAction.getBanks());
  }, [dispatch]);

  const refreshList = () => dispatch(payoutSagaAction.getPayout(toPayoutListPayload({ ...queryState, merchantId })));

  const handleSearch = () => {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(draftFilters).forEach(([key, value]) => (value.trim() ? nextParams.set(key, value.trim()) : nextParams.delete(key)));
    nextParams.set("page", "1");
    setSearchParams(nextParams);
  };

  const handleClear = () => {
    setDraftFilters({ state: "", accountNumber: "", partnerTransaction: "", id: "", from: "", to: "" });
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      ["state", "accountNumber", "partnerTransaction", "id", "from", "to", "page"].forEach((key) => next.delete(key));
      return next;
    });
  };

  const handleExport = () =>
    dispatch(payoutSagaAction.exportPayout(toPayoutExportPayload({ ...queryState, merchantId, locale }), exportPayoutFileName()));

  const handleProcessReview = () => {
    if (!canWrite) return;
    if (!reviewTargetTransactionId) return;
    dispatch(
      payoutSagaAction.processReview(
        {
          transactionList: [
            {
              transactionId: reviewTargetTransactionId,
              state: reviewState,
              ...(reviewState === "SUCCEEDED" && reviewBankTransaction ? { bankTransaction: reviewBankTransaction } : {}),
            },
          ],
        },
        () => {
          setReviewOpen(false);
          refreshList();
        },
      ),
    );
  };

  const handleCreatePayout = () => {
    if (!canWrite) return;
    if (!createPayoutForm.merchantId || !createPayoutForm.amount || !createPayoutForm.accountNumber || !createPayoutForm.swiftCode || !createPayoutForm.content) return;
    const selectedBank = banks.find((bank) => bank.swiftCode === createPayoutForm.swiftCode);
    dispatch(
      payoutSagaAction.createPayout(
        {
          merchantId: createPayoutForm.merchantId,
          amount: Number(createPayoutForm.amount),
          content: createPayoutForm.content,
          beneficiary: {
            accountNumber: createPayoutForm.accountNumber,
            accountName: createPayoutForm.accountName,
            swiftCode: createPayoutForm.swiftCode,
            bankCode: createPayoutForm.swiftCode,
            bankName: selectedBank?.vi || selectedBank?.en || createPayoutForm.bankName,
          },
        },
        () => {
          setCreatePayoutOpen(false);
          setCreatePayoutForm(defaultCreatePayoutForm);
          refreshList();
        },
      ),
    );
  };

  return {
    list, loading, error, statistic, statisticLoading, actionLoading, isExporting, banks,
    canWrite, writeBlockedReason,
    queryState, hasNextPage, columns, draftFilters, reviewOpen, reviewTargetTransactionId, reviewState,
    reviewBankTransaction, createPayoutOpen, createPayoutForm, setSearchParams, setDraftFilters,
    setReviewOpen, setReviewState, setReviewBankTransaction, setCreatePayoutOpen, setCreatePayoutForm,
    handleSearch, handleClear, handleExport, handleProcessReview, handleCreatePayout,
  };
}
