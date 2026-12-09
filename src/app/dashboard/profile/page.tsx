"use client";

import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form";

export default function ProfilePage() {
  return (
    <section className="mx-auto max-w-3xl space-y-6 px-4 pb-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
          Account
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight">
          My profile
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Update the details associated with your UrbanMatch account.
        </p>
      </div>
      <ProfileSettingsForm title="Profile details" showRoleSummary />
    </section>
  );
}
