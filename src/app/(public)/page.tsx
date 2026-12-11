import type { Metadata } from "next";
import { getProperties } from "@/api/properties.api";
import { CategoryStrip } from "@/components/home/category-strip";
import { HomeCta } from "@/components/home/home-cta";
import { HomeFaqSection } from "@/components/home/home-faq-section";
import {
  HomeFeaturedEmpty,
  HomeFeaturedHeader,
} from "@/components/home/home-featured-header";
import { HomeHero } from "@/components/home/home-hero";
import { HomeStatsSection } from "@/components/home/home-stats-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { NeighborhoodMarquee } from "@/components/home/neighborhood-marquee";
import { PlatformFeaturesSection } from "@/components/home/platform-features-section";
import { RoommateMatchSection } from "@/components/home/roommate-match-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { TopLocationsSection } from "@/components/home/top-locations-section";
import { PropertyCard } from "@/components/room/property-card";
import type { PropertyDetails } from "@/interfaces";

export const metadata: Metadata = {
  title: {
    absolute: "UrbanMatch | Verified Housing & Roommate Matching Platform",
  },
  description:
    "Find your ideal room, verified apartment, and compatible roommates. Enjoy seamless Stripe Checkout, viewing requests, and direct maintenance management.",
};

export default async function HomePage() {
  const res = await getProperties({ limit: 6 });
  const featuredProperties: PropertyDetails[] =
    res.success && res.data?.items ? res.data.items : [];
  const totalListed = res.data?.pagination?.total;

  return (
    <div className="flex flex-col w-full">
      <HomeHero featuredProperties={featuredProperties} />
      <CategoryStrip />
      <NeighborhoodMarquee />
      <TopLocationsSection />

      {/* Featured Properties Section */}
      <section className="py-16 md:py-24 bg-muted/20 border-y border-border/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HomeFeaturedHeader />

          {featuredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <HomeFeaturedEmpty />
          )}
        </div>
      </section>

      <PlatformFeaturesSection />
      <RoommateMatchSection />
      <HomeStatsSection totalListed={totalListed} />
      <HowItWorksSection />
      <TestimonialsSection />
      <HomeFaqSection />
      <HomeCta />
    </div>
  );
}
