"use client";

import { CalendarClock, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { getProperties } from "@/api/properties.api";
import {
  getViewingRequests,
  updateViewingRequestStatus,
} from "@/api/viewings.api";
import {
  TenantEmpty,
  TenantPageHeader,
  tenantSectionClass,
  tenantStatusVariant,
} from "@/components/tenant/tenant-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ViewingRequest } from "@/interfaces";

export default function TenantViewingsPage() {
  const [viewings, setViewings] = useState<ViewingRequest[]>([]);
  const [propertyTitles, setPropertyTitles] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getViewingRequests(), getProperties({ limit: 100 })])
      .then(([viewingsRes, propsRes]) => {
        if (viewingsRes.success) setViewings(viewingsRes.data?.items ?? []);
        else
          toast.error(
            viewingsRes.message || "Unable to load viewing requests.",
          );

        if (propsRes.success && propsRes.data?.items) {
          setPropertyTitles(
            Object.fromEntries(
              propsRes.data.items.map((prop) => [prop.id, prop.title]),
            ),
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const upcoming = useMemo(
    () =>
      [...viewings].sort((left, right) =>
        right.scheduledAt.localeCompare(left.scheduledAt),
      ),
    [viewings],
  );

  async function cancel(viewing: ViewingRequest) {
    const response = await updateViewingRequestStatus(viewing.id, "CANCELLED");
    if (!response.success)
      toast.error(response.message || "Unable to cancel viewing.");
    else {
      setViewings((current) =>
        current.map((item) =>
          item.id === viewing.id ? { ...item, status: "CANCELLED" } : item,
        ),
      );
      toast.success("Viewing cancelled.");
    }
  }

  return (
    <section className={tenantSectionClass}>
      <TenantPageHeader
        title="Viewing requests"
        description="Review scheduled property visits and cancel pending requests."
      />
      {loading ? (
        <div className="h-48 animate-pulse rounded-lg bg-muted" />
      ) : upcoming.length === 0 ? (
        <TenantEmpty message="You have no viewing requests." />
      ) : (
        <div className="space-y-3">
          {upcoming.map((viewing) => (
            <Card key={viewing.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                <div className="flex gap-3">
                  <CalendarClock className="mt-1 h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="font-medium">
                      {propertyTitles[viewing.propertyId] ||
                        "Property Viewing Request"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(viewing.scheduledAt).toLocaleString()}
                    </p>
                    {viewing.notes && (
                      <p className="mt-1 text-sm">{viewing.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={tenantStatusVariant(viewing.status)}>
                    {viewing.status}
                  </Badge>
                  {["PENDING", "CONFIRMED"].includes(viewing.status) && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => void cancel(viewing)}
                    >
                      <X /> Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
