import { ModalAdapter } from "@/components/adapters/modal-adapter";
import { Button } from "@/components/ui/button";
import { formatDate, formatMoney, payinStatusLabel } from "@/modules/payment-transactions/transaction-list.constants";
import type { PayinItem } from "@/modules/payment-transactions/state/payin.types";

interface TransactionDetailModalProps {
  open: boolean;
  transactionId: string;
  loading: boolean;
  detail: PayinItem | null;
  onOpenChange: (open: boolean) => void;
}

export function TransactionDetailModal({
  open,
  transactionId,
  loading,
  detail,
  onOpenChange,
}: TransactionDetailModalProps) {
  return (
    <ModalAdapter
      open={open}
      title="Chi tiết giao dịch"
      onOpenChange={onOpenChange}
      description={transactionId ? `Transaction: ${transactionId}` : undefined}
      footer={
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Đóng
        </Button>
      }
    >
      {loading ? (
        <p className="text-sm text-muted-foreground">Đang tải chi tiết...</p>
      ) : !detail ? (
        <p className="text-sm text-muted-foreground">Không có dữ liệu chi tiết.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <DetailItem label="Transaction ID" value={detail.transactionId} />
          <DetailItem label="Partner transaction" value={detail.partnerTransaction || "-"} />
          <DetailItem label="Merchant" value={detail.merchantName || detail.merchantId || "-"} />
          <DetailItem label="Shop" value={detail.shopName || detail.shopId || "-"} />
          <DetailItem label="Số tiền" value={formatMoney(detail.amount || 0)} />
          <DetailItem label="Phí" value={formatMoney(detail.fee || 0)} />
          <DetailItem label="Tổng" value={formatMoney(detail.total || 0)} />
          <DetailItem label="Trạng thái" value={payinStatusLabel[detail.state] || detail.state} />
          <DetailItem label="Thanh toán lúc" value={formatDate(detail.paidAt)} />
          <DetailItem label="Tạo lúc" value={formatDate(detail.createdAt)} />
        </div>
      )}
    </ModalAdapter>
  );
}

function DetailItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
