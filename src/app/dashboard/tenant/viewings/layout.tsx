import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Viewings · Tenant Dashboard",
};
export default function TenantViewingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
