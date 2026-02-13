export default function Sidebar() {
  const menu = ["Tổng quan", "Vườn", "Sản lượng", "Nhân công", "Báo cáo"];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Vận hành Cao Su</div>

      <nav className="sidebar-menu">
        {menu.map((m) => (
          <div
            key={m}
            className={`sidebar-item ${m === "Tổng quan" ? "active" : ""}`}
          >
            {m}
          </div>
        ))}
      </nav>
    </aside>
  );
}