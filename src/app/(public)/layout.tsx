import type { ReactNode } from "react";
import { AnnouncementBanner } from "@/components/shared/announcement-banner";
import { Footer } from "@/components/shared/footer";
import { Navbar } from "@/components/shared/navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased selection:bg-teal-600/20 selection:text-teal-700">
      <AnnouncementBanner />
      <Navbar />
      <main className="flex-1 w-full">{children}</main>
      <Footer />
    </div>
  );
}
