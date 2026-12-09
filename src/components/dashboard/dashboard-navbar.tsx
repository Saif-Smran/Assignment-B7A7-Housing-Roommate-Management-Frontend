"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Building2,
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserCircle,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "react-toastify";
import { demoLogin } from "@/api/auth.api";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { Role } from "@/interfaces";
import { getDashboardPath } from "@/lib/auth";
import { useAuth } from "@/providers/auth.provider";

const DEMO_EMAILS = new Set([
  "testertenant@example.com",
  "testerowner@example.com",
  "testeradmin@example.com",
]);

const DEMO_ROLES: { role: Role; label: string; icon: typeof UserCheck }[] = [
  { role: "TENANT", label: "Tenant", icon: UserCheck },
  { role: "OWNER", label: "Owner", icon: Building2 },
  { role: "ADMIN", label: "Admin", icon: ShieldCheck },
];

export function DashboardNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { user, role, logout, login, refreshUser } = useAuth();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);
  const [switcherDismissed, setSwitcherDismissed] = React.useState(false);
  const [switchingRole, setSwitchingRole] = React.useState<Role | null>(null);

  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
        setNotificationsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    toast.success("You have been signed out.");
    router.push("/");
  };

  const currentRole = (role || user?.role || "TENANT") as Role;
  const isDemoAccount = Boolean(
    user?.email &&
      (DEMO_EMAILS.has(user.email.trim().toLowerCase()) ||
        /^tester.*@example\.com$/i.test(user.email.trim())),
  );

  const handleSwitchDemoRole = async (targetRole: Role) => {
    if (targetRole === currentRole || switchingRole) return;
    setSwitchingRole(targetRole);
    try {
      const response = await demoLogin(targetRole);
      if (!response.success) {
        toast.error(response.message || "Unable to switch demo role.");
        return;
      }
      queryClient.clear();
      if (response.data?.user) {
        login(response.data.user);
      } else {
        await refreshUser();
      }
      toast.success(`Switched to ${targetRole.toLowerCase()} workspace.`);
      router.push(getDashboardPath(targetRole));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to switch demo role.",
      );
    } finally {
      setSwitchingRole(null);
    }
  };

  const quickActivityLinks: Record<Role, { label: string; href: string }[]> = {
    TENANT: [
      {
        label: "Review your room applications",
        href: "/dashboard/tenant/applications",
      },
      {
        label: "Check scheduled viewing tours",
        href: "/dashboard/tenant/viewings",
      },
      {
        label: "View Stripe payment receipts",
        href: "/dashboard/tenant/payments",
      },
    ],
    OWNER: [
      {
        label: "Review incoming applications",
        href: "/dashboard/owner/applications",
      },
      {
        label: "Manage property viewing requests",
        href: "/dashboard/owner/viewings",
      },
      {
        label: "Track maintenance tickets",
        href: "/dashboard/owner/maintenance",
      },
    ],
    ADMIN: [
      {
        label: "Moderate platform properties",
        href: "/dashboard/admin/properties",
      },
      {
        label: "Audit Stripe ledger & payouts",
        href: "/dashboard/admin/payments",
      },
      { label: "Manage user roles & access", href: "/dashboard/admin/users" },
    ],
  };

  return (
    <div className="sticky top-0 z-40 w-full">
      <header className="flex h-16 w-full items-center justify-between border-b border-border/60 bg-background/85 px-4 backdrop-blur-md sm:px-6">
        {/* Left Area: Sidebar Trigger & Breadcrumb */}
        <div className="flex items-center gap-3">
          <SidebarTrigger className="h-9 w-9 rounded-xl border border-border/60 bg-muted/30 text-foreground hover:bg-muted" />
          <div className="hidden sm:flex flex-col">
            <span className="font-heading text-xs font-bold text-foreground flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              UrbanMatch Dashboard
            </span>
            <span className="text-[10px] text-muted-foreground">
              {pathname.replace("/dashboard", "~").replace(/\//g, " / ") ||
                "overview"}
            </span>
          </div>
        </div>

        {/* Right Area: Actions & Profile Menu */}
        <div ref={menuRef} className="flex items-center gap-2.5">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden md:inline-flex text-xs rounded-xl gap-1 text-muted-foreground hover:text-foreground"
          >
            <Link href="/properties">
              <Search className="h-3.5 w-3.5" />
              Explore Rooms
            </Link>
          </Button>

          {/* Honest Role-Aware Activity Summary Popover */}
          <div className="relative">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setDropdownOpen(false);
              }}
              aria-label="View workspace activity summary"
              aria-expanded={notificationsOpen}
              className="h-9 w-9 rounded-xl border-border/60"
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
            </Button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-card p-3.5 shadow-2xl z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-border/60 pb-2 mb-2.5">
                  <span className="font-heading text-xs font-bold text-foreground">
                    Workspace Activity
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {currentRole}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mb-2.5">
                  No unread system alerts. Jump to your active workflows:
                </p>
                <div className="space-y-1.5">
                  {quickActivityLinks[currentRole].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setNotificationsOpen(false)}
                      className="block rounded-xl border border-border/50 bg-muted/30 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <ThemeToggle />

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setDropdownOpen((prev) => !prev);
                setNotificationsOpen(false);
              }}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 p-1 sm:px-3 sm:py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold text-xs shadow-sm">
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="max-w-[120px] truncate text-xs font-semibold text-foreground">
                  {user?.fullName || "User Account"}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase font-medium">
                  {currentRole}
                </span>
              </div>
              <ChevronDown className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground" />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-border bg-card p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95"
              >
                <div className="px-3 py-2 border-b border-border/60 mb-1">
                  <p className="font-heading font-semibold text-xs text-foreground truncate">
                    {user?.fullName || "User"}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {user?.email || "user@urbanmatch.app"}
                  </p>
                  <div className="mt-1">
                    <Badge
                      variant="outline"
                      className="text-[9px] uppercase px-1.5 py-0"
                    >
                      {currentRole}
                    </Badge>
                  </div>
                </div>

                <Link
                  role="menuitem"
                  href={
                    currentRole === "OWNER"
                      ? "/dashboard/owner/profile"
                      : currentRole === "TENANT"
                        ? "/dashboard/tenant/profile"
                        : "/dashboard/profile"
                  }
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <UserCircle className="h-4 w-4 text-indigo-600" />
                  My Profile
                </Link>

                <Link
                  role="menuitem"
                  href={getDashboardPath(currentRole)}
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-indigo-600" />
                  Dashboard Overview
                </Link>

                <Link
                  role="menuitem"
                  href="/"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  UrbanMatch Home
                </Link>

                <div className="my-1 border-t border-border/60" />

                <button
                  role="menuitem"
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Dismissible Demo Role Switcher (strictly shown for tester*@example.com demo accounts) */}
      {isDemoAccount && !switcherDismissed && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-500/20 bg-indigo-500/5 px-4 py-2 text-xs sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Demo Role Switcher:
            </span>
            <div className="flex items-center gap-1.5">
              {DEMO_ROLES.map(({ role: targetRole, label, icon: Icon }) => {
                const isActive = currentRole === targetRole;
                const isSwitching = switchingRole === targetRole;
                return (
                  <button
                    key={targetRole}
                    type="button"
                    disabled={Boolean(switchingRole) || isActive}
                    onClick={() => void handleSwitchDemoRole(targetRole)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "border border-indigo-500/25 bg-background text-foreground hover:bg-indigo-500/10 disabled:opacity-60"
                    }`}
                  >
                    {isSwitching ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Icon className="h-3 w-3" />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSwitcherDismissed(true)}
            aria-label="Dismiss demo role switcher"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
