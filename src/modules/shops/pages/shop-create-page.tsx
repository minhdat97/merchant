import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { ShopLocationFields } from "@/modules/shops/components/shop-location-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useKycWriteGuard } from "@/core/auth/use-kyc-write-guard";
import { selectUser } from "@/state/auth/auth.slice";
import { locationSagaAction } from "@/state/location/location.saga";
import { selectDistricts, selectProvinces, selectWards } from "@/state/location/location.slice";
import { shopSagaAction } from "@/modules/shops/state/shop.saga";
import { selectShopSaving } from "@/modules/shops/state/shop.slice";

const toOptions = <T, VK extends keyof T, LK extends keyof T>(
  list: T[],
  valueKey: VK,
  labelKey: LK,
) =>
  list
    .map((item) => ({
      value: String(item[valueKey] ?? ""),
      label: String(item[labelKey] ?? ""),
    }))
    .filter((item) => item.value && item.label);

export default function ShopCreatePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector(selectUser);
  const saving = useAppSelector(selectShopSaving);
  const { canWrite, writeBlockedReason } = useKycWriteGuard();
  const provinces = useAppSelector(selectProvinces);
  const districts = useAppSelector(selectDistricts);
  const wards = useAppSelector(selectWards);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [provinceCode, setProvinceCode] = useState("");
  const [districtCode, setDistrictCode] = useState("");
  const [wardCode, setWardCode] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const provinceOptions = useMemo(
    () => toOptions(provinces, "province_code", "province_name"),
    [provinces],
  );
  const districtOptions = useMemo(
    () => toOptions(districts, "district_code", "district_name"),
    [districts],
  );
  const wardOptions = useMemo(() => toOptions(wards, "wards_code", "wards_name"), [wards]);

  useEffect(() => {
    dispatch(locationSagaAction.getLocations({ type: "province" }));
  }, [dispatch]);

  const handleProvinceChange = (value: string) => {
    setProvinceCode(value);
    setDistrictCode("");
    setWardCode("");
    dispatch(locationSagaAction.clearDistrictWard());
    dispatch(locationSagaAction.getLocations({ type: "district", province_code: value }));
  };

  const handleDistrictChange = (value: string) => {
    setDistrictCode(value);
    setWardCode("");
    dispatch(locationSagaAction.clearWard());
    dispatch(locationSagaAction.getLocations({ type: "ward", district_code: value }));
  };

  const handleSubmit = () => {
    if (!canWrite) {
      setError(writeBlockedReason || "Chưa thể tạo cửa hàng vì trạng thái KYC chưa hợp lệ");
      return;
    }

    if (!name || !address || !wardCode || !user?.merchantId) {
      setError("Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }
    setError(null);
    dispatch(
      shopSagaAction.createShop(
        { name, merchantId: user.merchantId, wardCode, address, images: files },
        () => navigate("/danh-sach-cua-hang"),
      ),
    );
  };

  return (
    <div className="px-4 lg:px-6 space-y-4">
      <Button variant="ghost" className="gap-2" onClick={() => navigate("/danh-sach-cua-hang")}>
        <ArrowLeft className="size-4" />
        Quay lại danh sách
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Tạo cửa hàng</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Tên cửa hàng</Label>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </div>

          <ShopLocationFields
            provinceCode={provinceCode}
            districtCode={districtCode}
            wardCode={wardCode}
            provinceOptions={provinceOptions}
            districtOptions={districtOptions}
            wardOptions={wardOptions}
            onProvinceChange={handleProvinceChange}
            onDistrictChange={handleDistrictChange}
            onWardChange={setWardCode}
          />

          <div className="space-y-2">
            <Label>Địa chỉ chi tiết</Label>
            <Textarea value={address} onChange={(event) => setAddress(event.target.value)} rows={3} />
          </div>

          <div className="space-y-2">
            <Label>Hình ảnh cửa hàng</Label>
            <Input type="file" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {!canWrite && writeBlockedReason ? (
            <p className="text-sm text-muted-foreground">{writeBlockedReason}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate("/danh-sach-cua-hang")}>
              Hủy
            </Button>
            <Button onClick={handleSubmit} disabled={saving || !canWrite}>
              {saving ? "Đang tạo..." : "Tạo cửa hàng"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
