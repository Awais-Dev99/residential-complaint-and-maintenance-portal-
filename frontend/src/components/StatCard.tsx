type Props = { label: string; value: number; tone: string; icon: string };

export default function StatCard({ label, value, tone, icon }: Props) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div><p>{label}</p><strong>{value}</strong></div>
    </div>
  );
}
