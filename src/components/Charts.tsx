"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function DepartmentComparisonChart({
  data,
}: {
  data: { name: string; claimed: number; verified: number; disputed: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#57534E" }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#57534E" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              borderRadius: 6,
              border: "1px solid #DDD7CB",
              backgroundColor: "#FFFFFF",
              fontSize: 12,
              boxShadow: "0 2px 8px rgba(28,25,23,0.08)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="claimed" name="Officer-Claimed Closures" fill="#9A3412" radius={[3, 3, 0, 0]} />
          <Bar dataKey="verified" name="Citizen-Verified Closures" fill="#166534" radius={[3, 3, 0, 0]} />
          <Bar dataKey="disputed" name="Disputed" fill="#991B1B" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyTrendsChart({
  data,
}: {
  data: { month: string; received: number; claimed: number; verified: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD3" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#57534E" }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#57534E" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              borderRadius: 6,
              border: "1px solid #DDD7CB",
              backgroundColor: "#FFFFFF",
              fontSize: 12,
              boxShadow: "0 2px 8px rgba(28,25,23,0.08)",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="received" name="Total Received" stroke="#1C1917" strokeWidth={2.2} dot={{ r: 3.5 }} />
          <Line type="monotone" dataKey="claimed" name="Officer-Claimed" stroke="#9A3412" strokeWidth={2.2} strokeDasharray="5 3" dot={{ r: 3.5 }} />
          <Line type="monotone" dataKey="verified" name="Citizen-Verified" stroke="#166534" strokeWidth={2.2} dot={{ r: 3.5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDistributionDonut({
  data,
}: {
  data: { name: string; value: number; color: string }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={56}
            outerRadius={86}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #E2E8F0",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBarChart({
  data,
}: {
  data: { name: string; count: number; verified: number }[];
}) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 24, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={118}
            tick={{ fontSize: 11, fill: "#334155" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #E2E8F0",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="count" name="Total Complaints" fill="#1C1917" radius={[0, 4, 4, 0]} />
          <Bar dataKey="verified" name="Verified" fill="#9A3412" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
