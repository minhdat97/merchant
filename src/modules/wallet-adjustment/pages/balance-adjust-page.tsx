import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useKycWriteGuard } from "@/core/auth/use-kyc-write-guard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { selectUser } from "@/state/auth/auth.slice";
import { balanceSagaAction } from "@/modules/wallet-adjustment/state/balance.saga";
import { selectBalanceLoading } from "@/modules/wallet-adjustment/state/balance.slice";

export default function BalanceAdjustPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const loading = useAppSelector(selectBalanceLoading);
  const { canWrite, writeBlockedReason } = useKycWriteGuard();

  const [change, setChange] = useState<"+" | "-">("+");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = () => {
    if (!canWrite) {
      return;
    }

    if (!user?.merchantId || !amount || !description) {
      return;
    }

    dispatch(
      balanceSagaAction.changeBalance(
        {
          merchantId: user.merchantId,
          amount: Number(amount),
          change,
          description,
        },
        () => {
          setAmount("");
          setDescription("");
          setChange("+");
          window.alert("Cập nhật số dư thành công");
        },
      ),
    );
  };

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{t("balance.change.title")}</h2>

      <Card>
        <CardHeader>
          <CardTitle>Cập nhật số dư merchant</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 max-w-2xl">
          <div className="space-y-2">
            <Label>Merchant ID</Label>
            <Input value={user?.merchantId || ""} readOnly />
          </div>

          <div className="space-y-2">
            <Label>Hành động</Label>
            <Select
              value={change}
              onValueChange={(value) => setChange(value as "+" | "-")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn hành động" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="+">Cộng số dư</SelectItem>
                <SelectItem value="-">Trừ số dư</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Số tiền</Label>
            <Input
              type="number"
              min={0}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Nội dung</Label>
            <Textarea
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          {!canWrite && writeBlockedReason ? (
            <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
          ) : null}

          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={loading || !canWrite}>
              {loading ? "Đang xử lý..." : "Gửi yêu cầu"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
