import { useMemo, useState } from "react";
import DataTable from "../components/DataTable.jsx";
import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function BillingSection({ state, dispatch }) {
  const [filter, setFilter] = useState("All");
  const invoices = state.data.Billing.r;
  const total = invoices.reduce((sum, row) => sum + Number(row[2].replace(/\D/g, "")), 0);
  const paid = invoices
    .filter((row) => row.at(-1) === "Paid")
    .reduce((sum, row) => sum + Number(row[2].replace(/\D/g, "")), 0);
  const rows = useMemo(
    () => invoices
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => filter === "All" || row.at(-1) === filter)
      .map(({ row, index }) => (
        <tr key={`${row[0]}-${index}`}>
          <td>{row[0]}</td><td>{row[1]}</td><td>{row[2]}</td><td>{row[3]}</td>
          <td><span className={`c ${row.at(-1) === "Paid" ? "ok" : "wn"}`}>{row.at(-1)}</span></td>
          <td>
            {row.at(-1) === "Pending" && row[3] === "HMO" ? (
              <button className="p" onClick={() => dispatch({ type: "claim-invoice", index })}>Send to claims</button>
            ) : row.at(-1) === "Pending" ? (
              <div className="row">
                {["Cash", "Transfer", "POS"].map((method) => (
                  <button key={method} onClick={() => dispatch({ type: "pay-invoice", index, method })}>
                    {method}
                  </button>
                ))}
              </div>
            ) : null}
          </td>
        </tr>
      )),
    [invoices, filter, dispatch],
  );

  return (
    <>
      <SectionHeader title="Billing" description="Invoices created by orders. Collect payment, or send HMO invoices to claims." />
      <MetricCards items={[
        ["Billed", `₦${total.toLocaleString()}`],
        ["Collected", `₦${paid.toLocaleString()}`, "ok"],
        ["Outstanding", `₦${(total - paid).toLocaleString()}`, "wn"],
      ]} />
      <div className="row">
        {["All", "Pending", "Paid", "Claimed"].map((status) => (
          <button className={filter === status ? "p" : ""} key={status} onClick={() => setFilter(status)}>
            {status}
          </button>
        ))}
      </div>
      <div className="box">
        <DataTable headings={["Invoice", "Patient", "Amount", "Method", "Status", "Action"]} rows={rows} />
      </div>
    </>
  );
}
