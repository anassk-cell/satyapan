"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  ClipboardList,
  Eye,
  FilePlus2,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Radar,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatDateTime } from "@/lib/utils";
import { SatyapanLogo } from "./Logo";
import { DashboardSkeleton } from "./Skeleton";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function PortalShell({
  portal,
  children,
}: {
  portal: "citizen" | "officer" | "public";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { state, hydrated, backendConnected, resetDemoData, markNotificationsRead } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const awaitingCount = state.complaints.filter(
    (c) => c.status === "Awaiting Citizen Verification"
  ).length;
  const disputedCount = state.complaints.filter(
    (c) => c.status === "Disputed / Reopened" || c.status === "Escalated"
  ).length;

  const citizenNav: NavItem[] = [
    { href: "/citizen/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/citizen/new", label: "File Complaint", icon: FilePlus2 },
    {
      href: "/citizen/complaints/GRV-2041/verify",
      label: "Verify Resolution",
      icon: UserCheck,
      badge: awaitingCount || undefined,
    },
    { href: "/citizen/history", label: "Complaint History", icon: History },
    { href: "/public", label: "Public Dashboard", icon: Eye },
  ];

  const officerNav: NavItem[] = [
    { href: "/officer/dashboard", label: "Officer Dashboard", icon: LayoutDashboard },
    {
      href: "/officer/complaints",
      label: "Complaints Queue",
      icon: ClipboardList,
      badge: disputedCount || undefined,
    },
    { href: "/officer/radar", label: "Officer Radar", icon: Radar },
    { href: "/public", label: "Public Dashboard", icon: Eye },
    { href: "/public/map", label: "Complaint Map", icon: MapPin },
  ];

  const publicNav: NavItem[] = [
    { href: "/", label: "Home", icon: Home },
    { href: "/public", label: "Transparency Stats", icon: Eye },
    { href: "/public/map", label: "Complaint Map", icon: MapPin },
    { href: "/track", label: "Track ID", icon: ShieldCheck },
  ];

  const roleNotifications =
    portal === "public"
      ? []
      : state.notifications.filter((n) => n.role === portal);
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  // Public portal uses clean horizontal top bar (no login needed!)
  if (portal === "public") {
    return (
      <div className="min-h-screen flex flex-col bg-[#F6F4EF]">
        <header className="sticky top-0 z-40 border-b border-[#DDD7CB] bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/" className="shrink-0">
              <SatyapanLogo size="sm" subtitle />
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {publicNav.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-[#1C1917] text-white"
                        : "text-[#44403C] hover:bg-[#EFECE5] hover:text-[#1C1917]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                title="Reset demo complaints to initial state"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DDD7CB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#44403C] hover:bg-[#F6F4EF] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
              <Link
                href="/citizen/dashboard"
                className="rounded-lg bg-[#9A3412] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7C2D12] transition"
              >
                Citizen Portal
              </Link>
              <Link
                href="/officer/dashboard"
                className="hidden sm:inline-flex rounded-lg border border-[#1C1917]/20 bg-[#F6F4EF] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#EFECE5] transition"
              >
                Officer Portal
              </Link>
            </div>
          </div>
          {/* Mobile public nav */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-[#EFECE5] px-3 py-2 bg-white">
            {publicNav.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold",
                    active ? "bg-[#1C1917] text-white" : "text-[#44403C] bg-[#F6F4EF]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {hydrated ? children : <DashboardSkeleton />}
        </main>

        <footer className="border-t border-[#DDD7CB] bg-white py-5 mt-8">
          <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-[#57534E]">
            <p>
              <strong className="text-[#1C1917]">SATYAPAN</strong> — Proof Before Closure
            </p>
            <p className="text-[#57534E]">
              Citizen names, phone numbers, and exact addresses are omitted from public views.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  const navItems = portal === "citizen" ? citizenNav : officerNav;
  const isOfficer = portal === "officer";

  return (
    <div className="min-h-screen flex bg-[#F6F4EF]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col transition-transform duration-200 lg:static lg:translate-x-0 shrink-0",
          isOfficer
            ? "bg-[#1C1917] text-white border-r border-slate-800"
            : "bg-white text-[#1C1917] border-r border-[#DDD7CB]",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center justify-between px-5 border-b",
            isOfficer ? "border-slate-800" : "border-[#EFECE5]"
          )}
        >
          <Link href="/">
            <SatyapanLogo dark={isOfficer} size="sm" subtitle />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md opacity-70 hover:opacity-100"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role label */}
        <div className="px-5 pt-4 pb-1">
          <p
            className={cn(
              "text-xs font-medium flex items-center gap-2",
              isOfficer ? "text-slate-300" : "text-[#57534E]"
            )}
          >
            {isOfficer ? (
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#FDBA74]" />
            ) : (
              <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#9A3412]" />
            )}
            <span className="truncate">
              {isOfficer ? "Officer Portal" : "Citizen Portal"}
            </span>
          </p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/citizen/dashboard" &&
                item.href !== "/officer/dashboard" &&
                item.href !== "/public" &&
                pathname.startsWith(item.href.split("/GRV-")[0]));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition",
                  isOfficer
                    ? active
                      ? "bg-white/15 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                    : active
                      ? "bg-[#1C1917] text-white"
                      : "text-[#44403C] hover:bg-[#EFECE5] hover:text-[#1C1917]"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums",
                      isOfficer
                        ? "bg-white/15 text-slate-100"
                        : "bg-[#EFECE5] text-[#292524]"
                    )}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Quick Portal Switcher for effortless hackathon demos */}
        <div
          className={cn(
            "border-t p-4 space-y-2",
            isOfficer ? "border-slate-800" : "border-[#EFECE5]"
          )}
        >
          <p
            className={cn(
              "text-[10px] font-bold uppercase tracking-widest",
              isOfficer ? "text-slate-400" : "text-slate-400"
            )}
          >
            Switch Portal
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href={isOfficer ? "/citizen/dashboard" : "/officer/dashboard"}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-[11px] font-semibold text-center transition",
                isOfficer
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "bg-[#EFECE5] text-[#1C1917] hover:bg-slate-200"
              )}
            >
              {isOfficer ? "Citizen View" : "Officer View"}
            </Link>
            <Link
              href="/public"
              className={cn(
                "rounded-md px-2.5 py-1.5 text-[11px] font-medium text-center transition",
                isOfficer
                  ? "bg-white/10 text-slate-200 hover:bg-white/20"
                  : "bg-[#EFECE5] text-[#292524] hover:bg-slate-200"
              )}
            >
              Public Stats
            </Link>
          </div>
          <Link
            href={isOfficer ? "/officer/login" : "/citizen/login"}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition",
              isOfficer
                ? "text-slate-400 hover:text-white hover:bg-white/5"
                : "text-[#57534E] hover:text-[#1C1917] hover:bg-[#EFECE5]"
            )}
          >
            <LogOut className="h-3.5 w-3.5" />
            Switch Account / Sign Out
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#DDD7CB] bg-white/95 px-4 sm:px-6 backdrop-blur">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-[#DDD7CB] p-2 text-[#44403C] hover:bg-[#F6F4EF]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#57534E] truncate">
                {isOfficer
                  ? `${state.currentOfficer?.officerCode ?? "PMC-RD-204"} • Municipal Roads`
                  : "SATYAPAN Verified Grievance Platform"}
              </p>
              <p className="text-sm font-bold text-[#1C1917] truncate">
                {isOfficer
                  ? state.currentOfficer?.name ?? "Rajesh Kulkarni"
                  : state.currentCitizen?.name ?? "Ananya Sharma"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 text-[11px] font-medium text-[#57534E] pr-1">
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  backendConnected ? "bg-[#166534]" : "bg-[#92400E]"
                )}
              />
              {backendConnected ? "SQLite synced" : "Local demo"}
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DDD7CB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#44403C] hover:bg-[#F6F4EF] cursor-pointer"
              title="Reset demo complaints"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  if (!notifOpen && unreadCount > 0) {
                    markNotificationsRead(portal);
                  }
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD7CB] bg-white text-[#44403C] hover:bg-[#F6F4EF] cursor-pointer"
                aria-label="Toggle notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-md border border-[#DDD7CB] bg-white shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#EFECE5] px-4 py-3">
                    <span className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                      Notifications ({roleNotifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-slate-400 hover:text-[#292524] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {roleNotifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#57534E] text-center">No notifications yet.</p>
                    ) : (
                      roleNotifications.map((n) => (
                        <Link
                          key={n.id}
                          href={
                            portal === "citizen"
                              ? `/citizen/complaints/${n.complaintId}`
                              : `/officer/complaints/${n.complaintId}`
                          }
                          onClick={() => setNotifOpen(false)}
                          className="block p-3.5 hover:bg-[#F6F4EF] transition"
                        >
                          <p className="text-xs font-bold text-[#1C1917]">{n.title}</p>
                          <p className="mt-0.5 text-xs text-[#44403C] leading-snug">{n.message}</p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatDateTime(n.timestamp)}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {hydrated ? children : <DashboardSkeleton />}
        </main>
      </div>
    </div>
  );
}
