"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Award,
  Code2,
  Layers,
} from "lucide-react";
import {
  MONTHLY_RETAINER_PACKAGES,
  SITE_INFO,
  WEBSITE_DEVELOPMENT_TIERS,
  WEBSITE_ENGINEERING_NOTE,
  WEBSITE_INCLUDED_FEATURES,
} from "@/data/site-data";
import { ServiceVisual3D } from "./ServiceVisual3D";

type PackageTab = "all" | "retainers" | "web";

export function PackagesShowcase({ embedded = false }: { embedded?: boolean }) {
  const [activeTab, setActiveTab] = useState<PackageTab>("all");

  const showRetainers = activeTab === "all" || activeTab === "retainers";
  const showWeb = activeTab === "all" || activeTab === "web";

  return (
    <div className="space-y-16">
      {/* Interactive Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-lavender pb-6">
        <div
          className="inline-flex flex-wrap gap-2 rounded-full border border-brand-lavender bg-white p-1.5 shadow-xs"
          role="tablist"
          aria-label="Filter growth packages"
        >
          {[
            { id: "all" as const, label: "All Growth Packages" },
            { id: "retainers" as const, label: "Monthly Growth Retainers (4)" },
            { id: "web" as const, label: "Website Development Tiers (4)" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition ${
                  active
                    ? "bg-gradient-to-r from-brand-purple to-brand-electric text-white shadow-xs"
                    : "text-brand-muted hover:text-brand-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <a
          href={SITE_INFO.founder.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800 transition hover:bg-emerald-100"
        >
          <MessageCircle className="h-4 w-4 text-emerald-600" />
          <span>WhatsApp {SITE_INFO.founder.phoneDisplay}</span>
        </a>
      </div>

      {/* PART A: Monthly Growth Retainer Packages */}
      {showRetainers ? (
        <section aria-labelledby="retainers-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-lavender px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-deep">
                <Layers className="h-3.5 w-3.5 text-brand-purple" />
                Part A • Monthly Growth Retainers
              </span>
              <h2
                id="retainers-heading"
                className="mt-3 font-display text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl"
              >
                Dedicated Monthly Execution Systems.
              </h2>
            </div>
            <p className="max-w-md text-sm text-brand-muted">
              Every retainer is led directly by founder Amritpal Singh—combining strategic planning, creative production, and weekly optimisation.
            </p>
          </div>

          <div className="mt-8 grid gap-7 lg:grid-cols-2">
            {MONTHLY_RETAINER_PACKAGES.map((pkg) => {
              const contactHref = `/contact?package=${encodeURIComponent(
                `Package ${pkg.number}: ${pkg.title}`
              )}&service=${encodeURIComponent(pkg.prefillService)}&budget=${encodeURIComponent(
                pkg.prefillBudget
              )}`;
              const whatsappHref = `${SITE_INFO.founder.whatsappUrl}?text=${encodeURIComponent(
                pkg.whatsappText
              )}`;

              return (
                <article
                  key={pkg.id}
                  id={`pkg-${pkg.id}`}
                  className={`relative flex scroll-mt-28 flex-col justify-between rounded-[30px] border p-7 transition duration-300 hover:-translate-y-1 sm:p-8 ${
                    pkg.mostPopular
                      ? "border-brand-purple/60 bg-gradient-to-b from-[#F7F3FF] via-white to-white shadow-glass ring-2 ring-brand-purple/25"
                      : "border-brand-lavender bg-white shadow-soft"
                  }`}
                >
                  <div>
                    {/* Card top meta */}
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`inline-flex rounded-2xl p-2.5 ${
                            pkg.mostPopular ? "bg-white shadow-xs" : "bg-[#FAF8FF]"
                          }`}
                        >
                          <ServiceVisual3D type={pkg.visualType} />
                        </div>
                        <div>
                          <div className="text-[11px] font-extrabold uppercase tracking-widest text-brand-muted">
                            Package {pkg.number}
                          </div>
                          <span
                            className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                              pkg.mostPopular
                                ? "bg-gradient-to-r from-brand-purple to-brand-electric text-white shadow-xs"
                                : "bg-brand-lavender/80 text-brand-deep"
                            }`}
                          >
                            {pkg.mostPopular ? <Sparkles className="h-3 w-3" /> : null}
                            {pkg.badge}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Title & Pricing */}
                    <h3 className="mt-5 font-display text-2xl font-extrabold text-brand-ink">
                      {pkg.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-3xl font-extrabold tracking-tight text-brand-deep sm:text-4xl">
                        {pkg.price}
                      </span>
                      <span className="text-sm font-semibold text-brand-muted">
                        {pkg.billingCycle}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-brand-muted">
                      {pkg.summary}
                    </p>

                    {/* What's Included */}
                    <div className="mt-6 rounded-2xl border border-brand-lavender/75 bg-[#FAF8FF] p-5">
                      <div className="text-[11px] font-extrabold uppercase tracking-widest text-brand-deep">
                        What&apos;s Included
                      </div>
                      <ul className="mt-3.5 space-y-2.5">
                        {pkg.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-brand-ink">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Verified Track Record Note where provided */}
                    {pkg.trackRecordNote ? (
                      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-brand-lavender bg-brand-lavender/35 p-4 text-xs leading-relaxed text-brand-deep">
                        <Award className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                        <span>
                          <strong>Track Record Note:</strong> {pkg.trackRecordNote}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <Link
                      href={contactHref}
                      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold uppercase tracking-wider transition hover:-translate-y-0.5 ${
                        pkg.mostPopular
                          ? "bg-gradient-to-r from-brand-purple to-brand-electric text-white shadow-glass"
                          : "bg-brand-deep text-white shadow-soft hover:bg-brand-purple"
                      }`}
                    >
                      <span>{pkg.ctaLabel}</span>
                    </Link>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Book Strategy Call</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* PART B: Package 05 — Website Development & Web Engineering */}
      {showWeb ? (
        <section
          id="pkg-website-engineering"
          aria-labelledby="web-engineering-heading"
          className="scroll-mt-28 rounded-[34px] border border-brand-lavender bg-white p-6 shadow-soft sm:p-10"
        >
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-lavender px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-deep">
              <Code2 className="h-3.5 w-3.5 text-brand-purple" />
              Package 05 • Fixed-Timeline Builds
            </span>
            <h2
              id="web-engineering-heading"
              className="mt-3 font-display text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl"
            >
              Website Development &amp; Web Engineering
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
              High-converting business websites, campaign landing pages, and WordPress or modern React/Next.js builds designed for mobile-first speed, clean SEO structure, and brand authority.
            </p>
          </div>

          {/* Desktop Comparison Table (md+) */}
          <div className="mt-8 hidden overflow-hidden rounded-3xl border border-brand-lavender md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-brand-lavender bg-gradient-to-r from-[#F5F0FF] to-[#EEF2FF] text-[11px] font-extrabold uppercase tracking-wider text-brand-deep">
                  <th className="px-5 py-4">Package Tier</th>
                  <th className="px-5 py-4">Platform / Tech Stack</th>
                  <th className="px-5 py-4">Ideal For</th>
                  <th className="px-5 py-4">Timeline</th>
                  <th className="px-5 py-4 text-right">Investment (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-lavender/70 text-sm">
                {WEBSITE_DEVELOPMENT_TIERS.map((row) => (
                  <tr
                    key={row.id}
                    className={`transition hover:bg-[#FAF8FF] ${
                      row.highlighted ? "bg-[#FAF7FF]/80" : "bg-white"
                    }`}
                  >
                    <td className="px-5 py-4 font-display font-extrabold text-brand-ink">
                      <Link
                        href={`/contact?package=${encodeURIComponent(row.tier)}&service=${encodeURIComponent(
                          "Website Development"
                        )}&budget=${encodeURIComponent(row.investmentInr)}`}
                        className="hover:text-brand-purple"
                      >
                        {row.tier}
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-semibold text-brand-deep">{row.stack}</td>
                    <td className="px-5 py-4 text-brand-muted">{row.idealFor}</td>
                    <td className="px-5 py-4 font-semibold text-brand-ink whitespace-nowrap">
                      {row.timeline}
                    </td>
                    <td className="px-5 py-4 text-right font-display font-extrabold text-brand-deep whitespace-nowrap">
                      {row.investmentInr}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Tier Cards (< md) */}
          <div className="mt-7 grid gap-4 md:hidden">
            {WEBSITE_DEVELOPMENT_TIERS.map((row) => (
              <div
                key={row.id}
                className="rounded-2xl border border-brand-lavender bg-[#FAF8FF] p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold text-brand-ink">
                    {row.tier}
                  </h3>
                  <span className="font-display text-base font-extrabold text-brand-deep">
                    {row.investmentInr}
                  </span>
                </div>
                <div className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-purple shadow-2xs">
                  {row.stack}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-brand-muted">{row.idealFor}</p>
                <div className="mt-3 flex items-center justify-between border-t border-brand-lavender pt-2.5 text-xs">
                  <span className="font-bold text-brand-ink">Timeline: {row.timeline}</span>
                  <Link
                    href={`/contact?package=${encodeURIComponent(row.tier)}&service=${encodeURIComponent(
                      "Website Development"
                    )}&budget=${encodeURIComponent(row.investmentInr)}`}
                    className="font-extrabold text-brand-purple"
                  >
                    Select &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Included Across All Web Builds + Engineering Note */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="rounded-2xl border border-brand-lavender bg-[#FAF8FF] p-6 lg:col-span-7">
              <h3 className="font-display text-lg font-extrabold text-brand-ink">
                Included Across All Web Builds
              </h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {WEBSITE_INCLUDED_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-brand-ink">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-lavender bg-brand-lavender/35 p-6 lg:col-span-5">
              <p className="text-xs font-semibold leading-relaxed text-brand-deep sm:text-sm">
                <strong>Engineering Note:</strong> {WEBSITE_ENGINEERING_NOTE}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/contact?package=${encodeURIComponent(
                    "Package 05: Website Development & Web Engineering"
                  )}&service=${encodeURIComponent(
                    "Website Development"
                  )}&budget=${encodeURIComponent("₹50,000 – ₹1,20,000+ (Web Build)")}`}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-purple to-brand-electric px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-soft transition hover:-translate-y-0.5"
                >
                  <span>Request Web Development Quote →</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Bottom Conversion CTA Card (shown on dedicated /packages page) */}
      {!embedded ? (
        <section className="overflow-hidden rounded-[36px] bg-gradient-to-r from-[#39208C] via-[#8B70F5] to-[#5B6CFF] px-6 py-12 text-center text-white shadow-soft sm:px-12 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <span className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
              Custom Growth Consultation
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Not sure which package fits your business?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Share your current growth stage and goals—we&apos;ll recommend the clearest monthly retainer or web build roadmap directly with no bloated lock-in.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <a
                href={SITE_INFO.founder.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:bg-emerald-600"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp ({SITE_INFO.founder.phoneDisplay})</span>
              </a>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-brand-deep shadow-lg transition hover:bg-brand-lavender"
              >
                <span>Go To Contact Page</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-7 border-t border-white/20 pt-5 text-xs font-semibold text-white/85">
              Ad-Vridhi &bull; Digital Growth Studio &bull; An Amritasia Group Product &bull; Noida, Uttar Pradesh, India
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
