import SectionHeader from "../components/SectionHeader.jsx";

const VALUES = [0.2, -0.5, 0.8, 0.3, 1, 1.2, 1.4];

export default function QcSection() {
  const points = VALUES.map((value, index) => `${10 + index * 46},${60 - value * 20}`).join(" ");
  return (
    <>
      <SectionHeader title="Quality control" description="Sysmex MCV control, last 7 runs" />
      <div className="box dots">
        <svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Control trend rising to plus 1.4 standard deviations">
          <path d="M0 20H300M0 100H300" stroke="var(--wn)" strokeDasharray="5" />
          <path d="M0 60H300" stroke="var(--mu)" />
          <polyline fill="none" stroke="var(--ac)" strokeWidth="3" points={points} />
        </svg>
        <p className="wn">Upward drift. Latest run is +1.4 SD; dashed lines mark ±2 SD.</p>
      </div>
    </>
  );
}
