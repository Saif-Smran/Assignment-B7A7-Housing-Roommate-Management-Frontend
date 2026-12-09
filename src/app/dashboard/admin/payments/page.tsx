"use client";

import { CreditCard, Search } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminPaymentsQuery } from "@/hooks/useQueries";

export default function AdminPaymentsPage() {
  const {
    data,
    isLoading: loading,
    error,
  } = useAdminPaymentsQuery({
    limit: 100,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [searchTerm, setSearchTerm] = React.useState("");
  const [page, setPage] = React.useState(1);
  const pageSize = 8;

  const payments = data?.items ?? [];

  const filtered = React.useMemo(() => {
    return payments.filter((item) => {
      const matchStatus =
        statusFilter === "ALL" || item.status === statusFilter;
      const matchSearch =
        !searchTerm.trim() ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.paymentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.transactionId?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [payments, statusFilter, searchTerm]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalVolume = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CreditCard className="h-3.5 w-3.5" />
            Stripe Ledger &amp; Settlements
          </div>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground">
            Platform Transactions &amp; Payouts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Audit Stripe checkout charges, rental escrow deposits, and owner
            disbursements.
          </p>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-4 text-right">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground block">
            Settled Volume
          </span>
          <span className="font-heading text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            ৳{totalVolume.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "COMPLETED", "PENDING", "FAILED"].map((st) => (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={statusFilter === st ? "default" : "outline"}
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className="text-xs rounded-xl"
            >
              {st}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <label htmlFor="admin-payments-search" className="sr-only">
            Search payments by ID, type, or transaction reference
          </label>
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="admin-payments-search"
            aria-label="Search payments by ID, type, or transaction reference"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Payment ID or Ref..."
            className="h-9 pl-9 text-xs rounded-xl"
          />
        </div>
      </div>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-600" />
              Payment Records ({filtered.length})
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              Showing {paginated.length} of {filtered.length} entries
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {error ? (
            <div className="py-12 text-center text-sm text-destructive">
              Unable to load transaction records right now.
            </div>
          ) : loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground space-y-2">
              <CreditCard className="h-8 w-8 text-muted-foreground mx-auto" />
              <p>No transaction records found matching your filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-border/80 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-3">Payment ID</th>
                    <th className="px-3 py-3">Charge Type</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Gateway Reference</th>
                    <th className="px-3 py-3">Timestamp</th>
                    <th className="px-3 py-3 text-right">Settlement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {paginated.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-3 py-3 font-mono font-medium text-foreground">
                        {item.id.slice(0, 14)}
                        {item.id.length > 14 ? "..." : ""}
                      </td>
                      <td className="px-3 py-3">
                        <Badge
                          variant="outline"
                          className="text-[10px] uppercase font-semibold"
                        >
                          {item.paymentType.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 font-heading font-bold text-sm text-foreground">
                        ৳{item.amount.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 font-mono text-[10px] text-muted-foreground">
                        {item.transactionId || "Pending reference"}
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {item.status === "COMPLETED" ? (
                          <Badge variant="success">Completed</Badge>
                        ) : item.status === "PENDING" ? (
                          <Badge variant="warning">Processing</Badge>
                        ) : (
                          <Badge variant="destructive">Failed</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg text-xs"
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg text-xs"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
