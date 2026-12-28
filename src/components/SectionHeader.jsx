export default function SectionHeader({ icon, title, description }) {
  return (
    <div className="section-heading">
      {icon && <span className="tile" aria-hidden="true">{icon}</span>}
      <div>
        <h1>{title}</h1>
        {description && <div className="mu">{description}</div>}
      </div>
    </div>
  );
}
