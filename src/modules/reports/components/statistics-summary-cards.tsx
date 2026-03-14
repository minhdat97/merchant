import type { LucideIcon } from "lucide-react";
import { ArrowLeftRight, Wallet } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";
import { formatMoney } from "@/modules/reports/statistics.constants";
import type { StatisticSummary } from "@/modules/reports/state/statistic.types";

type SummaryGroupKey = "revenue" | "transactionCount";
type SummaryMetricFormat = "money" | "count";
type SummaryMetricVariant = "emerald" | "violet";

interface SummaryGroupConfig {
  key: SummaryGroupKey;
  titleKey: string;
  icon: LucideIcon;
  format: SummaryMetricFormat;
  accentVariant: SummaryMetricVariant;
}

interface SummaryGroupItem extends SummaryGroupConfig {
  totalValue: number;
  todayValue: number;
}

const SUMMARY_GROUPS: SummaryGroupConfig[] = [
  {
    key: "revenue",
    titleKey: "statistics.group.revenue",
    icon: Wallet,
    format: "money",
    accentVariant: "emerald",
  },
  {
    key: "transactionCount",
    titleKey: "statistics.group.transactionCount",
    icon: ArrowLeftRight,
    format: "count",
    accentVariant: "violet",
  },
];

const SUMMARY_ACCENT_STYLES: Record<SummaryMetricVariant, { strip: string; icon: string }> = {
  emerald: { strip: "bg-emerald-500/80", icon: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  violet: { strip: "bg-violet-500/80", icon: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
};

const getGroupValues = (groupKey: SummaryGroupKey, statistic: StatisticSummary | null) => {
  switch (groupKey) {
    case "revenue":
      return {
        totalValue: statistic?.totalStatistic?.totalAmount ?? 0,
        todayValue: statistic?.todayStatistic?.totalAmount ?? 0,
      };
    case "transactionCount":
      return {
        totalValue: statistic?.totalStatistic?.count ?? 0,
        todayValue: statistic?.todayStatistic?.count ?? 0,
      };
    default:
      return { totalValue: 0, todayValue: 0 };
  }
};

const formatCount = (value: number, language: string) => {
  const locale = language === "vi" ? "vi-VN" : "en-US";
  return new Intl.NumberFormat(locale).format(value);
};

export function StatisticsSummaryCards({ statistic }: StatisticsSummaryCardsProps) {
  const { t, i18n } = useTranslation();

  const groups = useMemo<SummaryGroupItem[]>(
    () =>
      SUMMARY_GROUPS.map((group) => ({
        ...group,
        ...getGroupValues(group.key, statistic),
      })),
    [statistic],
  );

  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
      {groups.map((group) => (
        <SummaryGroupCard
          key={group.key}
          title={t(group.titleKey)}
          totalLabel={t("statistics.summaryScope.total")}
          todayLabel={t("statistics.summaryScope.today")}
          totalValue={
            group.format === "money" ? formatMoney(group.totalValue) : formatCount(group.totalValue, i18n.language)
          }
          todayValue={
            group.format === "money" ? formatMoney(group.todayValue) : formatCount(group.todayValue, i18n.language)
          }
          icon={group.icon}
          accentVariant={group.accentVariant}
        />
      ))}
    </div>
  );
}

interface StatisticsSummaryCardsProps {
  statistic: StatisticSummary | null;
}

function SummaryGroupCard({
  title,
  totalLabel,
  todayLabel,
  totalValue,
  todayValue,
  icon: Icon,
  accentVariant,
}: {
  title: string;
  totalLabel: string;
  todayLabel: string;
  totalValue: string;
  todayValue: string;
  icon: LucideIcon;
  accentVariant: SummaryMetricVariant;
}) {
  const accentStyle = SUMMARY_ACCENT_STYLES[accentVariant];

  return (
    <article className="relative overflow-hidden rounded-lg border bg-card p-3 shadow-xs">
      <div className={cn("absolute inset-y-0 left-0 w-1", accentStyle.strip)} />
      <div className="flex items-start justify-between gap-2 pl-1">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
          <div className="pt-1 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-muted-foreground">{totalLabel}</span>
              <span className="text-lg font-semibold leading-tight tracking-tight">{totalValue}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-muted-foreground">{todayLabel}</span>
              <span className="text-base font-medium leading-tight">{todayValue}</span>
            </div>
          </div>
        </div>
        <span className={cn("flex shrink-0 items-center justify-center rounded-md size-7", accentStyle.icon)}>
          <Icon className="size-3.5" />
        </span>
      </div>
    </article>
  );
}
