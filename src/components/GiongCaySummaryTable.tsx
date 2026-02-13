/* ===============================
   GIONG CAY SUMMARY TABLE
=============================== */

/* ===== DIM VƯỜN ===== */
export type VuonRow = {
  ID_Vườn: string;
  Giong_cay: string;
  Dien_tich_lo: string;
  So_cay_co_the_khai_thac: string;
};

/* ===== FACT CẠO MỦ ===== */
export type CaoMuRow = {
  ID_Lo: string;      // = ID_Vườn
  Quy_Kho: string;   // đúng tên cột CSV
};

/* ===== PARSE NUMBER (VN FORMAT) ===== */
const parseVNNumber = (val: any): number => {
  if (!val) return 0;
  return Number(String(val).replace(/\./g, "").replace(",", ".")) || 0;
};

/* ===== ROW DATA ===== */
type RowData = {
  giong: string;
  so_vuon: number;
  tong_dt: number;
  san_luong: number;
  so_cay: number;
  kg_quy_kho_moi_cay: number;
  ty_trong: number;
  dt_tb: number;
};

export default function GiongCaySummaryTable({
  vuonData,
  caoMuData,
}: {
  vuonData: VuonRow[];
  caoMuData: CaoMuRow[];
}) {
  /* ===============================
     GROUP DIM VƯỜN THEO GIỐNG
  =============================== */
  const grouped = vuonData.reduce<
    Record<
      string,
      {
        giong: string;
        vuon: Set<string>;
        dien_tich: number;
        so_cay: number;
      }
    >
  >((acc, v) => {
    const giong = v.Giong_cay?.trim() || "Không xác định";

    if (!acc[giong]) {
      acc[giong] = {
        giong,
        vuon: new Set<string>(),
        dien_tich: 0,
        so_cay: 0,
      };
    }

    acc[giong].vuon.add(v.ID_Vườn.trim());
    acc[giong].dien_tich += parseVNNumber(v.Dien_tich_lo);
    acc[giong].so_cay += parseVNNumber(v.So_cay_co_the_khai_thac);

    return acc;
  }, {});

  /* ===============================
     MAP ID_VƯỜN → GIỐNG
  =============================== */
  const vuonToGiong = vuonData.reduce<Record<string, string>>((acc, v) => {
    acc[v.ID_Vườn.trim()] = v.Giong_cay?.trim();
    return acc;
  }, {});

  /* ===============================
     GROUP SẢN LƯỢNG THEO GIỐNG
  =============================== */
  const sanLuongByGiong = caoMuData.reduce<Record<string, number>>(
    (acc, r) => {
      const idLo = r.ID_Lo?.trim();
      const giong = vuonToGiong[idLo];
      if (!giong) return acc;

      acc[giong] =
        (acc[giong] || 0) + parseVNNumber(r.Quy_Kho);

      return acc;
    },
    {}
  );

  /* ===============================
     TOTAL AREA
  =============================== */
  const totalArea = Object.values(grouped).reduce(
    (sum, g) => sum + g.dien_tich,
    0
  );

  /* ===============================
     BUILD TABLE ROWS
  =============================== */
  const rows: RowData[] = Object.values(grouped)
    .map((g) => {
      const sanLuong = Math.round(sanLuongByGiong[g.giong] || 0);
      const soCay = Math.round(g.so_cay);

      return {
        giong: g.giong,
        so_vuon: g.vuon.size,
        tong_dt: Math.round(g.dien_tich),
        san_luong: sanLuong,
        so_cay: soCay,
        kg_quy_kho_moi_cay: soCay
          ? Math.round((sanLuong / soCay) * 1000) / 1000
          : 0,
        ty_trong: totalArea
          ? Math.round((g.dien_tich / totalArea) * 100)
          : 0,
        dt_tb: g.vuon.size
          ? Math.round(g.dien_tich / g.vuon.size)
          : 0,
      };
    })
    .sort((a, b) => b.san_luong - a.san_luong);

  /* ===============================
     RENDER
  =============================== */
  return (
    <div className="table-sub-box">
      <table className="data-table">
        <thead>
          <tr>
            <th>Giống cây</th>
            <th>Số vườn</th>
            <th>Tổng DT (ha)</th>
            <th>Sản lượng (quy khô)</th>
            <th>Số cây khai thác</th>
            <th>Kg quy khô / cây</th>
            <th>% DT</th>
            <th>DT TB / vườn</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((r, idx) => (
            <tr key={r.giong} className={idx === 0 ? "row-highlight" : ""}>
              <td>{r.giong}</td>
              <td>{r.so_vuon}</td>
              <td>{r.tong_dt.toLocaleString()}</td>
              <td>{r.san_luong.toLocaleString()}</td>
              <td>{r.so_cay.toLocaleString()}</td>
              <td>{r.kg_quy_kho_moi_cay}</td>
              <td>{r.ty_trong}%</td>
              <td>{r.dt_tb}</td>
            </tr>
          ))}
        </tbody>

        <tfoot>
          <tr>
            <td><strong>Tổng</strong></td>
            <td>{rows.reduce((s, r) => s + r.so_vuon, 0)}</td>
            <td>{rows.reduce((s, r) => s + r.tong_dt, 0).toLocaleString()}</td>
            <td>{rows.reduce((s, r) => s + r.san_luong, 0).toLocaleString()}</td>
            <td>{rows.reduce((s, r) => s + r.so_cay, 0).toLocaleString()}</td>
            <td>-</td>
            <td>100%</td>
            <td>-</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}