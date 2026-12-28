import { useMemo, useState } from "react";
import DataTable from "../components/DataTable.jsx";
import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function PatientsSection({ state, dispatch, navigate }) {
  const [form, setForm] = useState({ name: "", ageSex: "", phone: "", hmo: "" });
  const [query, setQuery] = useState("");
  const patients = state.data.Patients.r;
  const selected = patients[state.selectedPatient] ?? patients[0];
  const history = state.data.Orders.r.filter((row) => row[1] === selected?.[0]);
  const filtered = useMemo(
    () => patients
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => row.join(" ").toLowerCase().includes(query.toLowerCase())),
    [patients, query],
  );

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) return;
    dispatch({ type: "register-patient", ...form });
    setForm({ name: "", ageSex: "", phone: "", hmo: "" });
  }

  return (
    <>
      <SectionHeader title="Patients" description={`${patients.length} registered`} />
      <form className="box dots" onSubmit={submit}>
        <div className="row">
          {[
            ["name", "Full name"],
            ["ageSex", "Age/Sex, e.g. 34 F"],
            ["phone", "Phone"],
            ["hmo", "HMO or Self-pay"],
          ].map(([field, label]) => (
            <input
              key={field}
              aria-label={label}
              placeholder={label}
              value={form[field]}
              onChange={(event) => setForm({ ...form, [field]: event.target.value })}
              required={field === "name"}
            />
          ))}
          <button className="p" type="submit">Register patient</button>
        </div>
      </form>
      <div className="split">
        <div className="box">
          <input
            aria-label="Search patients"
            placeholder="Search patients"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div id="pl">
            {filtered.map(({ row, index }) => (
              <button
                className={`pt ${index === state.selectedPatient ? "sel" : ""}`}
                key={`${row[0]}-${index}`}
                onClick={() => dispatch({ type: "select-patient", index })}
              >
                <span className="av">{row[0].split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
                <span><strong>{row[0]}</strong><small>{row[1]} · {row[2]}</small></span>
              </button>
            ))}
            {!filtered.length && <small>No match</small>}
          </div>
        </div>
        {selected ? (
          <div className="box ai">
            <div className="row">
              <span className="av big2">{selected[0].split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
              <div><h2>{selected[0]}</h2><small>{selected[1]} · {selected[2]}</small></div>
              <span className="c ok">{selected[3]}</span>
            </div>
            <MetricCards items={[
              ["Orders", history.length],
              ["Open", history.filter((row) => row.at(-1) !== "Released").length, "wn"],
            ]} />
            <button
              className="p"
              onClick={() => {
                dispatch({ type: "select-order-patient", index: state.selectedPatient });
                navigate("Orders");
              }}
            >
              New order for {selected[0].split(" ")[0]}
            </button>
            <h2>Order history</h2>
            <DataTable
              headings={["Order", "Tests", "Priority", "Status"]}
              rows={history.map((row) => (
                <tr key={row[0]}>
                  <td>{row[0]}</td><td>{row[2]}</td><td>{row[3]}</td><td>{row.at(-1)}</td>
                </tr>
              ))}
            />
          </div>
        ) : <div className="box">No patient records yet.</div>}
      </div>
    </>
  );
}
