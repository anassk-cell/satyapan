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
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { computeMetrics } from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { SatyapanLogo } from "@/components/Logo";

export default function LandingPage() {
  const { state } = useStore();
  const metrics = computeMetrics(state.complaints);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#1F2937] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <SatyapanLogo size="md" subtitle />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#top" className="text-[#14243A] hover:text-[#2563EB] transition">
              Home
            </a>
            <a href="#about" className="hover:text-[#14243A] transition">
              About
            </a>
            <a href="#how-it-works" className="hover:text-[#14243A] transition">
              How It Works
            </a>
            <Link href="/public" className="hover:text-[#0F9D8A] transition">
              Public Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/officer/login"
              className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#14243A] hover:bg-slate-50 transition"
            >
              Officer Login
            </Link>
            <Link
              href="/citizen/login"
              className="inline-flex items-center rounded-lg bg-[#14243A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E3352] transition"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="relative overflow-hidden bg-[#14243A] text-white"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #0F9D8A 0%, transparent 45%), radial-gradient(circle at 80% 70%, #2563EB 0%, transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3.5 py-1 text-xs font-semibold text-teal-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                INCursion 2027 • Track 4: GW-3 Glass Wall
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
                A Complaint Isn&apos;t Resolved Until It&apos;s{" "}
                <span className="text-[#2DD4BF]">Verified.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                SATYAPAN closes the accountability loop in public grievance redressal. Officers
                must submit proof of repair, and citizens hold the final power to confirm or
                dispute every closure — exposing the real <strong>Truth Gap</strong> in public.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/citizen/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F9D8A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-900/30 hover:bg-[#0B7D6E] transition"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Register Complaint
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-bold text-white hover:bg-[#1D4ED8] transition"
                >
                  <Search className="h-4 w-4" />
                  Track Complaint
                </Link>
                <Link
                  href="/public"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  <Eye className="h-4 w-4" />
                  View Public Dashboard
                </Link>
              </div>
            </div>

            {/* Live Truth Gap Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-teal-300">
                    Live Transparency Pulse
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Real-Time
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <p className="text-[11px] font-semibold uppercase text-slate-300">
                      Officer-Claimed
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tabular-nums text-white">
                      {metrics.officerClaimedClosures}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/25 p-3.5">
                    <p className="text-[11px] font-semibold uppercase text-emerald-200">
                      Citizen-Verified
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tabular-nums text-emerald-100">
                      {metrics.citizenVerifiedClosures}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-300/40 bg-amber-400/15 p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-200">
                      Current Truth Gap
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-100/80">
                      Claimed ({metrics.officerClaimedClosures}) − Verified (
                      {metrics.citizenVerifiedClosures})
                    </p>
                  </div>
                  <span className="text-4xl font-extrabold text-amber-300 tabular-nums">
                    {metrics.truthGap}
                  </span>
                </div>

                <Link
                  href="/citizen/complaints/GRV-2041/verify"
                  className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#14243A] hover:bg-teal-50 transition"
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-[#0F9D8A]" />
                    Try Live Demo: Verify GRV-2041
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About / Core Problem Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#14243A]">
              No Premature Closures
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              An officer can submit evidence, but cannot mark a complaint as{" "}
              <strong>Citizen Verified</strong>. Our state machine enforces separation of claim
              and verification.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#14243A]">
              Silence Never Means Acceptance
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              If a citizen does not respond, the complaint stays{" "}
              <strong>Awaiting Verification</strong> — never auto-approved or counted as a
              verified fix.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0F9D8A]">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#14243A]">
              Public Proof, Private Citizens
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Citizens&apos; names, phone numbers, and private details are stripped before data
              reaches the Public Transparency Dashboard and Complaint Map.
            </p>
          </div>
        </div>
      </section>

      {/* Three Portal Cards */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0F9D8A]">
            Three Connected Interfaces
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-[#14243A]">
            Choose Your Portal
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Every action performed in one portal updates the others immediately using live shared
            state.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Citizen Portal Card */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-xs hover:shadow-md hover:border-blue-300 transition">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-[#14243A]">Citizen Portal</h3>
            <p className="mt-2 text-sm text-slate-600 flex-1 leading-relaxed">
              Submit geo-tagged grievances, track real-time timelines, compare before/after
              evidence, and confirm or dispute every claimed closure.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Interactive map picker &amp; photo upload
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Before/after slider verification
              </li>
            </ul>
            <Link
              href="/citizen/login"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1D4ED8] transition"
            >
              Enter Citizen Portal <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Officer Portal Card */}
          <div className="flex flex-col rounded-2xl border border-[#14243A]/20 bg-[#14243A] p-7 text-white shadow-md hover:shadow-xl transition">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-teal-300">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold">Officer Portal</h3>
            <p className="mt-2 text-sm text-slate-300 flex-1 leading-relaxed">
              Manage assigned complaints, track SLA deadlines, upload resolution proof with live
              Closure Evidence Score (CES) checks, and monitor Officer Radar.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2DD4BF]" /> Automated CES quality flags
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2DD4BF]" /> Cannot self-verify citizen closures
              </li>
            </ul>
            <Link
              href="/officer/login"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0B7D6E] transition"
            >
              Enter Officer Portal <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Public Portal Card */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-xs hover:shadow-md hover:border-teal-300 transition">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-[#0F9D8A]">
              <Eye className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-[#14243A]">
              Public Transparency
            </h3>
            <p className="mt-2 text-sm text-slate-600 flex-1 leading-relaxed">
              Open access — no login required. Inspect department-wise Truth Gap metrics, monthly
              trends, SLA breaches, and the anonymized city complaint map.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Claimed vs. Verified Truth Gap
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" /> Zero personal data exposed
              </li>
            </ul>
            <Link
              href="/public"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E3352] transition"
            >
              Open Public Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-white border-y border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Close-The-Loop Workflow
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#14243A]">
              How SATYAPAN Works
            </h2>
          </div>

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
                desc: "After repair, the officer uploads after-photos and action remarks. SATYAPAN calculates CES flags for evidence quality.",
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
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-5 relative"
                >
                  <span className="text-xs font-extrabold tracking-widest text-[#0F9D8A]">
                    STEP {item.step}
                  </span>
                  <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#14243A] text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#14243A]">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#14243A] text-slate-300 py-10 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <SatyapanLogo dark size="md" subtitle />
            <p className="mt-3 text-xs text-slate-400 max-w-md">
              Built by <strong>Team Reality Breakers</strong> for INCursion 2027 — Track 4: GW-3
              Glass Wall. Making &ldquo;Resolved&rdquo; something a grievance system must prove.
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
