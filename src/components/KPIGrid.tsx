import { useEffect, useState, useMemo } from "react";
import Papa from "papaparse";
import KPICard from "./KPICard";

/* ================= TYPES ================= */

type VuonRow = {
  ID_Vườn: string;
  Dien_tich_lo: string;
  So_luong_cay_trong: string;
  So_cay_co_the_khai_thac: string;
  Vi_tri: string;
};

type CaoMuRow = {
  ID_Lo: string;
  Quy_Kho: string;
};

type TimeRow = {
  Thang: string;
};

type KPIGridProps = {
  onFilterChange?: (filter: {
    vuon: string;
    location: string;
    time: string;
  }) => void;
};

/* ================= HELPERS ================= */

const parseVNNumber = (val: any): number => {
  if (!val) return 0;
  return Number(String(val).replace(/\./g, "").replace(",", ".")) || 0;
};

/* ================= COMPONENT ================= */

export default function KPIGrid({ onFilterChange }: KPIGridProps) {
  /* ===== FILTER STATE ===== */
  const [selectedTime, setSelectedTime] = useState("Tất cả");
  const [selectedVuon, setSelectedVuon] = useState("Tất cả");
  const [selectedLocation, setSelectedLocation] = useState("Tất cả");

  /* ===== DATA ===== */
  const [vuonData, setVuonData] = useState<VuonRow[]>([]);
  const [caoMuData, setCaoMuData] = useState<CaoMuRow[]>([]);
  const [timeData, setTimeData] = useState<TimeRow[]>([]);

  /* ================= LOAD CSV ================= */

  useEffect(() => {
    Promise.all([
      fetch("/demo_data/Dim_vuon.csv").then((r) => r.text()),
      fetch("/demo_data/Fact_Congviec_cạo mủ.csv").then((r) => r.text()),
      fetch("/demo_data/Dim_time.csv").then((r) => r.text()),
    ]).then(([vuonCSV, caoMuCSV, timeCSV]) => {
      setVuonData(
        Papa.parse<VuonRow>(vuonCSV, {
          header: true,
          skipEmptyLines: true,
          delimiter: ";",
        }).data || []
      );

      setCaoMuData(
        Papa.parse<CaoMuRow>(caoMuCSV, {
          header: true,
          skipEmptyLines: true,
          delimiter: ";",
        }).data || []
      );

      setTimeData(
        Papa.parse<TimeRow>(timeCSV, {
          header: true,
          skipEmptyLines: true,
          delimiter: ";",
        }).data || []
      );
    });
  }, []);

  /* ================= FILTERED DATA ================= */

  const filteredVuon = useMemo(() => {
    return vuonData.filter((v) => {
      const matchVuon =
        selectedVuon === "Tất cả" ||
        v.ID_Vườn === selectedVuon;

      const matchLocation =
        selectedLocation === "Tất cả" ||
        v.Vi_tri === selectedLocation;

      return matchVuon && matchLocation;
    });
  }, [vuonData, selectedVuon, selectedLocation]);

  /* ================= KPI CALC ================= */

  const kpiValues = useMemo(() => {
    const soVuon = filteredVuon.length;

    const tongDienTich = filteredVuon.reduce(
      (s, v) => s + parseVNNumber(v.Dien_tich_lo),
      0
    );

    const tongSoCay = filteredVuon.reduce(
      (s, v) => s + parseVNNumber(v.So_luong_cay_trong),
      0
    );

    const tongCayKhaiThac = filteredVuon.reduce(
      (s, v) => s + parseVNNumber(v.So_cay_co_the_khai_thac),
      0
    );

    const tyLeKhaiThac =
      tongSoCay > 0
        ? tongCayKhaiThac / tongSoCay
        : 0;

    const tongSanLuong = caoMuData.reduce(
      (s, r) => s + parseVNNumber(r.Quy_Kho),
      0
    );

    const sanLuongTrenHa =
      tongDienTich > 0
        ? tongSanLuong / tongDienTich
        : 0;

    return {
      soVuon,
      tongDienTich,
      tongSoCay,
      tyLeKhaiThac,
      sanLuongTrenHa,
    };
  }, [filteredVuon, caoMuData]);

  /* ================= FIRE FILTER UP ================= */

  useEffect(() => {
    if (!onFilterChange) return;

    onFilterChange({
      vuon: selectedVuon,
      location: selectedLocation,
      time: selectedTime,
    });
  }, [selectedVuon, selectedLocation, selectedTime, onFilterChange]);

  /* ================= OPTIONS ================= */

  const vuonOptions = useMemo(
    () => [
      "Tất cả",
      ...Array.from(
        new Set(vuonData.map((v) => v.ID_Vườn))
      ),
    ],
    [vuonData]
  );

  const locationOptions = useMemo(
    () => [
      "Tất cả",
      ...Array.from(
        new Set(
          vuonData
            .map((v) => v.Vi_tri)
            .filter(Boolean)
        )
      ),
    ],
    [vuonData]
  );

  const timeOptions = useMemo(
    () => [
      "Tất cả",
      ...Array.from(
        new Set(timeData.map((t) => t.Thang))
      ),
    ],
    [timeData]
  );

  /* ================= RENDER ================= */

  return (
    <>
      {/* FILTER BAR */}
      <div className="filter-bar">
        <div className="filter-item">
          <label>Thời gian</label>
          <select
            value={selectedTime}
            onChange={(e) =>
              setSelectedTime(e.target.value)
            }
          >
            {timeOptions.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label>Vườn</label>
          <select
            value={selectedVuon}
            onChange={(e) =>
              setSelectedVuon(e.target.value)
            }
          >
            {vuonOptions.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label>Vị trí</label>
          <select
            value={selectedLocation}
            onChange={(e) =>
              setSelectedLocation(e.target.value)
            }
          >
            {locationOptions.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="kpi-grid">
        <KPICard
          title="Số lượng vườn"
          value={kpiValues.soVuon}
          subtitle="Tổng số vườn"
        />

        <KPICard
          title="Tổng diện tích"
          value={`${kpiValues.tongDienTich.toFixed(
            2
          )} ha`}
          subtitle="Tổng diện tích canh tác"
        />

        <KPICard
          title="Tổng số lượng cây"
          value={kpiValues.tongSoCay.toLocaleString()}
          subtitle="Tổng số cây"
        />

        <KPICard
          title="Tỷ lệ khai thác"
          value={`${(
            kpiValues.tyLeKhaiThac * 100
          ).toFixed(1)} %`}
          subtitle="Cây khai thác / tổng cây"
        />

        <KPICard
          title="Sản lượng / diện tích"
          value={`${Math.round(
            kpiValues.sanLuongTrenHa
          ).toLocaleString()} kg / ha`}
          subtitle="Bình quân hiện trạng"
        />
      </div>
    </>
  );
}
