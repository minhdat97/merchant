import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

import { useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { selectKycStatus } from "@/state/auth/auth.slice";

const bannerStyles = {
  unknown:
    "border-slate-400/40 bg-slate-50/90 text-slate-800 dark:border-slate-500/50 dark:bg-slate-900/30 dark:text-slate-100",
  required:
    "border-amber-500/40 bg-amber-50/90 text-amber-900 dark:border-amber-500/60 dark:bg-amber-950/30 dark:text-amber-100",
  pending:
    "border-sky-500/40 bg-sky-50/90 text-sky-900 dark:border-sky-500/60 dark:bg-sky-950/30 dark:text-sky-100",
} as const;

const bannerMessageKeys = {
  unknown: "accountKyc.softGateBanner.unknown",
  required: "accountKyc.softGateBanner.required",
  pending: "accountKyc.softGateBanner.pending",
} as const;

export function KycSoftGateBanner() {
  const { t } = useTranslation();
  const location = useLocation();
  const kycStatus = useAppSelector(selectKycStatus);

  if (
    kycStatus !== "unknown" &&
    kycStatus !== "required" &&
    kycStatus !== "pending"
  ) {
    return null;
  }

  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const currentTab = new URLSearchParams(location.search).get("tab");
  const hideCta =
    normalizedPath === "/thong-tin-tai-khoan" && currentTab === "kyc";

  return (
    <div className="px-4 pt-4 lg:px-6">
      <div
        className={cn("rounded-lg border px-4 py-3", bannerStyles[kycStatus])}
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-semibold">
                {t("accountKyc.softGateBanner.title")}
              </p>
              <p className="text-sm">{t(bannerMessageKeys[kycStatus])}</p>
            </div>
          </div>
          {!hideCta ? (
            <Button
              asChild
              size="sm"
              variant="default"
              className="w-full md:w-auto"
            >
              <Link to="/thong-tin-tai-khoan?tab=kyc">
                {t("accountKyc.softGateBanner.cta")}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
