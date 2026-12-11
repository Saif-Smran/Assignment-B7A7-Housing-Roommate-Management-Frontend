"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { Loader2 } from "lucide-react";

interface GoogleAuthButtonProps {
  label: string;
  isPending?: boolean;
  onAccessToken: (accessToken: string) => void;
  onError?: (message: string) => void;
}

export function GoogleAuthButton({
  label,
  isPending = false,
  onAccessToken,
  onError,
}: GoogleAuthButtonProps) {
  const triggerGoogleLogin = useGoogleLogin({
    flow: "implicit",
    onSuccess: (tokenResponse) => {
      if (tokenResponse.access_token) {
        onAccessToken(tokenResponse.access_token);
      } else {
        onError?.("Google sign in failed.");
      }
    },
    onError: () => {
      onError?.("Google sign in was cancelled.");
    },
    onNonOAuthError: () => {
      onError?.("Google sign in was cancelled.");
    },
  });

  return (
    <button
      type="button"
      onClick={() => triggerGoogleLogin()}
      disabled={isPending}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-2xl border border-border/80 bg-background/95 px-4 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-primary/45 hover:bg-muted/60 hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px] shrink-0"
        >
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.28v3.11A11.99 11.99 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27A7.19 7.19 0 0 1 4.9 12c0-.79.14-1.56.38-2.27V6.62H1.28a11.99 11.99 0 0 0 0 10.76l4-3.11Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.28 6.62l4 3.11c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}
