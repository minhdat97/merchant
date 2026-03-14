import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AccountProfileTabProps {
  loading: boolean;
  saving: boolean;
  canWrite: boolean;
  writeBlockedReason?: string | null;
  merchantId: string;
  merchantName: string;
  contactName: string;
  contactPhone: string;
  email: string;
  address: string;
  onContactNameChange: (value: string) => void;
  onContactPhoneChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onSave: () => void;
}

export function AccountProfileTab({
  loading,
  saving,
  canWrite,
  writeBlockedReason,
  merchantId,
  merchantName,
  contactName,
  contactPhone,
  email,
  address,
  onContactNameChange,
  onContactPhoneChange,
  onEmailChange,
  onAddressChange,
  onSave,
}: AccountProfileTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Thông tin chung</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p> : null}
        {!canWrite && writeBlockedReason ? (
          <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Merchant ID" value={merchantId} readOnly />
          <Field label="Tên merchant" value={merchantName} readOnly />
          <Field label="Người liên hệ" value={contactName} onChange={onContactNameChange} />
          <Field label="Số điện thoại" value={contactPhone} onChange={onContactPhoneChange} />
          <Field label="Email" value={email} onChange={onEmailChange} />
          <Field label="Địa chỉ" value={address} onChange={onAddressChange} />
        </div>

        <div className="flex justify-end">
          <Button onClick={onSave} disabled={saving || !canWrite}>
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  value,
  readOnly,
  onChange,
}: {
  label: string;
  value: string;
  readOnly?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={value}
        readOnly={readOnly}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      />
    </div>
  );
}
