import { Eye } from "lucide-react";

import type { DataTableColumn } from "@/components/adapters/data-table-adapter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  formatMoney,
  payinStatusLabel,
} from "@/modules/payment-transactions/transaction-list.constants";
import type { PayinItem } from "@/modules/payment-transactions/state/payin.types";

export const createTransactionColumns = (
  onOpenDetail: (transactionId: string) => void,
): DataTableColumn<PayinItem>[] => [
  {
    key: "createdAt",
    header: "Tạo lúc",
    className: "w-44",
    cell: (row) => formatDate(row.createdAt),
  },
  {
    key: "paidAt",
    header: "Thanh toán lúc",
    className: "w-44",
    cell: (row) => formatDate(row.paidAt),
  },
  {
    key: "transactionId",
    header: "Transaction ID",
    cell: (row) => row.transactionId,
  },
  {
    key: "merchantName",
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
    key: "method",
    header: "Phương thức",
    cell: (row) => row.methodName || row.method || "-",
  },
  {
    key: "state",
    header: "Trạng thái",
    cell: (row) => (
      <Badge variant={row.state === "SUCCEEDED" ? "default" : "secondary"}>
        {payinStatusLabel[row.state] || row.state}
      </Badge>
    ),
  },
  {
    key: "actions",
    header: "Thao tác",
    className: "w-28",
    cell: (row) => (
      <Button variant="ghost" size="icon" onClick={() => onOpenDetail(row.transactionId)}>
        <Eye className="size-4" />
      </Button>
    ),
  },
];
