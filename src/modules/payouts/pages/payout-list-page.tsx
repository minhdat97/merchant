import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { DataTableAdapter } from "@/components/adapters/data-table-adapter";
import { Button } from "@/components/ui/button";
import { PayoutCreateModal } from "@/modules/payouts/components/payout-create-modal";
import { PayoutFilterCard } from "@/modules/payouts/components/payout-filter-card";
import { PayoutReviewModal } from "@/modules/payouts/components/payout-review-modal";
import { PayoutStatisticCards } from "@/modules/payouts/components/payout-statistic-cards";
import { PAYOUT_PAGE_SIZE } from "@/modules/payouts/payout-list.constants";
import { usePayoutListPage } from "@/modules/payouts/hooks/use-payout-list-page";

export default function PayoutListPage() {
  const { t } = useTranslation();
  const {
    list,
    loading,
    statistic,
    statisticLoading,
    actionLoading,
    isExporting,
    banks,
    canWrite,
    writeBlockedReason,
    queryState,
    hasNextPage,
    columns,
    draftFilters,
    reviewOpen,
    reviewTargetTransactionId,
    reviewState,
    reviewBankTransaction,
    createPayoutOpen,
    createPayoutForm,
    setSearchParams,
    setDraftFilters,
    setReviewOpen,
    setReviewState,
    setReviewBankTransaction,
    setCreatePayoutOpen,
    setCreatePayoutForm,
    handleSearch,
    handleClear,
    handleExport,
    handleProcessReview,
    handleCreatePayout,
  } = usePayoutListPage();

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold tracking-tight">
          {t("payout.title")}
        </h2>
        <Button
          className="gap-2"
          disabled={!canWrite}
          onClick={() => setCreatePayoutOpen(true)}
        >
          <Plus className="size-4" />
          Tạo lệnh chi hộ
        </Button>
      </div>
      {!canWrite && writeBlockedReason ? (
        <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
      ) : null}

      <PayoutStatisticCards loading={statisticLoading} statistic={statistic} />
      <PayoutFilterCard
        draftFilters={draftFilters}
        onDraftChange={setDraftFilters}
        onClear={handleClear}
        onExport={handleExport}
        onSearch={handleSearch}
        isExporting={isExporting}
      />

      <DataTableAdapter
        columns={columns}
        rows={list}
        rowKey={(row) => row._id || row.transactionId}
        currentPage={queryState.page}
        pageSize={PAYOUT_PAGE_SIZE}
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

      <PayoutReviewModal
        open={reviewOpen}
        targetTransactionId={reviewTargetTransactionId}
        reviewState={reviewState}
        reviewBankTransaction={reviewBankTransaction}
        actionLoading={actionLoading}
        canWrite={canWrite}
        writeBlockedReason={writeBlockedReason}
        onOpenChange={setReviewOpen}
        onReviewStateChange={setReviewState}
        onReviewBankTransactionChange={setReviewBankTransaction}
        onSubmit={handleProcessReview}
      />

      <PayoutCreateModal
        open={createPayoutOpen}
        actionLoading={actionLoading}
        canWrite={canWrite}
        writeBlockedReason={writeBlockedReason}
        banks={banks}
        form={createPayoutForm}
        onOpenChange={setCreatePayoutOpen}
        onSubmit={handleCreatePayout}
        onFormChange={setCreatePayoutForm}
      />
    </div>
  );
}
