"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactRp } from "@/lib/format";

export function RevenueChart({ data }: { data: { date: string; amount: number }[] }) {
  const rows = data.map((d) => ({ ...d, label: d.date.slice(8) }));
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E3B34" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#0E3B34" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#707875" }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={(v) => formatCompactRp(v)} tick={{ fontSize: 11, fill: "#707875" }} axisLine={false} tickLine={false} width={72} />
          <Tooltip formatter={(v) => formatCompactRp(Number(v ?? 0))} />
          <Area type="monotone" dataKey="amount" stroke="#0E3B34" fill="url(#rev)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Funnel({ items }: { items: { status: string; count: number }[] }) {
  const order = ["new_lead", "contacted", "follow_up", "interested", "booking", "dp", "paid"];
  const map = Object.fromEntries(items.map((i) => [i.status, i.count]));
  const max = Math.max(1, ...order.map((k) => map[k] ?? 0));
  const labels: Record<string, string> = {
    new_lead: "Lead",
    contacted: "Contacted",
    follow_up: "Follow Up",
    interested: "Interested",
    booking: "Booking",
    dp: "DP",
    paid: "Paid",
  };
  return (
    <div className="space-y-3">
      {order.map((k, i) => {
        const n = map[k] ?? 0;
        const next = map[order[i + 1]] ?? 0;
        const conv = n ? Math.round((next / n) * 100) : 0;
        return (
          <div key={k}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium">{labels[k]}</span>
              <span className="text-muted">
                {n}
                {i < order.length - 1 ? ` · ${conv}%` : ""}
              </span>
            </div>
            <div className="h-2 rounded-full bg-line">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
