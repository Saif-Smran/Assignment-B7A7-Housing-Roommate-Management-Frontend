"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getDashboardPath } from "@/lib/auth";
import { useAuth } from "@/providers/auth.provider";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, role } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    router.replace(getDashboardPath(role));
  }, [isAuthenticated, isLoading, role, router]);

  return (
    <div className="p-8 text-sm text-muted-foreground">
      Opening your dashboard...
    </div>
  );
}
