import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LocationOption {
  value: string;
  label: string;
}

interface ShopLocationFieldsProps {
  provinceCode: string;
  districtCode: string;
  wardCode: string;
  provinceOptions: LocationOption[];
  districtOptions: LocationOption[];
  wardOptions: LocationOption[];
  onProvinceChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onWardChange: (value: string) => void;
}

export function ShopLocationFields({
  provinceCode,
  districtCode,
  wardCode,
  provinceOptions,
  districtOptions,
  wardOptions,
  onProvinceChange,
  onDistrictChange,
  onWardChange,
}: ShopLocationFieldsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="space-y-2">
        <Label>Tỉnh / Thành phố</Label>
        <Select value={provinceCode || undefined} onValueChange={onProvinceChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn tỉnh" />
          </SelectTrigger>
          <SelectContent>
            {provinceOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Quận / Huyện</Label>
        <Select value={districtCode || undefined} onValueChange={onDistrictChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn quận/huyện" />
          </SelectTrigger>
          <SelectContent>
            {districtOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Phường / Xã</Label>
        <Select value={wardCode || undefined} onValueChange={onWardChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn phường/xã" />
          </SelectTrigger>
          <SelectContent>
            {wardOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
