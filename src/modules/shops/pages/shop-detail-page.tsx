import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Badge } from "@/components/ui/badge";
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
import { shopSagaAction } from "@/modules/shops/state/shop.saga";
import { selectSelectedShop, selectShopLoading, selectShopSaving } from "@/modules/shops/state/shop.slice";

const resolveImageLinks = (images: unknown) => {
  if (!Array.isArray(images)) return [];
  return images
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && "file" in item) {
        const file = (item as Record<string, unknown>).file;
        return typeof file === "string" ? file : "";
      }
      return "";
    })
    .filter(Boolean);
};

export default function ShopDetailPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const shop = useAppSelector(selectSelectedShop);
  const loading = useAppSelector(selectShopLoading);
  const saving = useAppSelector(selectShopSaving);
  const { canWrite, writeBlockedReason } = useKycWriteGuard();
  const shopId = searchParams.get("shopId") || "";

  const [hotline, setHotline] = useState("");
  const [active, setActive] = useState("1");
  const [images, setImages] = useState<File[]>([]);

  const imageLinks = useMemo(() => resolveImageLinks(shop?.images), [shop?.images]);

  useEffect(() => {
    if (!shopId) return;
    dispatch(shopSagaAction.getShopDetail(shopId));
    return () => {
      dispatch(shopSagaAction.resetSelectedShop());
    };
  }, [dispatch, shopId]);

  useEffect(() => {
    if (!shop) return;
    setHotline((shop.hotline as string) || "");
    setActive(String(shop.active ?? 1));
  }, [shop]);

  const handleSave = () => {
    if (!canWrite || !shopId) return;
    dispatch(
      shopSagaAction.updateShop(
        { shopId, hotline, active: Number(active), images },
        () => window.alert("Cập nhật cửa hàng thành công"),
        () => dispatch(shopSagaAction.getShopDetail(shopId)),
      ),
    );
  };

  if (!shopId) {
    return (
      <div className="px-4 lg:px-6">
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">Thiếu `shopId` trên URL.</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <Button variant="ghost" className="gap-2" onClick={() => navigate("/danh-sach-cua-hang")}>
        <ArrowLeft className="size-4" />
        Quay lại danh sách
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Chi tiết cửa hàng</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && !shop ? <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p> : null}
          {!canWrite && writeBlockedReason ? (
            <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <ReadonlyField label="Shop ID" value={shop?.shopId || shopId} />
            <ReadonlyField label="Tên cửa hàng" value={(shop?.name as string) || ""} />
            <ReadonlyField label="Địa chỉ" value={(shop?.address as string) || ""} />
            <EditableField label="Hotline" value={hotline} onChange={setHotline} />

            <div className="space-y-2">
              <Label>Trạng thái</Label>
              <Select value={active} onValueChange={setActive}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Hoạt động</SelectItem>
                  <SelectItem value="0">Tạm dừng</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Upload ảnh mới</Label>
              <Input type="file" multiple onChange={(event) => setImages(Array.from(event.target.files ?? []))} />
            </div>
          </div>

          {imageLinks.length > 0 ? (
            <div className="space-y-2">
              <Label>Ảnh hiện tại</Label>
              <div className="flex flex-wrap gap-2">
                {imageLinks.map((item, index) => (
                  <Badge key={`${item}-${index}`} variant="secondary">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate("/danh-sach-cua-hang")}>
              Đóng
            </Button>
            <Button onClick={handleSave} disabled={saving || !canWrite}>
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} readOnly />
    </div>
  );
}

function EditableField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
