import { Download, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterActionButtonsProps {
  onClear: () => void;
  onSearch: () => void;
  onExport?: () => void;
  isExporting?: boolean;
  className?: string;
  inline?: boolean;
  clearLabel?: string;
  searchLabel?: string;
  exportLabel?: string;
  exportingLabel?: string;
}

export function FilterActionButtons({
  onClear,
  onSearch,
  onExport,
  isExporting = false,
  className,
  inline = false,
  clearLabel = "Xóa bộ lọc",
  searchLabel = "Tìm kiếm",
  exportLabel = "Export",
  exportingLabel = "Đang export...",
}: FilterActionButtonsProps) {
  const actionButtons = (
    <>
      <Button type="button" variant="outline" className="min-w-[112px]" onClick={onClear}>
        {clearLabel}
      </Button>
      {onExport ? (
        <Button
          type="button"
          variant="outline"
          className="min-w-[112px] gap-2"
          onClick={onExport}
          disabled={isExporting}
        >
          <Download className="size-4" />
          {isExporting ? exportingLabel : exportLabel}
        </Button>
      ) : null}
      <Button type="button" className="min-w-[112px] gap-2" onClick={onSearch}>
        <Search className="size-4" />
        {searchLabel}
      </Button>
    </>
  );

  if (inline) {
    return actionButtons;
  }

  return <div className={cn("flex flex-wrap items-center justify-end gap-2 pt-1", className)}>{actionButtons}</div>;
}
