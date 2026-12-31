import React from "react";

export function DashboardSkeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        Loading grievance records
      </p>
      <div
        className="skeleton space-y-6"
        aria-busy="true"
        inert
        aria-hidden="true"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD7CB] pb-4">
          <div className="space-y-2">
            <div className="sk-bar h-7 w-64" />
            <div className="sk-bar h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-2">
            <div className="sk-block h-9 w-28" />
            <div className="sk-block h-9 w-32" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-md border border-[#DDD7CB] bg-white px-4 py-3.5 space-y-3"
            >
              <div className="sk-bar h-3.5 w-20" />
              <div className="sk-bar h-7 w-12" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-md border border-[#DDD7CB] bg-white p-5 space-y-3">
            <div className="sk-bar h-4 w-44" />
            <div className="sk-block h-56 w-full" />
          </div>
          <div className="lg:col-span-5 rounded-md border border-[#DDD7CB] bg-white p-5 space-y-3">
            <div className="sk-bar h-4 w-36" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-1.5 border-b border-[#EFECE5] pb-2.5 last:border-0">
                <div className="sk-bar h-3.5 w-4/5" />
                <div className="sk-bar h-3 w-2/5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
