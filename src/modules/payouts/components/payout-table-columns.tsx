import { HandCoins } from "lucide-react";

import type { DataTableColumn } from "@/components/adapters/data-table-adapter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  formatMoney,
  payoutStatusLabel,
} from "@/modules/payouts/payout-list.constants";
import type { PayoutItem } from "@/modules/payouts/state/payout.types";

interface CreatePayoutColumnsOptions {
  actionLoading: boolean;
  canWrite: boolean;
  onReview: (transactionId: string) => void;
}

export const createPayoutColumns = ({
  actionLoading,
  canWrite,
  onReview,
}: CreatePayoutColumnsOptions): DataTableColumn<PayoutItem>[] => [
  {
    key: "createdAt",
    header: "Tạo lúc",
    className: "w-44",
    cell: (row) => formatDate(row.createdAt),
  },
  {
    key: "transactionId",
    header: "Transaction ID",
    cell: (row) => row.transactionId,
  },
  {
    key: "merchant",
    header: "Merchant",
    cell: (row) => row.merchantName || row.merchantId || "-",
  },
  {
    key: "partnerTransaction",
    header: "Partner Txn",
    cell: (row) => row.partnerTransaction || "-",
  },
  {
    key: "amount",
    header: "Số tiền",
    className: "text-right",
    cell: (row) => formatMoney(row.amount || 0),
  },
  {
    key: "beneficiary",
    header: "Tài khoản nhận",
    cell: (row) =>
      `${row.beneficiary?.accountNumber || "-"} / ${row.beneficiary?.bankName || "-"}`,
  },
  {
    key: "state",
    header: "Trạng thái",
    cell: (row) => (
      <Badge variant={row.state === "SUCCEEDED" ? "default" : "secondary"}>
        {payoutStatusLabel[row.state] || row.state}
      </Badge>
    ),
  },
  {
    key: "actions",
    header: "Thao tác",
    className: "w-28",
    cell: (row) => (
      <Button
        variant="ghost"
        size="icon"
        disabled={actionLoading || !canWrite || row.state !== "PROCESSING"}
        onClick={() => onReview(row.transactionId)}
      >
        <HandCoins className="size-4" />
      </Button>
    ),
  },
];
