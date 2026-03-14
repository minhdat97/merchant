import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AccountPasswordTabProps {
  oldPassword: string;
  newPassword: string;
  onOldPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onSubmit: () => void;
}

export function AccountPasswordTab({
  oldPassword,
  newPassword,
  onOldPasswordChange,
  onNewPasswordChange,
  onSubmit,
}: AccountPasswordTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Đổi mật khẩu</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-w-xl">
        <div className="space-y-2">
          <Label>Mật khẩu hiện tại</Label>
          <Input
            type="password"
            value={oldPassword}
            onChange={(event) => onOldPasswordChange(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Mật khẩu mới</Label>
          <Input
            type="password"
            value={newPassword}
            onChange={(event) => onNewPasswordChange(event.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <Button onClick={onSubmit}>Đổi mật khẩu</Button>
        </div>
      </CardContent>
    </Card>
  );
}
