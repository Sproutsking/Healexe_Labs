import { useMemo, useState } from "react";
import DataTable from "./DataTable.jsx";
import MetricCards from "./MetricCards.jsx";
import SectionHeader from "./SectionHeader.jsx";

function statusTone(value) {
  if (/Critical|Low|Open/.test(value)) return "cr";
  if (/Pending|review|Due|Incub/.test(value)) return "wn";
  return "ok";
}

export default function RecordsSection({
  section,
  state,
  dispatch,
  title = section,
  description = "Select a status to move it to the next step.",
}) {
  const [query, setQuery] = useState("");
  const [values, setValues] = useState([]);
  const recordSet = state.data[section];
  const headings = recordSet?.h ?? [];
  const records = recordSet?.r ?? [];
  const filtered = useMemo(
    () => records
      .map((record, index) => ({ record, index }))
      .filter(({ record }) => record.join(" ").toLowerCase().includes(query.toLowerCase())),
    [records, query],
  );
  const needsAction = records.filter((row) => statusTone(row.at(-1)) !== "ok").length;
  const tableRows = filtered.map(({ record, index }) => (
    <tr key={`${record[0]}-${index}`}>
      {record.slice(0, -1).map((value, cell) => <td key={`${cell}-${value}`}>{value}</td>)}
      <td>
        <button
          className={`c ${statusTone(record.at(-1))}`}
          disabled={!state.nextStatus[record.at(-1)]}
          title={state.nextStatus[record.at(-1)] ? `Move to ${state.nextStatus[record.at(-1)]}` : undefined}
          onClick={() => dispatch({ type: "move-record", section, index })}
        >
          {record.at(-1)}
        </button>
      </td>
    </tr>
  ));

  if (!recordSet) {
    return (
      <>
        <SectionHeader title={title} description={description} />
        <div className="box">No records are configured for this section.</div>
      </>
    );
  }

  function updateField(index, value) {
    setValues((current) => {
      const next = Array.from({ length: headings.length - 1 }, (_, fieldIndex) => current[fieldIndex] ?? "");
      next[index] = value;
      return next;
    });
  }

  function addRecord(event) {
    event.preventDefault();
    if (!values[0]?.trim()) return;
    dispatch({ type: "add-record", section, values });
    setValues([]);
  }

  return (
    <>
      <SectionHeader title={title} description={description} />
      <MetricCards items={[
        ["Records", records.length],
        ["Needs action", needsAction, "wn"],
      ]} />
      <form className="box dots" onSubmit={addRecord}>
        <div className="row">
          {headings.slice(0, -1).map((heading, index) => (
            <input
              key={heading}
              className="f"
              aria-label={heading}
              placeholder={heading}
              value={values[index] ?? ""}
              onChange={(event) => updateField(index, event.target.value)}
            />
          ))}
          <button className="p" type="submit">Add record</button>
        </div>
      </form>
      <div className="box">
        <input
          aria-label={`Search ${section}`}
          placeholder={`Search ${section}`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <DataTable headings={headings} rows={tableRows} emptyMessage="No matching records." />
      </div>
    </>
  );
}
