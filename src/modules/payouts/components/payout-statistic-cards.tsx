import type { LucideIcon } from "lucide-react";
import { ArrowLeftRight, Wallet } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";
import { formatMoney } from "@/modules/payouts/payout-list.constants";
import type { PayoutStatisticSummary } from "@/modules/payouts/state/payout.types";

type PayoutMetricKey = "totalAmount" | "totalCount";
type PayoutMetricFormat = "money" | "count";
type PayoutMetricVariant = "emerald" | "violet";
type PayoutMetricLayout = "desktop" | "mobile";

interface PayoutStatisticCardsProps {
  loading: boolean;
  statistic: PayoutStatisticSummary | null;
}

interface PayoutMetricConfig {
  key: PayoutMetricKey;
  titleKey: string;
  shortTitleKey: string;
  icon: LucideIcon;
  format: PayoutMetricFormat;
  accentVariant: PayoutMetricVariant;
}

interface PayoutMetricItem extends PayoutMetricConfig {
  value: number;
}

const PAYOUT_METRICS: PayoutMetricConfig[] = [
  {
    key: "totalAmount",
    titleKey: "payout.card.1",
    shortTitleKey: "payout.cardShort.1",
    icon: Wallet,
    format: "money",
    accentVariant: "emerald",
  },
  {
    key: "totalCount",
    titleKey: "payout.card.2",
    shortTitleKey: "payout.cardShort.2",
    icon: ArrowLeftRight,
    format: "count",
    accentVariant: "violet",
  },
];

const PAYOUT_ACCENT_STYLES: Record<PayoutMetricVariant, { strip: string; icon: string }> = {
  emerald: { strip: "bg-emerald-500/80", icon: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  violet: { strip: "bg-violet-500/80", icon: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
};

const formatCount = (value: number, language: string) => {
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return new Intl.NumberFormat(locale).format(value);
};

const getMetricValue = (metricKey: PayoutMetricKey, statistic: PayoutStatisticSummary | null) => {
  switch (metricKey) {
    case "totalAmount":
      return statistic?.totalStatistic?.totalAmount ?? 0;
    case "totalCount":
      return statistic?.totalStatistic?.count ?? 0;
    default:
      return 0;
  }
};

const resolveShortTitle = (shortTitle: string, title: string, fallbackKey: string) =>
  shortTitle === fallbackKey ? title : shortTitle;

export function PayoutStatisticCards({ loading, statistic }: PayoutStatisticCardsProps) {
  const { t, i18n } = useTranslation();

  const metrics = useMemo<PayoutMetricItem[]>(
    () =>
      PAYOUT_METRICS.map((metric) => ({
        ...metric,
        value: getMetricValue(metric.key, statistic),
      })),
    [statistic],
  );

  return (
    <div className="space-y-1.5">
      <div className="hidden gap-1.5 md:grid md:grid-cols-2">
        {metrics.map((metric) => (
          <PayoutMetricCard
            key={metric.key}
            title={t(metric.titleKey)}
            shortTitle={resolveShortTitle(t(metric.shortTitleKey), t(metric.titleKey), metric.shortTitleKey)}
            value={
              loading
                ? "..."
                : metric.format === "money"
                  ? formatMoney(metric.value)
                  : formatCount(metric.value, i18n.language)
            }
            icon={metric.icon}
            accentVariant={metric.accentVariant}
            layout="desktop"
          />
        ))}
      </div>
      <div className="w-full md:hidden">
        <div className="grid grid-cols-2 gap-1.5">
          {metrics.map((metric) => (
            <PayoutMetricCard
              key={metric.key}
              title={t(metric.titleKey)}
              shortTitle={resolveShortTitle(t(metric.shortTitleKey), t(metric.titleKey), metric.shortTitleKey)}
              value={
                loading
                  ? "..."
                  : metric.format === "money"
                    ? formatMoney(metric.value)
                    : formatCount(metric.value, i18n.language)
              }
              icon={metric.icon}
              accentVariant={metric.accentVariant}
              layout="mobile"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function PayoutMetricCard({
  title,
  shortTitle,
  value,
  icon: Icon,
  accentVariant,
  layout,
}: {
  title: string;
  shortTitle: string;
  value: string;
  icon: LucideIcon;
  accentVariant: PayoutMetricVariant;
  layout: PayoutMetricLayout;
}) {
  const accentStyle = PAYOUT_ACCENT_STYLES[accentVariant];
  const isMobile = layout === "mobile";

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-lg border bg-card p-2.5 shadow-xs",
        isMobile ? "min-h-[80px] w-full min-w-0" : "min-h-[88px]",
      )}
    >
      <div className={cn("absolute inset-y-0 left-0 w-1", accentStyle.strip)} />
      <div className="flex items-start justify-between gap-2 pl-1">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {isMobile ? shortTitle : title}
          </p>
          <p className={cn("pt-0.5 font-semibold leading-tight tracking-tight", isMobile ? "text-lg" : "text-xl")}>
            {value}
          </p>
        </div>
        <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", accentStyle.icon)}>
          <Icon className="size-3.5" />
        </span>
      </div>
    </article>
  );
}
