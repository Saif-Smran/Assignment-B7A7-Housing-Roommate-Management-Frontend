"use client";

import { CalendarCheck, CalendarX } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getProperties } from "@/api/properties.api";
import {
  getViewingRequests,
  updateViewingRequestStatus,
} from "@/api/viewings.api";
import {
  OwnerEmpty,
  OwnerPageHeader,
  OwnerStatus,
  ownerSectionClass,
} from "@/components/owner/owner-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ViewingRequest } from "@/interfaces";

export default function OwnerViewingsPage() {
  const [viewings, setViewings] = useState<ViewingRequest[]>([]);
  const [propertyTitles, setPropertyTitles] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getViewingRequests(), getProperties({ limit: 100 })])
      .then(([viewingsRes, propsRes]) => {
        if (viewingsRes.success) setViewings(viewingsRes.data?.items ?? []);
        else toast.error(viewingsRes.message || "Unable to load viewings.");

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

  async function update(id: string, status: "CONFIRMED" | "CANCELLED") {
    const response = await updateViewingRequestStatus(id, status);
    if (!response.success)
      toast.error(response.message || "Unable to update viewing.");
    else {
      setViewings((current) =>
        current.map((item) => (item.id === id ? { ...item, status } : item)),
      );
      toast.success(`Viewing ${status.toLowerCase()}.`);
    }
  }

  return (
    <section className={ownerSectionClass}>
      <OwnerPageHeader
        title="Viewing requests"
        description="Confirm or cancel tenant viewing appointments."
      />
      {loading ? (
        <div className="h-48 animate-pulse rounded-lg bg-muted" />
      ) : viewings.length === 0 ? (
        <OwnerEmpty message="No viewing requests are waiting for your response." />
      ) : (
        <div className="space-y-3">
          {viewings.map((viewing) => (
            <Card key={viewing.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                <div>
                  <p className="font-medium">
                    {propertyTitles[viewing.propertyId] ||
                      "Property Viewing Request"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(viewing.scheduledAt).toLocaleString()} · Tenant #
                    {viewing.tenantId.slice(0, 8)}
                  </p>
                  {viewing.notes && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {viewing.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <OwnerStatus value={viewing.status} />
                  {viewing.status === "PENDING" && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void update(viewing.id, "CONFIRMED")}
                      >
                        <CalendarCheck /> Confirm
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => void update(viewing.id, "CANCELLED")}
                      >
                        <CalendarX /> Cancel
                      </Button>
                    </>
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
