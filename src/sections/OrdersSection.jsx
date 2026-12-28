import DataTable from "../components/DataTable.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function OrdersSection({ state, dispatch }) {
  const patients = state.data.Patients.r;
  const patient = patients[state.orderPatient] ?? patients[0];
  const tests = state.data["Test Catalogue"].r;
  const selected = tests.filter((row) => state.selectedTests.includes(row[0]));
  const total = selected.reduce((sum, row) => sum + Number(row[3].replace(/\D/g, "")), 0);
  const tubes = [...new Set(selected.map((row) => row[2]))];

  return (
    <>
      <SectionHeader title="Orders" description="Build an order. Sample labels and an invoice are created with it." />
      <div className="box dots">
        <h2>1. Patient</h2>
        <div className="row">
          {patients.slice(0, 8).map((row, index) => (
            <button
              className={index === state.orderPatient ? "p" : ""}
              key={`${row[0]}-${index}`}
              onClick={() => dispatch({ type: "select-order-patient", index })}
            >
              {row[0]}
            </button>
          ))}
        </div>
        <h2>2. Tests</h2>
        <div className="row">
          {tests.map((row) => (
            <button
              className={`tst ${state.selectedTests.includes(row[0]) ? "on2" : ""}`}
              key={row[0]}
              onClick={() => dispatch({ type: "toggle-order-test", code: row[0] })}
            >
              <i style={{ background: state.testColors[row[2]] ?? "#888" }} />
              {row[1]} <b>{row[3]}</b>
            </button>
          ))}
        </div>
        <h2>3. Priority</h2>
        <div className="row">
          {["Routine", "STAT"].map((priority) => (
            <button
              className={priority === state.priority ? "p" : ""}
              key={priority}
              onClick={() => dispatch({ type: "set-priority", priority })}
            >
              {priority}
            </button>
          ))}
        </div>
      </div>
      <div className="box ai">
        <h2>Order summary</h2>
        <p>{patient?.[0]}, {state.priority}, {selected.length} test(s). {patient?.[3] === "Self-pay" ? "Self-pay" : `Bill to ${patient?.[3]}`}</p>
        <div className="n">₦{total.toLocaleString()}</div>
        <div className="row">
          {tubes.map((tube) => (
            <span className="lab" style={{ "--c": state.testColors[tube] ?? "#888" }} key={tube}>
              <b>{tube}</b><small>{patient?.[0]}</small>
            </span>
          ))}
        </div>
        <button
          className="p"
          disabled={!selected.length}
          onClick={() => dispatch({ type: "create-order", patientIndex: state.orderPatient })}
        >
          Create order
        </button>
        {state.orderMessage && <span role="status">{state.orderMessage}</span>}
      </div>
      <div className="box">
        <h2>Recent orders</h2>
        <DataTable
          headings={state.data.Orders.h}
          rows={state.data.Orders.r.map((row) => (
            <tr key={row[0]}>{row.map((cell, index) => <td key={`${index}-${cell}`}>{cell}</td>)}</tr>
          ))}
        />
      </div>
    </>
  );
}
