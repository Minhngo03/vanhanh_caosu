import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

/* ===== TYPE ===== */
export type VuonFullRow = {
  ID_Vườn: string;
  Giong_cay: string;
  So_cay_co_the_khai_thac: string;
};

export type CaoMuRow = {
  ID_Lo: string;
  Quy_Kho: string;
};

type ScatterRow = {
  giong: string;
  kgPerTree: number;        // X
  tongCayKhaiThac: number;  // Y
};

/* ===== MÀU THEO GIỐNG (POWER BI STYLE) ===== */
const GIONG_COLOR_MAP: Record<string, string> = {
  GT1: "#1f77b4",
  "PB 235": "#2ca02c",
  "PB 260": "#ff7f0e",
  "RRIV 106": "#9467bd",
  "RRIV 114": "#e377c2",
  "RRIV 124": "#8c564b",
  "RRIV 209": "#bcbd22",
  "RRIV 4": "#d62728",
};

/* ===== PARSE SỐ CSV KIỂU VN ===== */
function parseVNNumber(x: unknown): number {
  if (x === null || x === undefined) return 0;
  const s = String(x).trim();
  if (!s) return 0;
  return Number(s.replace(/\./g, "").replace(",", ".")) || 0;
}

export default function GiongCayHieuQuaScatter({
  vuonData,
  caoMuData,
}: {
  vuonData: VuonFullRow[];
  caoMuData: CaoMuRow[];
}) {
  /* ===============================
     1. GOM QUY KHÔ THEO VƯỜN
  =============================== */
  const quyKhoByVuon = new Map<string, number>();

  for (const r of caoMuData) {
    const id = r.ID_Lo?.trim();
    if (!id) continue;
    const qk = parseVNNumber(r.Quy_Kho);
    quyKhoByVuon.set(id, (quyKhoByVuon.get(id) ?? 0) + qk);
  }

  /* ===============================
     2. AGGREGATE THEO GIỐNG
  =============================== */
  const agg = new Map<
    string,
    { tongQuyKho: number; tongCayKhaiThac: number }
  >();

  for (const v of vuonData) {
    const giong = v.Giong_cay?.trim();
    if (!giong) continue;

    const idVuon = v.ID_Vườn?.trim();
    const quyKho = quyKhoByVuon.get(idVuon) ?? 0;
    const soCay = parseVNNumber(v.So_cay_co_the_khai_thac);

    const cur = agg.get(giong) ?? {
      tongQuyKho: 0,
      tongCayKhaiThac: 0,
    };

    cur.tongQuyKho += quyKho;
    cur.tongCayKhaiThac += soCay;

    agg.set(giong, cur);
  }

  const data: ScatterRow[] = Array.from(agg.entries()).map(
    ([giong, a]) => ({
      giong,
      kgPerTree:
        a.tongCayKhaiThac > 0
          ? a.tongQuyKho / a.tongCayKhaiThac
          : 0,
      tongCayKhaiThac: a.tongCayKhaiThac,
    })
  );

  /* ===============================
     3. RENDER
  =============================== */
  return (
    <div style={{ width: "100%", height: 420 }}>
      <h3 style={{ marginBottom: 12 }}>
        Hiệu quả khai thác & quy mô theo giống
      </h3>

      <ResponsiveContainer>
        <ScatterChart
          margin={{ top: 40, right: 30, bottom: 20, left: 30 }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          {/* ===== X AXIS (KHÔNG BẮT ĐẦU TỪ 0) ===== */}
          <XAxis
            type="number"
            dataKey="kgPerTree"
            name="Kg quy khô / cây khai thác"
            domain={["dataMin - 0.5", "dataMax + 0.5"]}
            tickFormatter={(v) => Number(v).toFixed(1)}
            tick={{ fill: "#e2e8f0", fontSize: 12 }}
            axisLine={{ stroke: "#94a3b8" }}
          />

          {/* ===== Y AXIS ===== */}
          <YAxis
            type="number"
            dataKey="tongCayKhaiThac"
            domain={["dataMin - 5000", "dataMax + 5000"]}
            tickFormatter={(v) =>
              `${(Number(v) / 1000).toFixed(0)}k`
            }
            tick={{ fill: "#e2e8f0", fontSize: 12 }}
            axisLine={{ stroke: "#94a3b8" }}
          />

          {/* ===== LEGEND ===== */}
          <Legend
            verticalAlign="top"
            align="center"
            iconType="circle"
            iconSize={12}
            wrapperStyle={{
              paddingBottom: 12,
              color: "#ffffff",
            }}
          />

          {/* ===== TOOLTIP ===== */}
          <Tooltip
            formatter={(value: any, name: any) => {
              if (typeof value !== "number") return value;
              if (name === "kgPerTree")
                return `${value.toFixed(2)} kg/cây`;
              return `${value.toLocaleString()} cây`;
            }}
            labelFormatter={(_, payload) => {
              const g = payload?.[0]?.payload?.giong;
              return g ? `Giống: ${g}` : "Giống";
            }}
          />

          {/* ===== MỖI GIỐNG = 1 SERIES ===== */}
          {data.map((d) => (
            <Scatter
              key={d.giong}
              name={d.giong}
              data={[d]}
              fill={GIONG_COLOR_MAP[d.giong] ?? "#4fd1c5"}
              shape={(props: any) => (
                <circle
                  cx={props.cx}
                  cy={props.cy}
                  r={16}
                  fill={props.fill}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              )}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}