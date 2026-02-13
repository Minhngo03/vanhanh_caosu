import { useEffect, useState, useMemo } from "react";
import Papa from "papaparse";

import KPIGrid from "../components/KPIGrid";
import VuonMap from "../components/VuonMap";
import VuonDistributionChart from "../components/VuonDistributionChart";
import VuonRankingSection from "../components/VuonRankingSection";
import GiongCaySummaryTable from "../components/GiongCaySummaryTable";
import GiongCayHieuQuaScatter from "../components/GiongCayHieuQuaScatter";
import GiongTheoVuonBar from "../components/GiongTheoVuonBar";
import VuonMonthlyPerformanceChart from "../components/VuonMonthlyPerformanceChart"; // ✅ NEW

import type { VuonMapRow } from "../components/VuonMap";

/* ================= TYPES ================= */

export type VuonFullRow = {
  ID_Vườn: string;
  Vi_tri: string;
  Giong_cay: string;
  Dien_tich_lo: string;
  So_cay_co_the_khai_thac: string;
  So_luong_cay_trong: string;
};

export type CaoMuRow = {
  ID_Lo: string;
  Quy_Kho: string;
  Ngay_cao: string;
};

type KPIFilter = {
  vuon: string;
  location: string;
  time: string;
};

/* ================= HELPERS ================= */

function parseVNNumber(x: unknown): number {
  if (!x) return 0;
  return Number(String(x).replace(/\./g, "").replace(",", ".")) || 0;
}

function getMonthSafe(dateStr?: string): string | null {
  if (!dateStr) return null;
  const parts = dateStr.split("/");
  if (parts.length !== 3) return null;
  return parts[1]; // "01".."12" hoặc "1".."12"
}

/* ================= DASHBOARD ================= */

export default function Dashboard() {
  const [vuonData, setVuonData] = useState<VuonFullRow[]>([]);
  const [caoMuData, setCaoMuData] = useState<CaoMuRow[]>([]);

  // ✅ NEW: vườn được click từ chart cột
  const [selectedVuonFromBar, setSelectedVuonFromBar] = useState<string>("");

  const [kpiFilter, setKpiFilter] = useState<KPIFilter>({
    vuon: "Tất cả",
    location: "Tất cả",
    time: "Tất cả",
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    Papa.parse<VuonFullRow>("/demo_data/Dim_vuon.csv", {
      download: true,
      header: true,
      skipEmptyLines: true,
      delimiter: ";",
      complete: (result) => {
        setVuonData(result.data || []);
      },
    });

    Papa.parse<CaoMuRow>("/demo_data/Fact_Congviec_cạo mủ.csv", {
      download: true,
      header: true,
      skipEmptyLines: true,
      delimiter: ";",
      complete: (result) => {
        setCaoMuData(result.data || []);
      },
    });
  }, []);

  /* ================= FILTER ================= */

  const filteredVuon = useMemo(() => {
    return vuonData.filter((v) => {
      if (kpiFilter.vuon !== "Tất cả" && v.ID_Vườn?.trim() !== kpiFilter.vuon)
        return false;

      if (kpiFilter.location !== "Tất cả" && v.Vi_tri !== kpiFilter.location)
        return false;

      return true;
    });
  }, [vuonData, kpiFilter]);

  const filteredCaoMu = useMemo(() => {
    return caoMuData.filter((r) => {
      if (kpiFilter.vuon !== "Tất cả" && r.ID_Lo?.trim() !== kpiFilter.vuon)
        return false;

      if (kpiFilter.time !== "Tất cả") {
        const month = getMonthSafe(r.Ngay_cao);
        if (!month) return false;
        if (month !== kpiFilter.time.padStart(2, "0")) return false;
      }

      return true;
    });
  }, [caoMuData, kpiFilter]);

  // ✅ NEW: nếu KPI đang chọn 1 vườn cụ thể, đồng bộ luôn chart tháng
  useEffect(() => {
    if (kpiFilter.vuon !== "Tất cả") {
      setSelectedVuonFromBar(kpiFilter.vuon);
    }
  }, [kpiFilter.vuon]);

  /* ================= MAP DATA ================= */

  const vuonMapData: VuonMapRow[] = useMemo(
    () =>
      filteredVuon.map((v) => ({
        ...(v as any),
        Nam_trong: (v as any).Nam_trong ?? "",
        Nam_mo_cao: (v as any).Nam_mo_cao ?? "",
        Tuoi_cao: (v as any).Tuoi_cao ?? "",
      })),
    [filteredVuon]
  );

  /* ================= RANKING DATA (TÍNH TĂNG TRƯỞNG CHUẨN) ================= */

  const rankingData = useMemo(() => {
    if (!caoMuData.length) return [];

    let currentMonth: string | null = null;

    // Nếu user chọn tháng cụ thể
    if (kpiFilter.time !== "Tất cả") {
      currentMonth = kpiFilter.time.padStart(2, "0");
    } else {
      // Nếu không chọn tháng → lấy tháng mới nhất
      const months = Array.from(
        new Set(caoMuData.map((r) => getMonthSafe(r.Ngay_cao)).filter(Boolean))
      )
        .map((m) => Number(m))
        .sort((a, b) => a - b);

      if (months.length === 0) return [];

      currentMonth = String(months[months.length - 1]).padStart(2, "0");
    }

    // Tính tháng trước
    const prevMonth = String(Math.max(1, Number(currentMonth) - 1)).padStart(
      2,
      "0"
    );

    const mapCurrent = new Map<string, number>();
    const mapPrev = new Map<string, number>();

    for (const row of caoMuData) {
      if (!row?.ID_Lo) continue;

      const month = getMonthSafe(row.Ngay_cao);
      if (!month) continue;

      const value = parseVNNumber(row.Quy_Kho);

      if (month === currentMonth) {
        mapCurrent.set(row.ID_Lo, (mapCurrent.get(row.ID_Lo) ?? 0) + value);
      }

      if (month === prevMonth) {
        mapPrev.set(row.ID_Lo, (mapPrev.get(row.ID_Lo) ?? 0) + value);
      }
    }

    return Array.from(mapCurrent.entries())
      .map(([vuon, sanLuong]) => ({
        vuon,
        sanLuong,
        thangTruoc: mapPrev.get(vuon) ?? 0,
      }))
      .filter((v) => v.sanLuong > 0);
  }, [caoMuData, kpiFilter.time]);

  /* ================= RENDER ================= */

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          textAlign: "center",
          fontSize: 30,
          fontWeight: 700,
          color: "#ffffff",
          marginBottom: 28,
        }}
      >
        Báo cáo cây trồng
      </div>

      <KPIGrid onFilterChange={setKpiFilter} />

      {/* SECTION 1 */}
      <div className="map-box">
        <div className="map-box-header">
          <span className="map-box-index">1.</span>
          <span className="map-box-title">Phân bổ vườn</span>
        </div>

        <div className="map-box-content">
          <VuonMap data={vuonMapData} />
        </div>

        <div style={{ marginTop: 24 }}>
          <VuonDistributionChart data={vuonMapData} />
        </div>

        <div style={{ marginTop: 32 }}>
          <VuonRankingSection data={rankingData} />
        </div>
      </div>

      {/* SECTION 2 */}
      <div className="map-box" style={{ marginTop: 32 }}>
        <div className="map-box-header">
          <span className="map-box-index">2.</span>
          <span className="map-box-title">Giống cây</span>
        </div>

        <div className="inner-box">
          <GiongCaySummaryTable vuonData={filteredVuon} caoMuData={filteredCaoMu} />
        </div>

        <div className="inner-box" style={{ marginTop: 28 }}>
          <GiongCayHieuQuaScatter vuonData={filteredVuon} caoMuData={filteredCaoMu} />
        </div>

        {/* ✅ Chart cột: click chọn vườn */}
        <div className="inner-box" style={{ marginTop: 28 }}>
          <GiongTheoVuonBar
            vuonData={filteredVuon}
            caoMuData={filteredCaoMu}
            onSelectVuon={(vuonId) => setSelectedVuonFromBar(vuonId)}
          />
        </div>

        {/* ✅ Chart tháng 1..12 hiện bên dưới */}
        <div className="inner-box" style={{ marginTop: 28 }}>
          {selectedVuonFromBar ? (
            <VuonMonthlyPerformanceChart
              caoMuData={caoMuData} // dùng full data để luôn thấy đủ 12 tháng
              vuonId={selectedVuonFromBar}
              title={`Hiệu suất theo tháng (T1–T12) - Vườn ${selectedVuonFromBar}`}
            />
          ) : (
            <div style={{ color: "#94a3b8" }}>
              Hãy click vào một cột (vườn) bên trên để xem hiệu suất theo tháng.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
