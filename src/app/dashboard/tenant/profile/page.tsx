"use client";

import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form";
import {
  TenantPageHeader,
  tenantSectionClass,
} from "@/components/tenant/tenant-ui";

export default function TenantProfilePage() {
  return (
    <section className={tenantSectionClass}>
      <TenantPageHeader
        title="Profile"
        description="Keep your tenant contact details current."
      />
      <ProfileSettingsForm title="Account details" />
    </section>
  );
}
