"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, KeyRound, ShieldCheck, Smartphone, UserPlus } from "lucide-react";
import { DEMO_CITIZEN } from "@/lib/seed-data";
import { useStore } from "@/lib/store";
import { SatyapanLogo } from "@/components/Logo";

export default function CitizenLoginPage() {
  const router = useRouter();
  const { loginCitizen, pushToast } = useStore();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");
  const [identifier, setIdentifier] = useState("+91 98230 45120");
  const [password, setPassword] = useState("••••••••••");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);

  // Registration state
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtp, setRegOtp] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError("Please enter your mobile number or email.");
      return;
    }
    setError("");
    loginCitizen({
      ...DEMO_CITIZEN,
      mobile: identifier.includes("@") ? DEMO_CITIZEN.mobile : identifier,
      email: identifier.includes("@") ? identifier : DEMO_CITIZEN.email,
    });
    pushToast("Welcome Back", `Signed in as ${DEMO_CITIZEN.name}.`, "success");
    router.push("/citizen/dashboard");
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobile.trim()) {
      setError("Full name and mobile number are required.");
      return;
    }
    if (regPass.length < 4 || regPass !== regConfirm) {
      setError("Passwords must match and be at least 4 characters.");
      return;
    }
    if (!regOtpSent) {
      setRegOtpSent(true);
      pushToast("OTP Sent (Demo)", "Use code 123456 to verify your mobile number.", "info");
      return;
    }
    if (regOtp.trim().length < 4) {
      setError("Enter the verification OTP (demo: 123456).");
      return;
    }
    setError("");
    loginCitizen({
      id: `CIT-${Math.floor(200 + Math.random() * 799)}`,
      name: fullName.trim(),
      mobile: mobile.trim(),
      email: email.trim() || "citizen@example.in",
      role: "citizen",
    });
    pushToast("Account Created", "Your citizen account is verified and active.", "success");
    router.push("/citizen/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] flex flex-col">
      <div className="p-4 sm:p-6 flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link href="/">
          <SatyapanLogo size="sm" subtitle />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#44403C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="grid w-full max-w-5xl grid-cols-1 lg:grid-cols-12 rounded-md border border-[#DDD7CB] bg-white shadow-xl overflow-hidden">
          {/* Left info panel */}
          <div className="lg:col-span-5 bg-[#1C1917] text-white p-8 flex flex-col justify-between">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF8F5]0/20 px-3 py-1 text-xs font-bold text-[#FDE68A]">
                <ShieldCheck className="h-3.5 w-3.5" /> Citizen Verification Portal
              </span>
              <h1 className="text-2xl sm:text-3xl font-semibold font-display leading-tight">
                Your voice decides when a complaint is truly closed.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                File public grievances with photo evidence, follow transparent SLA timelines, and
                personally confirm or dispute every officer closure report.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-200 pt-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#B45309] shrink-0" />
                  Unique tracking ID generated instantly
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#B45309] shrink-0" />
                  Before/after proof inspection slider
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#B45309] shrink-0" />
                  Silence never auto-closes your complaint
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-md border border-white/15 bg-white/10 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                Quick Hackathon Demo
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Sign in instantly as <strong>Ananya Sharma</strong> with pre-loaded complaint{" "}
                <strong>GRV-2041</strong> ready to verify.
              </p>
              <button
                type="button"
                onClick={() => {
                  loginCitizen(DEMO_CITIZEN);
                  pushToast("Demo Citizen Ready", "Signed in as Ananya Sharma.", "success");
                  router.push("/citizen/dashboard");
                }}
                className="mt-3 w-full rounded-lg bg-[#9A3412] py-2 text-xs font-bold text-white hover:bg-[#7C2D12] transition cursor-pointer"
              >
                Continue as Demo Citizen →
              </button>
            </div>
          </div>

          {/* Right form panel */}
          <div className="lg:col-span-7 p-6 sm:p-10">
            <div className="inline-flex rounded-md bg-[#EFECE5] p-1 w-full mb-6">
              <button
                type="button"
                onClick={() => {
                  setTab("login");
                  setError("");
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition cursor-pointer ${
                  tab === "login" ? "bg-white text-[#1C1917] shadow-xs" : "text-[#57534E]"
                }`}
              >
                Citizen Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("register");
                  setError("");
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  tab === "register" ? "bg-white text-[#1C1917] shadow-xs" : "text-[#57534E]"
                }`}
              >
                <UserPlus className="h-4 w-4" /> Create Account
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#292524] mb-1.5">
                    Mobile Number or Email
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="+91 98230 45120 or name@example.in"
                    className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setLoginMethod("password")}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 cursor-pointer ${
                      loginMethod === "password"
                        ? "border-[#9A3412] bg-[#EFECE5] text-[#9A3412]"
                        : "border-[#DDD7CB] text-[#57534E]"
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" /> Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginMethod("otp")}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 cursor-pointer ${
                      loginMethod === "otp"
                        ? "border-[#9A3412] bg-[#EFECE5] text-[#9A3412]"
                        : "border-[#DDD7CB] text-[#57534E]"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Login with OTP
                  </button>
                </div>

                {loginMethod === "password" ? (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#292524]">Password</label>
                      <button
                        type="button"
                        onClick={() => setForgotOpen((v) => !v)}
                        className="text-xs font-semibold text-[#9A3412] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {!otpSent ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(true);
                          pushToast("Demo OTP Sent", "Simulated OTP: 123456", "info");
                        }}
                        className="w-full rounded-md border border-[#9A3412] bg-[#EFECE5] py-2.5 text-xs font-bold text-[#9A3412] hover:bg-[#E7E2D8] cursor-pointer"
                      >
                        Send One-Time Password (OTP)
                      </button>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold text-[#292524] mb-1.5">
                          Enter 6-digit OTP (Demo: 123456)
                        </label>
                        <input
                          type="text"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="123456"
                          className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2.5 text-sm font-mono tracking-widest focus:border-[#9A3412] outline-none"
                        />
                      </div>
                    )}
                  </div>
                )}

                {forgotOpen && (
                  <div className="rounded-lg border border-[#DDD7CB] bg-[#EFECE5] p-3 text-xs text-blue-800">
                    In this prototype, password reset links are simulated. Click{" "}
                    <strong>Continue as Demo Citizen</strong> or sign in with OTP <strong>123456</strong>.
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-md bg-[#1C1917] py-3 text-sm font-bold text-white hover:bg-[#292524] transition cursor-pointer"
                >
                  Sign In to Citizen Dashboard
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#292524] mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Rohan Kulkarni"
                    className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2 text-sm focus:border-[#9A3412] outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#292524] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2 text-sm focus:border-[#9A3412] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#292524] mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.in"
                      className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2 text-sm focus:border-[#9A3412] outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#292524] mb-1">Password *</label>
                    <input
                      type="password"
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2 text-sm focus:border-[#9A3412] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#292524] mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      className="w-full rounded-md border border-[#C4BCB0] px-3.5 py-2 text-sm focus:border-[#9A3412] outline-none"
                    />
                  </div>
                </div>
                {regOtpSent && (
                  <div>
                    <label className="block text-xs font-bold text-[#292524] mb-1">
                      Mobile OTP Verification (Demo: 123456)
                    </label>
                    <input
                      type="text"
                      value={regOtp}
                      onChange={(e) => setRegOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full rounded-md border border-[#9A3412] bg-[#FDF8F5]/40 px-3.5 py-2 text-sm font-mono tracking-widest outline-none"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full rounded-md bg-[#9A3412] py-3 text-sm font-bold text-white hover:bg-[#7C2D12] transition cursor-pointer"
                >
                  {regOtpSent ? "Verify OTP & Create Account" : "Send Verification OTP"}
                </button>
              </form>
            )}

            <p className="mt-6 text-center text-xs text-[#57534E]">
              Government official?{" "}
              <Link href="/officer/login" className="font-bold text-[#1C1917] hover:underline">
                Go to Officer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
