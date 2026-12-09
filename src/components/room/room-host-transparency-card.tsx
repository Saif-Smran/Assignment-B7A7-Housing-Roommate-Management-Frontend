import {
  BadgeCheck,
  CreditCard,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { PropertyDetails } from "@/interfaces";

export function RoomHostTransparencyCard({
  property,
}: {
  property: PropertyDetails;
}) {
  const availableCount =
    property.rooms?.filter((room) => room.isAvailable).length ?? 0;
  const totalCount = property.rooms?.length ?? 0;

  const highlights = [
    {
      icon: BadgeCheck,
      title: "Verified Property Owner",
      description: property.owner?.fullName
        ? `Managed directly by ${property.owner.fullName} with zero broker middlemen.`
        : "Listed directly on UrbanMatch with zero broker commission fees.",
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
    {
      icon: CreditCard,
      title: "Receipted Stripe Checkout",
      description:
        "All security deposits and monthly rent invoices are processed through Stripe Checkout with downloadable receipts.",
      color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    },
    {
      icon: FileCheck2,
      title: "Clear Unit Availability",
      description:
        totalCount > 0
          ? `${availableCount} of ${totalCount} room unit(s) currently open for lease applications and in-person viewings.`
          : "Contact the host via viewing request to confirm upcoming unit availability.",
      color: "text-purple-600 dark:text-purple-400 bg-purple-500/10",
    },
    {
      icon: Wrench,
      title: "In-App Maintenance Ticketing",
      description:
        "Approved tenants can submit repair tickets directly from their dashboard and track owner resolution progress.",
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
  ];

  return (
    <div className="space-y-5 rounded-2xl border border-border/70 bg-card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-4">
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-500" />
            Verified Property Highlights & Host Transparency
          </h2>
          <p className="text-xs text-muted-foreground">
            Standard protections and lease transparency included with this
            UrbanMatch listing
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 w-fit">
          <Sparkles className="h-3.5 w-3.5" />
          Zero Broker Fee
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/20 p-4"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
