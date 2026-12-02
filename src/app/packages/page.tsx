import type { Metadata } from "next";
import { SITE_INFO } from "@/data/site-data";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { PackagesShowcase } from "@/components/PackagesShowcase";

export const metadata: Metadata = {
  title: "Growth Packages & Pricing | Retainers & Web Engineering",
  description:
    "Explore transparent monthly digital growth retainers and fixed-timeline website development tiers by Ad-Vridhi—built and executed directly by Founder Amritpal Singh.",
  alternates: { canonical: "/packages" },
};

export default function PackagesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: SITE_INFO.siteUrl },
          { name: "Packages", item: `${SITE_INFO.siteUrl}/packages` },
        ]}
      />

      <section className="bg-gradient-to-b from-brand-lavender/45 via-white to-[#FAF8FF] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-4xl">
            <span className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-deep shadow-xs">
              TRANSPARENT GROWTH PACKAGES
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-brand-ink sm:text-5xl">
              Productized Growth Systems. Built &amp; Executed Directly By The Founder.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-lg">
              No bloated agency retainers or junior handoffs. Choose a monthly growth retainer or a fixed-timeline web engineering build tailored to your stage.
            </p>
          </div>

          <div className="mt-10">
            <PackagesShowcase />
          </div>
        </div>
      </section>
    </>
  );
}
