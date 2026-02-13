import {
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

type VuonRow = {
  ID_Vườn: string;
  Vi_tri: string;
  Dien_tich_lo: string;
};

const parseVNNumber = (val: any): number => {
  if (!val) return 0;
  return Number(String(val).replace(/\./g, "").replace(",", ".")) || 0;
};

export default function VuonDistributionChart({ data }: { data: VuonRow[] }) {
  /* ===== GROUP DATA BY VỊ TRÍ ===== */
  const grouped = data.reduce<Record<string, any>>((acc, v) => {
    const key = v.Vi_tri || "Không xác định";

    if (!acc[key]) {
      acc[key] = {
        Vi_tri: key,
        so_vuon: 0,
        tong_dien_tich: 0,
      };
    }

    acc[key].so_vuon += 1;
    acc[key].tong_dien_tich += parseVNNumber(v.Dien_tich_lo);

    return acc;
  }, {});

  const chartData = Object.values(grouped);

  return (
    <div className="map-box chart-box">
      <div className="map-box-content chart-box-content">
        <div className="chart-canvas">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              barCategoryGap={20}
              barGap={6}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

              <XAxis dataKey="Vi_tri" stroke="#cbd5f5" />

              <YAxis
                yAxisId="left"
                stroke="#60a5fa"
                label={{
                  value: "Số vườn",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#60a5fa",
                }}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#a78bfa"
                label={{
                  value: "Diện tích (ha)",
                  angle: -90,
                  position: "insideRight",
                  fill: "#a78bfa",
                }}
              />

              <Tooltip
                cursor={false}
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: 8,
                }}
                formatter={(value: any, name?: string) => {
                  if (name === "tong_dien_tich") {
                    return `${Math.round(value).toLocaleString()} ha`;
                  }
                  return value;
                }}
                labelFormatter={(label) => `Vị trí: ${label}`}
              />

              <Legend />

              <Bar
                yAxisId="left"
                dataKey="so_vuon"
                name="Count of ID_Vườn"
                fill="#3b82f6"
                barSize={54}
                radius={[6, 6, 0, 0]}
              />

              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tong_dien_tich"
                name="Sum of Diện_tích_lô"
                stroke="#a78bfa"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={{ r: 4 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}