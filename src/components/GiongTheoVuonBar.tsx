import { useMemo, useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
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

type Row = {
  vuon: string;
  kgPerTree: number;
};

/* ===== PARSE SỐ VN ===== */
function parseVNNumber(x: unknown): number {
  if (x == null) return 0;
  const s = String(x).trim();
  if (!s) return 0;
  return Number(s.replace(/\./g, "").replace(",", ".")) || 0;
}

export default function GiongTheoVuonBar({
  vuonData,
  caoMuData,
  onSelectVuon, // 👈 optional: báo ra ngoài khi click cột
}: {
  vuonData: VuonFullRow[];
  caoMuData: CaoMuRow[];
  onSelectVuon?: (vuonId: string) => void;
}) {
  /* ===============================
     DANH SÁCH GIỐNG
  =============================== */
  const giongList = useMemo(
    () =>
      Array.from(
        new Set(vuonData.map((v) => v.Giong_cay?.trim()).filter(Boolean))
      ),
    [vuonData]
  );

  const [selectedGiong, setSelectedGiong] = useState<string>("");
  const [selectedVuon, setSelectedVuon] = useState<string>(""); // 👈 vườn đang được chọn (click cột)

  useEffect(() => {
    if (giongList.length > 0) {
      setSelectedGiong(giongList[0]);
      setSelectedVuon(""); // reset khi đổi giống
    }
  }, [giongList]);

  /* ===============================
     TÍNH DATA
  =============================== */
  const data: Row[] = useMemo(() => {
    if (!selectedGiong) return [];

    const quyKhoByVuon = new Map<string, number>();

    for (const r of caoMuData) {
      const id = r.ID_Lo?.trim();
      if (!id) continue;
      const qk = parseVNNumber(r.Quy_Kho);
      quyKhoByVuon.set(id, (quyKhoByVuon.get(id) ?? 0) + qk);
    }

    const rows: Row[] = [];

    for (const v of vuonData) {
      if (v.Giong_cay?.trim() !== selectedGiong) continue;

      const id = v.ID_Vườn?.trim();
      if (!id) continue;

      const quyKho = quyKhoByVuon.get(id) ?? 0;
      const soCay = parseVNNumber(v.So_cay_co_the_khai_thac);

      rows.push({
        vuon: id,
        kgPerTree: soCay > 0 ? quyKho / soCay : 0,
      });
    }

    return rows.sort((a, b) => b.kgPerTree - a.kgPerTree);
  }, [selectedGiong, vuonData, caoMuData]);

  const avg =
    data.reduce((s, d) => s + d.kgPerTree, 0) / (data.length || 1);

  /* ===============================
     HANDLERS
  =============================== */
  const handleBarClick = (payload: any) => {
    // payload?.vuon là ID vườn (Row)
    const vuonId = payload?.vuon;
    if (!vuonId) return;

    setSelectedVuon(vuonId);
    onSelectVuon?.(vuonId);
  };

  /* ===============================
     RENDER
  =============================== */
  return (
    <div style={{ marginTop: 40 }}>
      <h3>Hiệu quả vườn theo giống</h3>

      {/* ===== BUTTON GIỐNG ===== */}
      <div style={{ marginBottom: 16 }}>
        {giongList.map((g) => (
          <button
            key={g}
            onClick={() => {
              setSelectedGiong(g);
              setSelectedVuon(""); // reset khi đổi giống
            }}
            style={{
              marginRight: 8,
              marginBottom: 8,
              padding: "6px 12px",
              background: g === selectedGiong ? "#4fd1c5" : "#334155",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            {g}
          </button>
        ))}
      </div>

      {/* ===== CHART ===== */}
      <div style={{ width: "100%", height: 420 }}>
        <ResponsiveContainer>
          <BarChart
            data={data}
            margin={{ top: 30, right: 60, left: 20, bottom: 10 }}
          >
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />

            <XAxis
              dataKey="vuon"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#cbd5e1" }}
            />

            <YAxis
              domain={["dataMin - 0.5", "dataMax + 0.5"]}
              tickFormatter={(v) => Number(v).toFixed(1)}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#cbd5e1" }}
              tickCount={6}
            />

            <Tooltip
              cursor={false}
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "none",
                color: "#fff",
              }}
              labelStyle={{ color: "#fff" }}
              formatter={(value: any) => `${Number(value).toFixed(2)} kg/cây`}
            />

            {/* ===== ĐƯỜNG TRUNG BÌNH + LABEL BÊN PHẢI ===== */}
            <ReferenceLine
              y={avg}
              stroke="rgba(250,204,21,0.9)"
              strokeDasharray="6 6"
              strokeWidth={1.5}
              label={(props: any) => {
                const { viewBox } = props;
                // recharts trả viewBox dạng { x, y, width, height }
                const x = viewBox?.x ?? 0;
                const y = viewBox?.y ?? 0;
                const w = viewBox?.width ?? 0;

                return (
                  <text
                    x={x + w - 4} // sát mép phải chart
                    y={y - 6}
                    textAnchor="end"
                    fill="rgba(250,204,21,1)"
                    fontSize={13}
                    fontWeight={700}
                  >
                    {avg.toFixed(2)}
                  </text>
                );
              }}
            />

            {/* ===== CỘT + LABEL + CLICK ===== */}
            <Bar
              dataKey="kgPerTree"
              fill="#4fd1c5"
              radius={[6, 6, 0, 0]}
              onClick={handleBarClick}
              // highlight cột đang chọn (tuỳ chọn)
              stroke={undefined}
              label={(props: any) => {
                const { x, y, width, value } = props;

                return (
                  <text
                    x={x + width / 2}
                    y={y - 8}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={12}
                    fontWeight={600}
                  >
                    {Number(value).toFixed(2)}
                  </text>
                );
              }}
            />

            {/* Gợi ý: nếu muốn nhìn thấy đang chọn vườn nào */}
            {selectedVuon ? (
              <text
                x={20}
                y={18}
                fill="#cbd5e1"
                fontSize={12}
                fontWeight={600}
              >
                Đang chọn vườn: {selectedVuon}
              </text>
            ) : null}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}