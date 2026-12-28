import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function ManagementReviewSection({ state, navigate }) {
  const orders = state.data.Orders.r;
  const unpaid = state.data.Billing.r
    .filter((row) => row.at(-1) === "Pending")
    .reduce((sum, row) => sum + Number(row[2].replace(/\D/g, "")), 0);
  const actions = [
    [state.data.Inventory.r.filter((row) => row.at(-1) === "Low").length, "reagent(s) under 3 days of stock", "Inventory"],
    [state.data["Quality Register"].r.filter((row) => row.at(-1) === "Open").length, "open nonconformity", "Quality Register"],
    [state.data.EQA.r.filter((row) => row.at(-1) === "Pending").length, "EQA round(s) pending", "EQA"],
    [state.data["HMO Claims"].r.filter((row) => row.at(-1) === "Pending").length, "HMO claim(s) pending", "HMO Claims"],
    [state.data.Instruments.r.filter((row) => row.at(-1) === "Due").length, "analyser(s) due for service", "Instruments"],
  ].filter(([count]) => count > 0);
  const statuses = [...new Set(orders.map((row) => row.at(-1)))];
  return (
    <>
      <SectionHeader title="Management Review" description="What the lab director should decide this period. Built from session records." />
      <MetricCards items={[
        ["Orders", orders.length],
        ["Still open", orders.filter((row) => row.at(-1) !== "Released").length, "wn"],
        ["Unpaid", `₦${unpaid.toLocaleString()}`, "wn"],
        ["Samples held", state.data.Samples.r.filter((row) => row.at(-1) !== "Stored").length],
      ]} />
      <div className="box">
        <h2>Orders by status</h2>
        {statuses.map((status) => {
          const count = orders.filter((row) => row.at(-1) === status).length;
          return (
            <p key={status}>
              {status}: {count}
              <span style={{ display: "block", height: 10, borderRadius: 9, width: `${(count / orders.length) * 100}%`, background: "var(--ac)" }} />
            </p>
          );
        })}
      </div>
      <div className="box ai">
        <h2>For the review meeting</h2>
        <div className="row">
          {actions.map(([count, label, page]) => (
            <button key={page} onClick={() => navigate(page)}>{count} {label}</button>
          ))}
          {!actions.length && "Nothing needs a decision."}
        </div>
      </div>
    </>
  );
}
