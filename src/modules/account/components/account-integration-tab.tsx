import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AccountIntegrationTabProps {
  loading: boolean;
  saving: boolean;
  canWrite: boolean;
  writeBlockedReason?: string | null;
  partnerId: string;
  publicKeyMerchant: string;
  payinCallbackURL: string;
  payoutCallbackURL: string;
  onPartnerIdChange: (value: string) => void;
  onPublicKeyMerchantChange: (value: string) => void;
  onPayinCallbackURLChange: (value: string) => void;
  onPayoutCallbackURLChange: (value: string) => void;
  onSave: () => void;
}

export function AccountIntegrationTab({
  loading,
  saving,
  canWrite,
  writeBlockedReason,
  partnerId,
  publicKeyMerchant,
  payinCallbackURL,
  payoutCallbackURL,
  onPartnerIdChange,
  onPublicKeyMerchantChange,
  onPayinCallbackURLChange,
  onPayoutCallbackURLChange,
  onSave,
}: AccountIntegrationTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Integration key</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? <p className="text-sm text-muted-foreground">Đang tải integration key...</p> : null}
        {!canWrite && writeBlockedReason ? (
          <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Partner ID" value={partnerId} onChange={onPartnerIdChange} />
          <Field
            label="Public key merchant"
            value={publicKeyMerchant}
            className="md:col-span-2"
            onChange={onPublicKeyMerchantChange}
          />
          <Field
            label="Payin callback URL"
            value={payinCallbackURL}
            onChange={onPayinCallbackURLChange}
          />
          <Field
            label="Payout callback URL"
            value={payoutCallbackURL}
            onChange={onPayoutCallbackURLChange}
          />
        </div>

        <div className="flex justify-end">
          <Button onClick={onSave} disabled={saving || !canWrite}>
            {saving ? "Đang lưu..." : "Lưu integration key"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  className?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={`space-y-2 ${className || ""}`}>
      <Label>{label}</Label>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
