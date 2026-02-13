import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export type CaoMuRow = {
  ID_Lo: string;
  Quy_Kho: string;
  Ngay_cao: string;
};

/* ===== PARSE SỐ VN ===== */
function parseVNNumber(x: unknown): number {
  if (x == null) return 0;
  const s = String(x).trim();
  if (!s) return 0;
  return Number(s.replace(/\./g, "").replace(",", ".")) || 0;
}

/* ===== "dd/mm/yyyy" -> month "01".."12" ===== */
function getMonthSafe(dateStr?: string): string | null {
  if (!dateStr) return null;
  const parts = dateStr.split("/");
  if (parts.length !== 3) return null;
  const m = parts[1];
  if (!m) return null;
  return m.padStart(2, "0");
}

type Row = { month: string; value: number };

export default function VuonMonthlyPerformanceChart({
  caoMuData,
  vuonId,
  title,
}: {
  caoMuData: CaoMuRow[];
  vuonId: string;
  title?: string;
}) {
  const data: Row[] = useMemo(() => {
    // init đủ 12 tháng
    const base: Row[] = Array.from({ length: 12 }, (_, i) => ({
      month: String(i + 1).padStart(2, "0"),
      value: 0,
    }));

    if (!vuonId) return base;

    const idxByMonth = new Map<string, number>();
    base.forEach((r, idx) => idxByMonth.set(r.month, idx));

    for (const r of caoMuData) {
      if (r.ID_Lo?.trim() !== vuonId.trim()) continue;

      const m = getMonthSafe(r.Ngay_cao);
      if (!m) continue;

      const v = parseVNNumber(r.Quy_Kho);
      const idx = idxByMonth.get(m);
      if (idx == null) continue;

      base[idx] = { ...base[idx], value: base[idx].value + v };
    }

    return base;
  }, [caoMuData, vuonId]);

  const maxVal = useMemo(() => {
    return Math.max(...data.map((d) => d.value), 0);
  }, [data]);

  return (
    <div style={{ width: "100%", height: 320 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 10,
        }}
      >
        <div style={{ color: "#fff", fontWeight: 700 }}>
          {title ?? `Hiệu suất theo tháng - Vườn ${vuonId}`}
        </div>
        <div style={{ color: "#94a3b8", fontSize: 12 }}>
          Đơn vị: kg (tổng Quy_Kho)
        </div>
      </div>

      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#cbd5e1" }}
            tickFormatter={(m) => `T${Number(m)}`}
          />

          <YAxis
            domain={[0, maxVal * 1.1]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#cbd5e1" }}
            tickFormatter={(v) => {
              const n = Number(v);
              if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
              if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
              return String(Math.round(n));
            }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "none",
              color: "#fff",
            }}
            labelStyle={{ color: "#fff" }}
            formatter={(value: any) =>
              `${Number(value).toLocaleString("vi-VN")} kg`
            }
            labelFormatter={(label: any) => `Tháng ${Number(label)}`}
          />

          <Line
            type="monotone"
            dataKey="value"
            stroke="#4fd1c5"
            strokeWidth={3}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}