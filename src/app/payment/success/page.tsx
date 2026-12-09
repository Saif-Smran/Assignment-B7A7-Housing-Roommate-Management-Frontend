"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { verifyPaymentSession } from "@/api/payments.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Payment } from "@/interfaces";

type VerifyState =
  | { kind: "loading" }
  | { kind: "verified"; payment: Payment }
  | { kind: "pending"; payment?: Payment; reason: string }
  | { kind: "error"; reason: string };

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState<VerifyState>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!sessionId) {
        if (active) {
          setState({
            kind: "pending",
            reason:
              "No checkout session reference was provided in the URL. Check your payment history to confirm transaction status.",
          });
        }
        return;
      }

      try {
        const res = await verifyPaymentSession(sessionId);
        if (!active) return;

        if (!res.success || !res.data) {
          setState({
            kind: "error",
            reason:
              res.message ||
              "We could not verify this payment session with the server yet.",
          });
          return;
        }

        if (res.data.status === "COMPLETED") {
          setState({ kind: "verified", payment: res.data });
        } else if (res.data.status === "FAILED") {
          setState({
            kind: "error",
            reason: "This payment session was marked as failed or declined.",
          });
        } else {
          setState({
            kind: "pending",
            payment: res.data,
            reason:
              "Your payment is currently awaiting confirmation from Stripe. Please refresh in a few moments.",
          });
        }
      } catch (err) {
        if (!active) return;
        setState({
          kind: "error",
          reason:
            err instanceof Error
              ? err.message
              : "Unable to reach the payment verification service.",
        });
      }
    }

    void verify();
    return () => {
      active = false;
    };
  }, [sessionId]);

  if (state.kind === "loading") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="text-sm text-muted-foreground">
          Verifying your Stripe payment session...
        </p>
      </div>
    );
  }

  const payment =
    state.kind === "verified" || state.kind === "pending"
      ? state.payment
      : undefined;

  return (
    <div className="container mx-auto flex min-h-[75vh] flex-col items-center justify-center px-4 py-16">
      <Card
        className={`w-full max-w-lg bg-card/90 shadow-2xl backdrop-blur-xl ${
          state.kind === "verified"
            ? "border-emerald-500/30"
            : state.kind === "pending"
              ? "border-amber-500/30"
              : "border-destructive/30"
        }`}
      >
        <CardContent className="flex flex-col items-center p-8 text-center sm:p-10">
          {state.kind === "verified" ? (
            <>
              <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-600 shadow-inner">
                <CheckCircle2 className="h-10 w-10" />
                <div className="absolute -bottom-1 -right-1 rounded-full bg-emerald-600 p-1 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </div>
              </div>
              <Badge
                variant="outline"
                className="mb-3 border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
              >
                Payment Verified
              </Badge>
              <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Payment Confirmed!
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Your transaction has been verified with Stripe and your tenancy
                records have been updated.
              </p>
            </>
          ) : state.kind === "pending" ? (
            <>
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-500/10 text-amber-600 shadow-inner">
                <Clock className="h-10 w-10" />
              </div>
              <Badge
                variant="outline"
                className="mb-3 border-amber-500/30 bg-amber-500/10 text-amber-600"
              >
                Verification Pending
              </Badge>
              <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Payment Processing
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {state.reason}
              </p>
            </>
          ) : (
            <>
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-destructive/10 text-destructive shadow-inner">
                <AlertCircle className="h-10 w-10" />
              </div>
              <Badge
                variant="outline"
                className="mb-3 border-destructive/30 bg-destructive/10 text-destructive"
              >
                Verification Failed
              </Badge>
              <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Unable to Confirm Payment
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {state.reason}
              </p>
            </>
          )}

          <div className="my-6 w-full space-y-3 rounded-2xl border border-border/60 bg-muted/30 p-4 text-left text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Gateway</span>
              <span className="font-semibold">Stripe Checkout</span>
            </div>
            {(payment?.transactionId || sessionId) && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Transaction Ref</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {(payment?.transactionId || sessionId || "").slice(0, 20)}
                  {(payment?.transactionId || sessionId || "").length > 20
                    ? "..."
                    : ""}
                </span>
              </div>
            )}
            {payment && (
              <>
                <div className="flex items-center justify-between border-t border-border/50 pt-2">
                  <span className="text-muted-foreground">Payment Type</span>
                  <span className="font-semibold">{payment.paymentType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {payment.currency || "BDT"}{" "}
                    {payment.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    variant={
                      payment.status === "COMPLETED" ? "default" : "outline"
                    }
                    className={
                      payment.status === "COMPLETED"
                        ? "bg-emerald-600 text-[10px] text-white"
                        : "text-[10px]"
                    }
                  >
                    {payment.status}
                  </Badge>
                </div>
              </>
            )}
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Button
              asChild
              className="flex-1 gap-2 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Link href="/dashboard/tenant/payments">
                <Receipt className="h-4 w-4" /> View Payment History
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1 gap-2 rounded-2xl"
            >
              <Link href="/dashboard/tenant">
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
