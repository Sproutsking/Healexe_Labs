import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function DashboardSection({ state, navigate, dispatch }) {
  const orders = state.data.Orders.r;
  const samples = state.data.Samples.r;
  const openOrders = orders.filter((row) => row.at(-1) !== "Released");
  const lowStock = state.data.Inventory.r.filter((row) => row.at(-1) === "Low");
  const unpaid = state.data.Billing.r
    .filter((row) => row.at(-1) === "Pending")
    .reduce((sum, row) => sum + Number(row[2].replace(/\D/g, "")), 0);
  const flow = [
    ["Ordered", orders.filter((row) => row.at(-1) === "Pending").length, "Orders"],
    ["Collected", samples.filter((row) => row.at(-1) === "Collected").length, "Samples"],
    ["In the lab", samples.filter((row) => row.at(-1) === "Received").length, "Samples"],
    ["In review", orders.filter((row) => ["In review", "Critical"].includes(row.at(-1))).length, "Results"],
    ["Released", orders.filter((row) => row.at(-1) === "Released").length, "Orders"],
  ];

  return (
    <>
      <SectionHeader
        title="Command center"
        description={`${new Date().toLocaleDateString(undefined, {
          weekday: "long",
          day: "numeric",
          month: "long",
        })} · ${state.branch}`}
      />
      {!state.readBackBy && (
        <section className="alarm" aria-label="Critical result">
          <div className="bar">
            <span>Critical potassium, call-back required</span>
            <span>STAT</span>
          </div>
          <div className="body">
            <div><div className="val">6.8</div>mmol/L, high</div>
            <div className="who">
              <h2>Ifeoma Nwosu, 34 F</h2>
              <small>ORD-1841, Ward 3B, Dr. Bello</small>
              <div className="gauge"><i /></div>
              <small>Reference 3.5 to 5.1. Previous 4.4.</small>
            </div>
            <div>
              <small>Time left to notify</small>
              <div>17:20</div>
              <small>Ward not yet called</small>
            </div>
            <button className="p" onClick={() => navigate("Critical Results")}>
              Record call-back
            </button>
          </div>
        </section>
      )}
      <MetricCards items={[
        ["Open orders", openOrders.length],
        ["STAT open", openOrders.filter((row) => row[3] === "STAT").length, "cr"],
        ["To authorise", state.resultReleased ? 0 : 1, "wn"],
        ["Unpaid", `₦${unpaid.toLocaleString()}`, "wn"],
        ["Low stock", lowStock.length, "cr"],
      ]} />
      <div className="box dots">
        <h2>Sample flow</h2>
        <div className="flow">
          {flow.map(([label, count, page], index) => (
            <div className="flow-step" key={label}>
              <button className="stage" onClick={() => navigate(page)}>
                <small>{label}</small>
                <b>{count}</b>
              </button>
              {index < flow.length - 1 && <i className="arw" />}
            </div>
          ))}
        </div>
      </div>
      <div className="dsplit">
        <div className="box">
          <h2>Turnaround, most urgent first</h2>
          {openOrders.slice(0, 7).map((row) => (
            <div className="wl" key={row[0]}>
              <div><b>{row[1]}</b><small>{row[0]} · {row[2]}</small></div>
              <span className={`c ${row[3] === "STAT" ? "cr" : "ok"}`}>{row[3]}</span>
              <button onClick={() => navigate("Orders")}>{row.at(-1)}</button>
            </div>
          ))}
        </div>
        <div>
          <div className="box ai">
            <h2>Do next</h2>
            {!state.readBackBy && <button onClick={() => navigate("Critical Results")}>Call back the critical potassium result</button>}
            {!state.resultReleased && <button onClick={() => navigate("Results")}>Authorise the full blood count</button>}
            {!!lowStock.length && <button onClick={() => navigate("Inventory")}>{lowStock.length} reagent(s) under 3 days of stock</button>}
            {unpaid > 0 && <button onClick={() => navigate("Billing")}>₦{unpaid.toLocaleString()} unpaid</button>}
          </div>
          <div className="box">
            <h2>Analysers</h2>
            {state.data.Instruments.r.map((row) => (
              <div className="wl" key={row[0]}>
                <div><b>{row[0]}</b><small>{row[1]} · last QC {row[3]}</small></div>
                <span className={`c ${row.at(-1) === "Active" ? "ok" : "wn"}`}>{row.at(-1)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="row">
        <button className="p" onClick={() => navigate("Patients")}>Register patient</button>
        <button onClick={() => navigate("Orders")}>Create order</button>
        <button onClick={() => dispatch({ type: "navigate", page: "Samples" })}>Track samples</button>
      </div>
    </>
  );
}
