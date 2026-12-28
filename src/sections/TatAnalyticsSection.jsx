import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

const STAGES = [
  ["Request to collection", 12],
  ["Receipt to result", 42],
  ["Result to authorisation", 18],
];

export default function TatAnalyticsSection({ state }) {
  const openQuality = state.data["Quality Register"].r.filter((row) => row.at(-1) === "Open").length;
  return (
    <>
      <SectionHeader title="TAT Analytics" description="Example turnaround figures for this session." />
      <MetricCards items={[
        ["Median TAT", "38 min"],
        ["On target", "97%", "ok"],
        ["Rejection rate", "1.2%"],
        ["Open nonconformities", openQuality, "wn"],
      ]} />
      <div className="box">
        <h2>Median minutes by stage</h2>
        {STAGES.map(([name, value]) => (
          <p key={name}>
            {name}: {value}
            <span style={{ display: "block", height: 10, borderRadius: 9, width: `${value * 2}%`, background: "linear-gradient(90deg,#7c3aed,#c026d3)" }} />
          </p>
        ))}
      </div>
    </>
  );
}
