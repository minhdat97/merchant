import { ModalAdapter } from "@/components/adapters/modal-adapter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PayoutReviewModalProps {
  open: boolean;
  targetTransactionId: string;
  reviewState: string;
  reviewBankTransaction: string;
  actionLoading: boolean;
  canWrite: boolean;
  writeBlockedReason?: string | null;
  onOpenChange: (open: boolean) => void;
  onReviewStateChange: (value: string) => void;
  onReviewBankTransactionChange: (value: string) => void;
  onSubmit: () => void;
}

export function PayoutReviewModal({
  open,
  targetTransactionId,
  reviewState,
  reviewBankTransaction,
  actionLoading,
  canWrite,
  writeBlockedReason,
  onOpenChange,
  onReviewStateChange,
  onReviewBankTransactionChange,
  onSubmit,
}: PayoutReviewModalProps) {
  return (
    <ModalAdapter
      open={open}
      title="Duyệt trạng thái chi hộ"
      onOpenChange={onOpenChange}
      footer={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
          <Button onClick={onSubmit} disabled={actionLoading || !canWrite}>
            {actionLoading ? "Đang xử lý..." : "Cập nhật"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        {!canWrite && writeBlockedReason ? (
          <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
        ) : null}

        <div className="space-y-2">
          <Label>Transaction ID</Label>
          <Input value={targetTransactionId} readOnly />
        </div>

        <div className="space-y-2">
          <Label>Trạng thái</Label>
          <Select value={reviewState} onValueChange={onReviewStateChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SUCCEEDED">Thành công</SelectItem>
              <SelectItem value="FAILED">Thất bại</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {reviewState === "SUCCEEDED" ? (
          <div className="space-y-2">
            <Label>Bank transaction</Label>
            <Input
              value={reviewBankTransaction}
              onChange={(event) => onReviewBankTransactionChange(event.target.value)}
            />
          </div>
        ) : null}
      </div>
    </ModalAdapter>
  );
}
