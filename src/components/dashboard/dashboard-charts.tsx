"use client";

import * as React from "react";
import type { Payment } from "@/interfaces";

interface RevenueChartProps {
  totalRevenue: number;
  completedTransactions: number;
  payments?: Payment[];
}

export function AdminRevenueBarChart({
  totalRevenue,
  completedTransactions,
  payments = [],
}: RevenueChartProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const buckets = React.useMemo(() => {
    const completed = payments.filter((p) => p.status === "COMPLETED");
    const byType = [
      { label: "Rent", key: "RENT" },
      { label: "Deposit", key: "DEPOSIT" },
      { label: "Utility", key: "UTILITY" },
      { label: "Booking", key: "BOOKING" },
    ].map(({ label, key }) => {
      const matching = completed.filter((p) => p.paymentType === key);
      return {
        label,
        revenue: matching.reduce((sum, p) => sum + p.amount, 0),
        transactions: matching.length,
      };
    });

    const hasTypeData = byType.some((b) => b.revenue > 0 || b.transactions > 0);
    if (hasTypeData) {
      return byType;
    }

    if (totalRevenue > 0 || completedTransactions > 0) {
      return [
        {
          label: "Settled",
          revenue: totalRevenue,
          transactions: completedTransactions,
        },
      ];
    }

    return [];
  }, [payments, totalRevenue, completedTransactions]);

  const maxVal = Math.max(...buckets.map((d) => d.revenue), 1);

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-xs">
        <div>
          <span className="text-[10px] text-muted-foreground block uppercase font-medium">
            Settled Platform Revenue
          </span>
          <span className="font-heading font-extrabold text-lg text-emerald-600 dark:text-emerald-400">
            ৳{totalRevenue.toLocaleString()}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-muted-foreground block uppercase font-medium">
            Completed Transactions
          </span>
          <span className="font-semibold text-foreground">
            {completedTransactions} Payouts
          </span>
        </div>
      </div>

      {buckets.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
          No completed payment transactions recorded yet.
        </div>
      ) : (
        <div className="relative pt-8 pb-2">
          {hoveredIdx !== null && buckets[hoveredIdx] && (
            <div className="absolute top-0 right-2 rounded-xl border border-border bg-card px-2.5 py-1.5 shadow-xl text-xs z-10 pointer-events-none">
              <p className="font-heading font-bold text-foreground">
                {buckets[hoveredIdx].label}: ৳
                {buckets[hoveredIdx].revenue.toLocaleString()}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {buckets[hoveredIdx].transactions} completed transaction(s)
              </p>
            </div>
          )}

          <div
            role="img"
            aria-label="Settled revenue by payment type"
            className="flex h-36 items-end justify-around gap-3 border-b border-border/80 px-4 pt-4"
          >
            {buckets.map((item, i) => {
              const heightPct =
                item.revenue > 0
                  ? Math.max(10, Math.round((item.revenue / maxVal) * 100))
                  : 4;
              const isHovered = hoveredIdx === i;

              return (
                <button
                  key={item.label}
                  type="button"
                  aria-label={`${item.label}: ৳${item.revenue.toLocaleString()} across ${item.transactions} transactions`}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(i)}
                  onBlur={() => setHoveredIdx(null)}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 focus:outline-none"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-12 rounded-t-lg transition-all duration-200 ${
                      item.revenue === 0
                        ? "bg-muted"
                        : isHovered
                          ? "bg-indigo-600 dark:bg-indigo-400"
                          : "bg-indigo-500/80 dark:bg-indigo-500/70 group-hover:bg-indigo-600"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-around gap-3 px-4">
            {buckets.map((item) => (
              <span
                key={item.label}
                className="flex-1 text-center text-[11px] font-medium text-muted-foreground"
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface DonutChartProps {
  tenants: number;
  owners: number;
  admins: number;
}

export function AdminUserRoleDonutChart({
  tenants,
  owners,
  admins,
}: DonutChartProps) {
  const total = tenants + owners + admins;

  if (total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
        No user role demographics available yet.
      </div>
    );
  }

  const pTenant = Math.round((tenants / total) * 100);
  const pOwner = Math.round((owners / total) * 100);
  const pAdmin = Math.max(0, 100 - pTenant - pOwner);

  const circumference = 251.32;
  const strokeTenant = (tenants / total) * circumference;
  const strokeOwner = (owners / total) * circumference;
  const strokeAdmin = (admins / total) * circumference;

  const offsetTenant = 0;
  const offsetOwner = -strokeTenant;
  const offsetAdmin = -(strokeTenant + strokeOwner);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width="130"
          height="130"
          viewBox="0 0 100 100"
          className="-rotate-90"
          role="img"
          aria-label="User role distribution chart"
        >
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="12"
            className="text-muted/40"
          />

          {tenants > 0 && (
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
              stroke="rgb(99 102 241)"
              strokeWidth="12"
              strokeDasharray={`${strokeTenant} ${circumference - strokeTenant}`}
              strokeDashoffset={offsetTenant}
              className="transition-all duration-500"
            />
          )}

          {owners > 0 && (
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
              stroke="rgb(168 85 247)"
              strokeWidth="12"
              strokeDasharray={`${strokeOwner} ${circumference - strokeOwner}`}
              strokeDashoffset={offsetOwner}
              className="transition-all duration-500"
            />
          )}

          {admins > 0 && (
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
              stroke="rgb(244 63 94)"
              strokeWidth="12"
              strokeDasharray={`${strokeAdmin} ${circumference - strokeAdmin}`}
              strokeDashoffset={offsetAdmin}
              className="transition-all duration-500"
            />
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="font-heading font-black text-lg text-foreground leading-tight">
            {total}
          </span>
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">
            Users
          </span>
        </div>
      </div>

      <div className="space-y-2.5 w-full text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 shrink-0" />
            <span className="text-muted-foreground">Tenants</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-foreground">{tenants}</span>
            <span className="text-[10px] text-muted-foreground font-medium">
              ({pTenant}%)
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-500 shrink-0" />
            <span className="text-muted-foreground">Landlords</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-foreground">{owners}</span>
            <span className="text-[10px] text-muted-foreground font-medium">
              ({pOwner}%)
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shrink-0" />
            <span className="text-muted-foreground">Moderators</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-foreground">{admins}</span>
            <span className="text-[10px] text-muted-foreground font-medium">
              ({pAdmin}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
