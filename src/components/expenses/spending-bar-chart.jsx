"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function SpendingBarChart({ data, title = "Spending by category" }) {
  // data shape: [{ name: "Food", total: 120 }, ...]
  return (
    <div className="w-full rounded-xl border bg-white p-4">
      <div className="mb-3 text-sm font-semibold">{title}</div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
          barCategoryGap={data.length === 1 ? "80%" : "50%"}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
            />
            <YAxis tickLine={false} axisLine={false} />
            <Tooltip />
            <Bar
            dataKey="total"
            fill="#f59e0b"
            radius={[8, 8, 0, 0]}
            barSize={data.length === 1 ? 50 : 30}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}