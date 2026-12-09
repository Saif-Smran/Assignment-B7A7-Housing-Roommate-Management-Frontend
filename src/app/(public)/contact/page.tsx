"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Copy, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Subject is required"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

type ContactValues = z.infer<typeof contactSchema>;

const SUPPORT_EMAIL = "support@urbanmatch.app";

export default function ContactPage() {
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = (values: ContactValues) => {
    const body = `From: ${values.name} (${values.email})\n\n${values.message}`;
    const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      `[UrbanMatch Support] ${values.subject}`,
    )}&body=${encodeURIComponent(body)}`;

    setPreparedMailto(mailtoUrl);
    window.location.href = mailtoUrl;
    toast.info(
      "Opening your email client to send this message directly to UrbanMatch support.",
    );
    reset();
  };

  const copySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      toast.success("Support email copied to clipboard.");
    } catch {
      toast.info(`Email us at ${SUPPORT_EMAIL}`);
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
          Support
        </p>
        <h1 className="font-heading text-4xl font-bold tracking-tight">
          Contact UrbanMatch
        </h1>
        <p className="text-muted-foreground">
          Have a question about a listing, application, payment, or roommate
          matching? Draft your message below to open a direct email to our
          support desk.
        </p>
        <div className="space-y-3 pt-4 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>{SUPPORT_EMAIL}</span>
            <button
              type="button"
              onClick={() => void copySupportEmail()}
              aria-label="Copy support email address"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-indigo-600 shrink-0" /> +880 1700
            000000
          </p>
          <p className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-indigo-600 shrink-0" /> Dhanmondi,
            Dhaka 1205, Bangladesh
          </p>
        </div>
      </section>
      <Card>
        <CardHeader>
          <CardTitle>Send an email inquiry</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {preparedMailto && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Your message is ready to send via your email app.
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  If your mail client didn&apos;t open automatically,{" "}
                  <a
                    href={preparedMailto}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 underline"
                  >
                    click here to launch it
                  </a>{" "}
                  or email{" "}
                  <span className="font-mono font-medium">{SUPPORT_EMAIL}</span>
                  .
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Name"
                id="contact-name"
                error={errors.name?.message}
              >
                <Input id="contact-name" {...register("name")} />
              </Field>
              <Field
                label="Email"
                id="contact-email"
                error={errors.email?.message}
              >
                <Input id="contact-email" type="email" {...register("email")} />
              </Field>
            </div>
            <Field
              label="Subject"
              id="contact-subject"
              error={errors.subject?.message}
            >
              <Input id="contact-subject" {...register("subject")} />
            </Field>
            <Field
              label="Message"
              id="contact-message"
              error={errors.message?.message}
            >
              <textarea
                id="contact-message"
                rows={6}
                {...register("message")}
                className="flex min-h-32 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </Field>
            <Button
              type="submit"
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Send className="mr-2 h-4 w-4" /> Compose Support Email
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
