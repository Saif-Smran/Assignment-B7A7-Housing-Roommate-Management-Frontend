"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { updateAdminUserRole } from "@/api/admin.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminUsersQuery } from "@/hooks/useQueries";
import type { Role } from "@/interfaces";

const roles: Role[] = ["TENANT", "OWNER", "ADMIN"];

function formatJoinedDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
      new Date(value),
    );
  } catch {
    return value;
  }
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [roleFilter, setRoleFilter] = useState<Role | "">("");
  const [page, setPage] = useState(1);
  const [savingId, setSavingId] = useState<string | null>(null);

  const { data, isLoading: loading } = useAdminUsersQuery({
    page,
    role: roleFilter || undefined,
  });

  const users = data?.data ?? [];
  const totalPages = data?.meta.totalPages ?? 1;

  const changeRoleFilter = (role: Role | "") => {
    setPage(1);
    setRoleFilter(role);
  };

  const changeRole = (userId: string, role: Role) => {
    setSavingId(userId);
    updateAdminUserRole(userId, role)
      .then((response) => {
        if (!response.success) {
          toast.error(response.message || "Unable to update role.");
          return;
        }
        void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        toast.success("User role updated.");
      })
      .catch(() => toast.error("Unable to update role."))
      .finally(() => setSavingId(null));
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 pb-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Admin workspace
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight">
            Users
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review accounts and manage access roles.
          </p>
        </div>
        <label
          htmlFor="admin-users-role-filter"
          className="flex items-center gap-2 text-sm font-medium"
        >
          Role
          <select
            id="admin-users-role-filter"
            aria-label="Filter users by role"
            value={roleFilter}
            onChange={(event) =>
              changeRoleFilter(event.target.value as Role | "")
            }
            className="h-9 rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="">All roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" /> Account directory
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-3 py-3">User</th>
                    <th className="px-3 py-3">Contact</th>
                    <th className="px-3 py-3">Role</th>
                    <th className="px-3 py-3">Change role</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 5 }, (_, index) => (
                    <tr
                      key={`user-skeleton-${index + 1}`}
                      className="border-b border-border/60 last:border-0"
                    >
                      <td className="space-y-2 px-3 py-4">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3 w-48" />
                      </td>
                      <td className="space-y-2 px-3 py-4">
                        <Skeleton className="h-4 w-44" />
                        <Skeleton className="h-3 w-20" />
                      </td>
                      <td className="px-3 py-4">
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </td>
                      <td className="px-3 py-4">
                        <Skeleton className="h-8 w-24 rounded-lg" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No users matched this filter.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-3 py-3">User</th>
                      <th className="px-3 py-3">Contact</th>
                      <th className="px-3 py-3">Role</th>
                      <th className="px-3 py-3">Change role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-border/60 last:border-0"
                      >
                        <td className="px-3 py-4">
                          <p className="font-semibold">{user.fullName}</p>
                          <p className="text-xs text-muted-foreground">
                            Joined {formatJoinedDate(user.createdAt)}
                          </p>
                        </td>
                        <td className="px-3 py-4">
                          <p>{user.email}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.phone || "No phone"}
                          </p>
                        </td>
                        <td className="px-3 py-4">
                          <Badge
                            variant={
                              user.role === "ADMIN"
                                ? "destructive"
                                : user.role === "OWNER"
                                  ? "default"
                                  : "secondary"
                            }
                          >
                            {user.role}
                          </Badge>
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Change role for ${user.fullName}`}
                              value={user.role}
                              disabled={savingId === user.id}
                              onChange={(event) =>
                                changeRole(user.id, event.target.value as Role)
                              }
                              className="h-8 rounded-lg border border-border bg-background px-2 text-xs"
                            >
                              {roles.map((role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ))}
                            </select>
                            {savingId === user.id && (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg text-xs"
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg text-xs"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
