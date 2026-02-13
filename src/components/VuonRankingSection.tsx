import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts";

type Props = {
  data: {
    vuon: string;
    sanLuong: number;
    thangTruoc: number;
  }[];
};

const KPI_TARGET = 7000;

export default function VuonRankingSection({ data }: Props) {
  /* ================= DATA PROCESSING ================= */

  const { top5, displayData } = useMemo(() => {
    if (!data || data.length === 0) {
      return { top5: [], displayData: [] };
    }

    const active = data.filter(
      (v) => Number(v?.sanLuong ?? 0) > 0
    );

    const sorted = [...active].sort(
      (a, b) =>
        Number(b?.sanLuong ?? 0) -
        Number(a?.sanLuong ?? 0)
    );

    const ranked = sorted.map((item, index) => {
      const sanLuong = Number(item?.sanLuong ?? 0);
      const thangTruoc = Number(item?.thangTruoc ?? 0);

      const kpi =
        KPI_TARGET > 0
          ? (sanLuong / KPI_TARGET) * 100
          : 0;

      const growth =
        thangTruoc > 0
          ? ((sanLuong - thangTruoc) /
              thangTruoc) *
            100
          : 0;

      return {
        vuon: item.vuon,
        sanLuong,
        thangTruoc,
        rank: index + 1,
        kpi,
        growth,
      };
    });

    const top5 = ranked.slice(0, 5);
    const bottom3 = ranked.slice(-3);

    const displayData =
      ranked.length > 8
        ? [...top5, { separator: true }, ...bottom3]
        : ranked;

    return { top5, displayData };
  }, [data]);

  /* ================= KPI COLOR ================= */

  const getKPIColor = (kpi: number) => {
    if (kpi >= 110) return "#22c55e";
    if (kpi >= 95) return "#4ade80";
    if (kpi >= 85) return "#facc15";
    return "#ef4444";
  };

  /* ================= RENDER RANK ================= */

  const renderRank = (rank: number) => {
    if (rank === 1)
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 18 }}>🥇</span>
          <span style={{ fontWeight: 600 }}>1</span>
        </div>
      );

    if (rank === 2)
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 18 }}>🥈</span>
          <span style={{ fontWeight: 600 }}>2</span>
        </div>
      );

    if (rank === 3)
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 18 }}>🥉</span>
          <span style={{ fontWeight: 600 }}>3</span>
        </div>
      );

    return <span style={{ fontWeight: 600 }}>{rank}</span>;
  };

  /* ================= RENDER ================= */

  return (
    <div
      style={{
        marginTop: 40,
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr",
        gap: 30,
      }}
    >
      {/* ================= LEFT: CHART ================= */}

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 16,
        }}
      >
        <h3>Top 5 vườn sản lượng cao nhất</h3>

        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={top5}>
              <CartesianGrid
                vertical={false}
                stroke="rgba(255,255,255,0.06)"
              />

              <XAxis
                dataKey="vuon"
                tick={{ fill: "#cbd5e1" }}
              />

              <YAxis tick={{ fill: "#cbd5e1" }} />

              <Tooltip
                cursor={false}
                formatter={(v: any) =>
                  `${Number(v ?? 0).toLocaleString()} kg`
                }
              />

              <Bar
                dataKey="sanLuong"
                fill="#4fd1c5"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ================= RIGHT: TABLE ================= */}

      <div
        style={{
          background: "#1e293b",
          padding: 20,
          borderRadius: 16,
        }}
      >
        <h3>Ranking vườn theo sản lượng</h3>

        {displayData.length === 0 ? (
          <div style={{ opacity: 0.6, marginTop: 20 }}>
            Không có dữ liệu
          </div>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 10,
            }}
          >
            <thead>
              <tr style={{ opacity: 0.7 }}>
                <th align="left">Rank</th>
                <th align="left">Vườn</th>
                <th align="right">Sản lượng</th>
                <th align="right">% KPI</th>
                <th align="right">Tăng trưởng</th>
              </tr>
            </thead>

            <tbody>
              {displayData.map((item: any, idx) => {
                if (item.separator) {
                  return (
                    <tr key={`sep-${idx}`}>
                      <td
                        colSpan={5}
                        style={{
                          textAlign: "center",
                          padding: "10px 0",
                          opacity: 0.4,
                        }}
                      >
                        ...
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={item.vuon}>
                    <td>{renderRank(item.rank)}</td>

                    <td>{item.vuon}</td>

                    <td align="right">
                      {item.sanLuong.toLocaleString()} kg
                    </td>

                    <td
                      align="right"
                      style={{
                        color: getKPIColor(item.kpi),
                        fontWeight: 600,
                      }}
                    >
                      {item.kpi.toFixed(1)}%
                    </td>

                    <td
                      align="right"
                      style={{
                        color:
                          item.growth >= 0
                            ? "#22c55e"
                            : "#ef4444",
                        fontWeight: 500,
                      }}
                    >
                      {item.growth >= 0
                        ? "↑"
                        : "↓"}{" "}
                      {Math.abs(
                        item.growth
                      ).toFixed(1)}
                      %
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}