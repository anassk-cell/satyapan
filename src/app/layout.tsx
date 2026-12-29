import type { Metadata } from "next";
import { StoreProvider } from "@/lib/store";
import { ToastViewport } from "@/components/ToastViewport";
import "./globals.css";

export const metadata: Metadata = {
  title: "SATYAPAN — Proof Before Closure | Verified Grievance Redressal",
  description:
    "A complaint isn't resolved until it's verified. Verification-based grievance accountability platform by Team Reality Breakers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F5F7FA] text-[#1F2937] antialiased">
        <StoreProvider>
          {children}
          <ToastViewport />
        </StoreProvider>
      </body>
    </html>
  );
}
