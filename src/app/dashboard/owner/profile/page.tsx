"use client";

import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form";
import {
  OwnerPageHeader,
  ownerSectionClass,
} from "@/components/owner/owner-ui";

export default function OwnerProfilePage() {
  return (
    <section className={ownerSectionClass}>
      <OwnerPageHeader
        title="Profile"
        description="Keep your owner contact details current."
      />
      <ProfileSettingsForm title="Account details" />
    </section>
  );
}
