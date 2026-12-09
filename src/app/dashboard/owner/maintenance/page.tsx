"use client";

import { Hammer, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  getMaintenanceRequests,
  updateMaintenanceRequestStatus,
} from "@/api/viewings.api";
import {
  OwnerEmpty,
  OwnerPageHeader,
  OwnerStatus,
  ownerSectionClass,
} from "@/components/owner/owner-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { MaintenanceRequest, MaintenanceStatus } from "@/interfaces";

const statuses: MaintenanceStatus[] = [
  "SUBMITTED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

type MaintenanceEditMap = Record<
  string,
  { assignedTo: string; status: MaintenanceStatus }
>;

export default function OwnerMaintenancePage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [edits, setEdits] = useState<MaintenanceEditMap>({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    getMaintenanceRequests()
      .then((response) => {
        if (response.success) {
          const items = response.data?.items ?? [];
          setRequests(items);
          setEdits(
            Object.fromEntries(
              items.map((item) => [
                item.id,
                {
                  assignedTo: item.assignedTo ?? "",
                  status: item.status,
                },
              ]),
            ),
          );
        } else {
          toast.error(
            response.message || "Unable to load maintenance requests.",
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function update(request: MaintenanceRequest) {
    const draft = edits[request.id] ?? {
      assignedTo: request.assignedTo ?? "",
      status: request.status,
    };
    setUpdatingId(request.id);
    const response = await updateMaintenanceRequestStatus(request.id, {
      status: draft.status,
      assignedTo: draft.assignedTo.trim() || undefined,
    });
    setUpdatingId(null);

    if (!response.success) {
      toast.error(response.message || "Unable to update request.");
      return;
    }

    setRequests((current) =>
      current.map((item) =>
        item.id === request.id
          ? {
              ...item,
              status: draft.status,
              assignedTo: draft.assignedTo.trim() || null,
            }
          : item,
      ),
    );
    toast.success("Maintenance request updated.");
  }

  return (
    <section className={ownerSectionClass}>
      <OwnerPageHeader
        title="Maintenance"
        description="Track repair requests and update their progress."
      />
      {loading ? (
        <div className="h-48 animate-pulse rounded-lg bg-muted" />
      ) : requests.length === 0 ? (
        <OwnerEmpty message="No maintenance requests have been raised for your rooms." />
      ) : (
        <div className="space-y-4">
          {requests.map((request) => {
            const draft = edits[request.id] ?? {
              assignedTo: request.assignedTo ?? "",
              status: request.status,
            };
            return (
              <Card key={request.id}>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div className="flex gap-3">
                      <Hammer className="mt-1 h-5 w-5 text-indigo-600" />
                      <div>
                        <p className="font-medium">{request.title}</p>
                        <p className="text-sm text-muted-foreground">
                          Unit #{request.roomId.slice(0, 8)} · Tenant #
                          {request.tenantId.slice(0, 8)} · Priority:{" "}
                          {request.priority}
                        </p>
                        <p className="mt-1 text-sm">{request.description}</p>
                      </div>
                    </div>
                    <OwnerStatus value={request.status} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
                    <Input
                      id={`assignee-${request.id}`}
                      aria-label={`Assigned technician for ${request.title}`}
                      value={draft.assignedTo}
                      onChange={(event) =>
                        setEdits((prev) => ({
                          ...prev,
                          [request.id]: {
                            ...draft,
                            assignedTo: event.target.value,
                          },
                        }))
                      }
                      placeholder="Assigned technician"
                    />
                    <select
                      id={`status-${request.id}`}
                      aria-label={`Status for ${request.title}`}
                      value={draft.status}
                      onChange={(event) =>
                        setEdits((prev) => ({
                          ...prev,
                          [request.id]: {
                            ...draft,
                            status: event.target.value as MaintenanceStatus,
                          },
                        }))
                      }
                      className="h-9 rounded-md border bg-background px-3 text-sm"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="outline"
                      disabled={updatingId === request.id}
                      onClick={() => void update(request)}
                    >
                      <Save />
                      {updatingId === request.id ? "Updating..." : "Update"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
