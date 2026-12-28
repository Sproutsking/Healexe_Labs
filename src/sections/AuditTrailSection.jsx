import DataTable from "../components/DataTable.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function AuditTrailSection({ state }) {
  const rows = state.audit.map(([time, action], index) => (
    <tr key={`${time}-${index}`}><td>{time}</td><td>{action}</td></tr>
  ));
  return (
    <>
      <SectionHeader title="Audit trail" description="Actions taken in this session." />
      <div className="box"><DataTable headings={["Time", "Action"]} rows={rows} /></div>
    </>
  );
}
