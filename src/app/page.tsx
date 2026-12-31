"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  Lock,
  MapPin,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { computeMetrics } from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { SatyapanLogo } from "@/components/Logo";
import {
  CountUpNumber,
  HeroParallaxGrid,
  ParallaxLayer,
  RevealOnScroll,
  ScrollProgressBar,
} from "@/components/ScrollEffects";

export default function LandingPage() {
  const { state } = useStore();
  const metrics = computeMetrics(state.complaints);

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1F2937] flex flex-col overflow-x-clip">
      <ScrollProgressBar />

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#DDD7CB]/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <SatyapanLogo size="md" subtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#44403C]">
            <a href="#top" className="text-[#1C1917] hover:text-[#9A3412] transition">
              Home
            </a>
            <a href="#about" className="hover:text-[#1C1917] transition">
              About
            </a>
            <a href="#how-it-works" className="hover:text-[#1C1917] transition">
              How It Works
            </a>
            <Link href="/public" className="hover:text-[#9A3412] transition">
              Public Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/officer/login"
              className="hidden sm:inline-flex items-center rounded-md border border-[#DDD7CB] px-3.5 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#F6F4EF] transition"
            >
              Officer Login
            </Link>
            <Link
              href="/citizen/login"
              className="inline-flex items-center rounded-md bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white hover:bg-[#292524] transition"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with subtle multi-layer parallax */}
      <section
        id="top"
        className="relative bg-[#1C1917] text-white border-b border-slate-800 overflow-hidden"
      >
        <HeroParallaxGrid />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ParallaxLayer speed={0.08} maxOffset={24} className="lg:col-span-7 space-y-5">
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
                A complaint isn&apos;t resolved until the citizen verifies it.
              </h1>

              <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
                Officers submit proof of repair. Citizens confirm or dispute every closure.
                The public dashboard tracks the difference as the <strong>Truth Gap</strong>.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/citizen/new"
                  className="inline-flex items-center gap-2 rounded-md bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7C2D12] transition"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Register Complaint
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 rounded-md bg-white/10 border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  <Search className="h-4 w-4" />
                  Track Complaint
                </Link>
                <Link
                  href="/public"
                  className="inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition"
                >
                  <Eye className="h-4 w-4" />
                  Public Dashboard
                </Link>
              </div>
            </ParallaxLayer>

            <ParallaxLayer speed={0.18} maxOffset={40} className="lg:col-span-5">
              <div className="rounded-md border border-white/15 bg-white/5 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-xs font-semibold text-slate-300">
                    Current Verification Summary
                  </span>
                  <Link href="/public" className="text-xs font-medium text-[#FDBA74] hover:underline">
                    Full breakdown →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-white/5 border border-white/10 p-3.5">
                    <p className="text-xs text-slate-300">Officer-claimed</p>
                    <p className="mt-1 text-3xl font-bold tabular-nums text-white">
                      <CountUpNumber value={metrics.officerClaimedClosures} />
                    </p>
                  </div>
                  <div className="rounded-md bg-white/5 border border-white/10 p-3.5">
                    <p className="text-xs text-emerald-200">Citizen-verified</p>
                    <p className="mt-1 text-3xl font-bold tabular-nums text-emerald-300">
                      <CountUpNumber value={metrics.citizenVerifiedClosures} />
                    </p>
                  </div>
                </div>

                <div className="rounded-md border border-amber-400/30 bg-amber-500/10 p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-amber-200">
                      Truth Gap
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-100/80 tabular-nums">
                      Claimed ({metrics.officerClaimedClosures}) − Verified ({metrics.citizenVerifiedClosures})
                    </p>
                  </div>
                  <span className="text-3xl font-bold text-amber-300 tabular-nums">
                    <CountUpNumber value={metrics.truthGap} durationMs={850} />
                  </span>
                </div>

                <Link
                  href="/citizen/complaints/GRV-2041/verify"
                  className="flex items-center justify-between rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#EFECE5] transition"
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-[#9A3412]" />
                    Review pending case GRV-2041
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* About / Core Principles Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <RevealOnScroll delayMs={0}>
            <div className="h-full rounded-md border border-[#DDD7CB] bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-red-50 text-[#991B1B]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1C1917]">
                No Premature Closures
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                An officer can submit evidence, but cannot mark a complaint as{" "}
                <strong>Citizen Verified</strong>. Our state machine enforces separation of claim
                and verification.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={90}>
            <div className="h-full rounded-md border border-[#DDD7CB] bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-50 text-[#92400E]">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1C1917]">
                Silence Never Means Acceptance
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                If a citizen does not respond, the complaint stays{" "}
                <strong>Awaiting Verification</strong> — never auto-approved or counted as a
                verified fix.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={180}>
            <div className="h-full rounded-md border border-[#DDD7CB] bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#FDF8F5] text-[#9A3412]">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1C1917]">
                Public Proof, Private Citizens
              </h3>
              <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                Citizens&apos; names, phone numbers, and private details are stripped before data
                reaches the Public Transparency Dashboard and Complaint Map.
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Three Portal Cards with directional reveals & subtle center parallax */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 w-full">
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
            Three Connected Interfaces
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1C1917]">
            Choose Your Portal
          </h2>
          <p className="mt-2 text-sm text-[#44403C]">
            Every action performed in one portal updates the others immediately using shared state.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <RevealOnScroll direction="left" delayMs={0} className="h-full">
            <div className="h-full flex flex-col rounded-md border border-[#DDD7CB] bg-white p-7 hover:border-[#B8B0A0] transition">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#EFECE5] text-[#9A3412]">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-[#1C1917]">Citizen Portal</h3>
              <p className="mt-2 text-sm text-[#44403C] flex-1 leading-relaxed">
                Submit geo-tagged grievances, track real-time timelines, compare before/after
                evidence, and confirm or dispute every claimed closure.
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-[#44403C]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#166534]" /> Interactive map picker &amp; photo upload
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#166534]" /> Before/after slider verification
                </li>
              </ul>
              <Link
                href="/citizen/login"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-[#9A3412] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C2D12] transition"
              >
                Enter Citizen Portal <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>

          <ParallaxLayer speed={0.07} maxOffset={18} className="h-full">
            <RevealOnScroll direction="scale" delayMs={100} className="h-full">
              <div className="h-full flex flex-col rounded-md border border-slate-800 bg-[#1C1917] p-7 text-white transition">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-white/10 text-[#FDBA74]">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold">Officer Portal</h3>
                <p className="mt-2 text-sm text-slate-300 flex-1 leading-relaxed">
                  Manage assigned complaints, track SLA deadlines, upload resolution proof with
                  live dHash &amp; CES checks, and monitor Officer Radar.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B45309]" /> Automated CES &amp; dHash checks
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B45309]" /> Cannot self-verify citizen closures
                  </li>
                </ul>
                <Link
                  href="/officer/login"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-[#9A3412] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C2D12] transition"
                >
                  Enter Officer Portal <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </RevealOnScroll>
          </ParallaxLayer>

          <RevealOnScroll direction="right" delayMs={160} className="h-full">
            <div className="h-full flex flex-col rounded-md border border-[#DDD7CB] bg-white p-7 hover:border-[#D9B19F] transition">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#FDF8F5] text-[#9A3412]">
                <Eye className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-[#1C1917]">
                Public Transparency
              </h3>
              <p className="mt-2 text-sm text-[#44403C] flex-1 leading-relaxed">
                Open access — no login required. Inspect department-wise Truth Gap metrics,
                SLA breaches, anonymized complaint map, and CSV export.
              </p>
              <ul className="mt-4 space-y-1.5 text-xs text-[#44403C]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#166534]" /> Claimed vs. Verified Truth Gap
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#166534]" /> Zero personal data exposed
                </li>
              </ul>
              <Link
                href="/public"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-[#1C1917] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#292524] transition"
              >
                Open Public Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-white border-y border-[#DDD7CB] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
              Close-The-Loop Workflow
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1C1917]">
              How SATYAPAN Works
            </h2>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Citizen Files With Proof",
                desc: "Location pin, category, description, and original photograph generate a unique ID (e.g., GRV-2041) with department SLA.",
                icon: MapPin,
              },
              {
                step: "02",
                title: "Officer Submits Evidence",
                desc: "After repair, the officer uploads after-photos and action remarks. SATYAPAN runs dHash and CES evidence checks.",
                icon: Camera,
              },
              {
                step: "03",
                title: "Citizen Confirms or Disputes",
                desc: "Citizen compares before/after proof. Confirm verifies closure; Dispute reopens & escalates. Silence stays unverified.",
                icon: UserCheck,
              },
              {
                step: "04",
                title: "Public Truth Gap Updates",
                desc: "The open dashboard compares claimed vs. verified closures across departments without exposing citizen identity.",
                icon: Eye,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.step} delayMs={idx * 90}>
                  <div className="h-full rounded-md border border-[#DDD7CB] bg-[#F6F4EF] p-5">
                    <span className="text-xs font-bold tracking-widest text-[#9A3412]">
                      STEP {item.step}
                    </span>
                    <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-md bg-[#1C1917] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#1C1917]">{item.title}</h3>
                    <p className="mt-1.5 text-xs text-[#44403C] leading-relaxed">{item.desc}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1C1917] text-slate-300 py-10 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <SatyapanLogo dark size="md" subtitle />
            <p className="mt-3 text-xs text-slate-400 max-w-md">
              Verification-based civic grievance accountability. Built by Team Reality Breakers.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <Link href="/citizen/dashboard" className="hover:text-white transition">
              Citizen Portal
            </Link>
            <Link href="/officer/dashboard" className="hover:text-white transition">
              Officer Portal
            </Link>
            <Link href="/public" className="hover:text-white transition">
              Public Dashboard
            </Link>
            <Link href="/public/map" className="hover:text-white transition">
              Complaint Map
            </Link>
            <Link href="/track" className="hover:text-white transition">
              Track Complaint
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
