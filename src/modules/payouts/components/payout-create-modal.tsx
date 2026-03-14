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
import type { CreatePayoutFormState } from "@/modules/payouts/payout-list.constants";
import type { PayoutBank } from "@/modules/payouts/state/payout.types";

interface PayoutCreateModalProps {
  open: boolean;
  actionLoading: boolean;
  canWrite: boolean;
  writeBlockedReason?: string | null;
  banks: PayoutBank[];
  form: CreatePayoutFormState;
  onOpenChange: (open: boolean) => void;
  onSubmit: () => void;
  onFormChange: (next: CreatePayoutFormState) => void;
}

export function PayoutCreateModal({
  open,
  actionLoading,
  canWrite,
  writeBlockedReason,
  banks,
  form,
  onOpenChange,
  onSubmit,
  onFormChange,
}: PayoutCreateModalProps) {
  return (
    <ModalAdapter
      open={open}
      title="Tạo lệnh chi hộ"
      onOpenChange={onOpenChange}
      footer={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={onSubmit} disabled={actionLoading || !canWrite}>
            {actionLoading ? "Đang tạo..." : "Tạo lệnh"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        {!canWrite && writeBlockedReason ? (
          <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
        ) : null}

        <div className="space-y-2">
          <Label>Merchant ID</Label>
          <Input
            value={form.merchantId}
            onChange={(event) =>
              onFormChange({ ...form, merchantId: event.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Số tiền</Label>
          <Input
            type="number"
            min={0}
            value={form.amount}
            onChange={(event) => onFormChange({ ...form, amount: event.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label>Số tài khoản</Label>
          <Input
            value={form.accountNumber}
            onChange={(event) =>
              onFormChange({ ...form, accountNumber: event.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Tên chủ tài khoản</Label>
          <Input
            value={form.accountName}
            onChange={(event) =>
              onFormChange({ ...form, accountName: event.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Ngân hàng</Label>
          <Select
            value={form.swiftCode || undefined}
            onValueChange={(value) => {
              const bank = banks.find((item) => item.swiftCode === value);
              onFormChange({
                ...form,
                swiftCode: value,
                bankName: bank?.vi || bank?.en || "",
              });
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn ngân hàng" />
            </SelectTrigger>
            <SelectContent>
              {banks
                .filter((bank) => bank.swiftCode)
                .map((bank) => (
                  <SelectItem key={bank.swiftCode} value={bank.swiftCode}>
                    {bank.vi || bank.en || bank.swiftCode}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Nội dung</Label>
          <Input
            value={form.content}
            onChange={(event) => onFormChange({ ...form, content: event.target.value })}
          />
        </div>
      </div>
    </ModalAdapter>
  );
}
