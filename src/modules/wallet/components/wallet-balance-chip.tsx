import { RefreshCw, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WalletBalanceChipProps {
  balanceValue: string;
  isLoading: boolean;
  reloadLabel: string;
  reloadAriaLabel: string;
  onReload: () => void;
}

export function WalletBalanceChip({
  balanceValue,
  isLoading,
  reloadLabel,
  reloadAriaLabel,
  onReload,
}: WalletBalanceChipProps) {
  return (
    <div className="flex w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2 shadow-xs sm:w-auto sm:min-w-[280px]">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <Wallet className="size-3.5" />
        </span>
        <p className={cn("truncate text-lg font-semibold leading-tight tracking-tight", isLoading && "opacity-70")}>
          {isLoading ? "..." : balanceValue}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 px-2.5"
        onClick={onReload}
        disabled={isLoading}
        aria-label={reloadAriaLabel}
      >
        <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
        <span className="text-xs">{reloadLabel}</span>
      </Button>
    </div>
  );
}
