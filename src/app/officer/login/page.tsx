"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Lock, ShieldCheck } from "lucide-react";
import { DEMO_OFFICER } from "@/lib/seed-data";
import { useStore } from "@/lib/store";
import { SatyapanLogo } from "@/components/Logo";

export default function OfficerLoginPage() {
  const router = useRouter();
  const { loginOfficer, pushToast } = useStore();
  const [officerId, setOfficerId] = useState("PMC-RD-204");
  const [password, setPassword] = useState("••••••••••");
  const [forgot, setForgot] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginOfficer({
      ...DEMO_OFFICER,
      officerCode: officerId.trim() || DEMO_OFFICER.officerCode,
    });
    pushToast(
      "Officer Authenticated",
      `Signed in as ${DEMO_OFFICER.name} (${officerId || DEMO_OFFICER.officerCode}).`,
      "success"
    );
    router.push("/officer/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#1C1917] flex flex-col">
      <div className="p-4 sm:p-6 flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link href="/">
          <SatyapanLogo dark size="sm" subtitle />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-md border border-[#DDD7CB] bg-white p-8 shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-[#1C1917] text-[#FDBA74]">
              <Building2 className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-semibold font-display text-[#1C1917]">Officer Portal Login</h1>
            <p className="text-xs text-[#57534E]">
              Secure municipal officer workspace — evidence submission &amp; SLA accountability.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#292524] mb-1.5">
                Officer ID
              </label>
              <input
                type="text"
                value={officerId}
                onChange={(e) => setOfficerId(e.target.value)}
                placeholder="PMC-RD-204"
                className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm font-mono focus:border-[#9A3412] focus:ring-2 focus:ring-teal-100 outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#292524]">Password</label>
                <button
                  type="button"
                  onClick={() => setForgot((v) => !v)}
                  className="text-xs font-semibold text-[#9A3412] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-teal-100 outline-none"
              />
            </div>

            {forgot && (
              <div className="rounded-lg bg-[#F6F4EF] border border-[#DDD7CB] p-3 text-xs text-[#44403C]">
                Contact your department IT nodal officer in production. For this demo, simply click{" "}
                <strong>Sign In Securely</strong>.
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#1C1917] py-3 text-sm font-bold text-white hover:bg-[#292524] transition cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              Sign In Securely
            </button>
          </form>

          <div className="rounded-md border border-[#E6C9BC] bg-[#FDF8F5]/70 p-3.5 text-xs text-teal-900 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-[#9A3412] shrink-0 mt-0.5" />
            <span>
              <strong>Governance Rule:</strong> Officers can submit evidence but cannot self-verify
              complaints as <em>Citizen Verified</em>.
            </span>
          </div>

          <p className="text-center text-xs text-[#57534E]">
            Are you a citizen?{" "}
            <Link href="/citizen/login" className="font-bold text-[#9A3412] hover:underline">
              Citizen Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
