import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* ===== FIX ICON ===== */
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ===== TYPE ===== */
export type VuonMapRow = {
  ID_Vườn: string;
  Giong_cay: string;
  Trang_thai: string;
  Nam_trong: string;
  Nam_mo_cao: string;
  Tuoi_cao: string;
  Dien_tich_lo: string;
  Latitude: string;
  Longitude: string;
  So_luong_cay_trong: string;
  Mat_do_cay_trong: string;
  Tuyen_xe: string;
  Xe_phu_trach: string;
  So_cay_co_the_khai_thac: string;
  Vi_tri: string;
};

/* ===== HELPERS ===== */
const parseCoord = (v: any) =>
  Number(String(v).replace(",", ".").trim());

const parseVNNumber = (val: any): number => {
  if (val === null || val === undefined || val === "") return 0;
  return Number(String(val).replace(/\./g, "").replace(",", ".")) || 0;
};

/* ===== COMPONENT ===== */
export default function VuonMap({ data }: { data: VuonMapRow[] }) {
  console.log("VuonMap rows:", data.length);

  return (
    <MapContainer
      center={[11.8, 106.8]}
      zoom={8}
      style={{ height: 420, width: "100%", borderRadius: 16 }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {data.map((v, i) => {
        const lat = parseCoord(v.Latitude);
        const lng = parseCoord(v.Longitude);

        if (isNaN(lat) || isNaN(lng)) {
          console.warn("❌ Invalid coord row", i, v);
          return null;
        }

        const dienTich = parseVNNumber(v.Dien_tich_lo);
        const soCay = parseVNNumber(v.So_luong_cay_trong);
        const matDo = parseVNNumber(v.Mat_do_cay_trong);
        const cayKhaiThac = parseVNNumber(v.So_cay_co_the_khai_thac);

        return (
          <Marker key={i} position={[lat, lng]}>
            <Popup maxWidth={320}>
              <div style={{ lineHeight: 1.6, fontSize: 13 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 15,
                    marginBottom: 6,
                  }}
                >
                  Vườn {v.ID_Vườn}
                </div>

                <div><b>Vị trí:</b> {v.Vi_tri}</div>
                <div><b>Giống cây:</b> {v.Giong_cay}</div>
                <div><b>Trạng thái:</b> {v.Trang_thai}</div>

                <hr />

                <div><b>Năm trồng:</b> {v.Nam_trong}</div>
                <div><b>Năm mở cạo:</b> {v.Nam_mo_cao}</div>
                <div><b>Tuổi cây:</b> {v.Tuoi_cao}</div>

                <hr />

                <div>
                  <b>Diện tích:</b>{" "}
                  {dienTich > 0 ? `${dienTich.toFixed(2)} ha` : "Chưa xác định"}
                </div>

                <div>
                  <b>Số cây:</b>{" "}
                  {soCay > 0 ? soCay.toLocaleString() : "Chưa xác định"}
                </div>

                <div>
                  <b>Mật độ cây:</b>{" "}
                  {matDo > 0 ? matDo : "Chưa xác định"}
                </div>

                <div>
                  <b>Số cây có thể khai thác:</b>{" "}
                  {cayKhaiThac > 0
                    ? cayKhaiThac.toLocaleString()
                    : "Chưa xác định"}
                </div>

                <hr />

                <div><b>Tuyến xe:</b> {v.Tuyen_xe}</div>
                <div><b>Xe phụ trách:</b> {v.Xe_phu_trach}</div>

                <hr />

                <div style={{ fontSize: 12, opacity: 0.7 }}>
                  ({v.Latitude}, {v.Longitude})
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
