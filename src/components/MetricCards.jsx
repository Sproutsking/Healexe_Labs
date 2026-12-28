export default function MetricCards({ items }) {
  return (
    <div className="k">
      {items.map(([label, value, tone = ""]) => (
        <div key={label}>
          <small>{label}</small>
          <div className={`n ${tone}`}>{value}</div>
        </div>
      ))}
    </div>
  );
}
