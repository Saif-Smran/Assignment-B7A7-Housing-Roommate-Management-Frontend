"use client";

import { CreditCard, Info, Settings, ShieldCheck } from "lucide-react";
import * as React from "react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STORAGE_KEY = "um_admin_workspace_prefs";

interface AdminPrefs {
  platformCommission: string;
  securityDepositMonths: string;
  requireOwnerVerification: boolean;
  emailNotifications: boolean;
  autoApproveListings: boolean;
}

const DEFAULT_PREFS: AdminPrefs = {
  platformCommission: "0",
  securityDepositMonths: "1",
  requireOwnerVerification: true,
  emailNotifications: true,
  autoApproveListings: false,
};

export default function AdminSettingsPage() {
  const [prefs, setPrefs] = React.useState<AdminPrefs>(DEFAULT_PREFS);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setPrefs({
          ...DEFAULT_PREFS,
          ...(JSON.parse(raw) as Partial<AdminPrefs>),
        });
      }
    } catch {
      // Fallback to defaults if storage unavailable
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      toast.success("Admin workspace preferences saved locally.");
    } catch {
      toast.error("Unable to save workspace preferences.");
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 pb-12 sm:px-6 lg:px-8">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          <Settings className="h-3.5 w-3.5" />
          Configuration Center
        </div>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground">
          Platform Status &amp; Moderation Preferences
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect live platform integration status and configure local moderator
          workspace defaults.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-3.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <span>
          Core payment gateway and authentication rules are enforced via server
          environment variables. Changes below are saved as local moderator
          workspace preferences in this browser.
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-600" />
              Financial &amp; Gateway Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-commission-rate"
                  className="text-xs font-semibold text-foreground"
                >
                  Tenant Booking Fee (%)
                </label>
                <Input
                  id="admin-commission-rate"
                  type="number"
                  min="0"
                  max="30"
                  value={prefs.platformCommission}
                  onChange={(e) =>
                    setPrefs((prev) => ({
                      ...prev,
                      platformCommission: e.target.value,
                    }))
                  }
                  className="rounded-xl text-xs"
                />
                <span className="text-[10px] text-muted-foreground">
                  Display guideline for direct landlord-to-tenant leases.
                </span>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-deposit-months"
                  className="text-xs font-semibold text-foreground"
                >
                  Recommended Security Deposit (Months)
                </label>
                <Input
                  id="admin-deposit-months"
                  type="number"
                  min="1"
                  max="6"
                  value={prefs.securityDepositMonths}
                  onChange={(e) =>
                    setPrefs((prev) => ({
                      ...prev,
                      securityDepositMonths: e.target.value,
                    }))
                  }
                  className="rounded-xl text-xs"
                />
                <span className="text-[10px] text-muted-foreground">
                  Standard deposit guidance shown to new property owners.
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/20 p-3.5 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-foreground block">
                  Stripe Checkout &amp; BFF Session Proxy
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Payments and HttpOnly session verification are routed through
                  authenticated BFF endpoints.
                </span>
              </div>
              <Badge variant="success" className="text-xs">
                Operational
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              Moderation Checklist Defaults
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4 py-2 border-b border-border/60">
              <label
                htmlFor="pref-owner-verification"
                className="space-y-0.5 cursor-pointer"
              >
                <p className="text-xs font-semibold text-foreground">
                  Mandatory Owner Identity Verification
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Flag listings without verified owner phone contact during
                  moderation.
                </p>
              </label>
              <input
                id="pref-owner-verification"
                type="checkbox"
                checked={prefs.requireOwnerVerification}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    requireOwnerVerification: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-2 border-b border-border/60">
              <label
                htmlFor="pref-auto-approve"
                className="space-y-0.5 cursor-pointer"
              >
                <p className="text-xs font-semibold text-foreground">
                  Fast-Track Trusted Owner Listings
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Highlight listings from repeat verified hosts in moderation
                  queues.
                </p>
              </label>
              <input
                id="pref-auto-approve"
                type="checkbox"
                checked={prefs.autoApproveListings}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    autoApproveListings: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-2">
              <label
                htmlFor="pref-email-alerts"
                className="space-y-0.5 cursor-pointer"
              >
                <p className="text-xs font-semibold text-foreground">
                  Maintenance Escalation Alerts
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Surface high-priority repair tickets at the top of review
                  views.
                </p>
              </label>
              <input
                id="pref-email-alerts"
                type="checkbox"
                checked={prefs.emailNotifications}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    emailNotifications: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button
            type="submit"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
          >
            Save Preferences Locally
          </Button>
        </div>
      </form>
    </section>
  );
}
