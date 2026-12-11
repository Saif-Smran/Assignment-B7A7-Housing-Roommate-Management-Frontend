import "performative-ui/styles.css";
import type { Metadata } from "next";
import {
  DM_Sans,
  Geist_Mono,
  Instrument_Serif,
  Outfit,
} from "next/font/google";
import "./globals.css";
import { AiAssistantWidget } from "@/components/shared/ai-assistant-widget";
import { cn } from "@/lib/utils";
import Providers from "@/providers";

const outfitHeading = Outfit({
  subsets: ["latin"],
  variable: "--font-heading",
});

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: {
    default: "UrbanMatch | Housing & Roommates",
    template: "%s | UrbanMatch",
  },
  description:
    "Find verified rooms, manage properties, request viewings, and handle housing payments with UrbanMatch.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    siteName: "UrbanMatch",
    title: "UrbanMatch | Housing & Roommates",
    description:
      "A verified housing and roommate management platform for tenants and property owners.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        dmSans.variable,
        outfitHeading.variable,
        instrumentSerif.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
        <AiAssistantWidget />
      </body>
    </html>
  );
}
