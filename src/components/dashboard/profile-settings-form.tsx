"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, UserCircle } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { getOwnProfile, updateOwnProfile } from "@/api/user.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { User } from "@/interfaces";
import { useAuth } from "@/providers/auth.provider";
import { type ProfileSchemaType, profileSchema } from "@/validation";

export function ProfileSettingsForm({
  title = "Account details",
  showRoleSummary = false,
}: {
  title?: string;
  showRoleSummary?: boolean;
}) {
  const { refreshUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileSchemaType>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: "", phone: "" },
  });

  useEffect(() => {
    let active = true;
    void getOwnProfile()
      .then((response) => {
        if (!active) return;
        if (response.success && response.data) {
          setUser(response.data);
          reset({
            fullName: response.data.fullName,
            phone: response.data.phone || "",
          });
        } else {
          toast.error(response.message || "Unable to load profile.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (data: ProfileSchemaType) => {
    setSaving(true);
    try {
      const response = await updateOwnProfile({
        fullName: data.fullName,
        phone: data.phone || "",
      });
      if (response.success && response.data) {
        setUser(response.data);
        await refreshUser();
        toast.success("Profile updated successfully.");
      } else {
        toast.error(response.message || "Unable to update profile.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to update profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading || !user ? (
          <div className="h-36 animate-pulse rounded-lg bg-muted" />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1 text-sm">
              <label htmlFor={nameId} className="font-medium">
                Full name
              </label>
              <Input id={nameId} {...register("fullName")} required />
              {errors.fullName && (
                <p className="text-xs text-destructive">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-1 text-sm">
              <label htmlFor={emailId} className="font-medium">
                Email
              </label>
              <Input id={emailId} value={user.email} disabled />
            </div>

            <div className="space-y-1 text-sm">
              <label htmlFor={phoneId} className="font-medium">
                Phone
              </label>
              <Input
                id={phoneId}
                {...register("phone")}
                placeholder="+880 1700 000000"
              />
              {errors.phone && (
                <p className="text-xs text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {showRoleSummary && (
              <div className="grid gap-4 rounded-xl border border-border/60 bg-muted/30 p-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Account Role</p>
                  <p className="mt-0.5 font-semibold">{user.role}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Verified Email
                  </p>
                  <p className="mt-0.5 truncate font-semibold">{user.email}</p>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" /> Save changes
                </>
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
