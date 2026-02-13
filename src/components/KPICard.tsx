type Props = {
  title: string;
  value: string | number;
  subtitle?: string;
};

export default function KPICard({ title, value, subtitle }: Props) {
  return (
    <div className="kpi-card">
      <div className="kpi-card-border" />
      <div className="kpi-card-content">
        <div className="kpi-title">{title}</div>
        <div className="kpi-value">{value}</div>
        <div className="kpi-subtitle">{subtitle ?? "\u00A0"}</div>
      </div>
    </div>
  );
}