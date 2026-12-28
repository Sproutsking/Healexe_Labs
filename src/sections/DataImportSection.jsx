import { useMemo, useState } from "react";
import DataTable from "../components/DataTable.jsx";
import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

const SPECS = {
  Patients: {
    fields: ["Name", "Age/Sex", "Phone", "HMO"],
    required: ["Name"],
    aliases: { name: "Name", fullname: "Name", patient: "Name", age: "Age/Sex", agesex: "Age/Sex", phone: "Phone", mobile: "Phone", hmo: "HMO", insurance: "HMO" },
  },
  "Test Catalogue": {
    fields: ["Code", "Test", "Sample", "Price"],
    required: ["Code", "Test"],
    aliases: { code: "Code", test: "Test", name: "Test", sample: "Sample", tube: "Sample", price: "Price", cost: "Price" },
  },
};

const SAMPLES = {
  Patients: "Name,Age,Phone,Insurance\nChika Obi,29 F,08031234567,Self-pay\nBola Adeyemi,41 M,0803,Sample HMO\nNgozi Madu,31 F,0800 000 0001,Self-pay\n,35 F,08090000000,",
  "Test Catalogue": "Code,Test,Sample,Price\nCRP,C-reactive protein,Serum,4500\nFBC,Full blood count,EDTA,6000\nUA,Uric acid,Serum,abc",
};

export default function DataImportSection({ state, dispatch }) {
  const [kind, setKind] = useState("Patients");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("pasted.csv");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const spec = SPECS[kind];
  const rows = useMemo(() => {
    if (!result) return [];
    return result.rows.map((row) => (
      <tr key={row.number}>
        <td>{row.number}</td><td>{row.values.join(", ")}</td>
        <td className={row.status === "ok" ? "ok" : row.status === "warn" ? "wn" : "cr"}>{row.message}</td>
      </tr>
    ));
  }, [result]);

  function parseCsv(value) {
    const lines = value.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) {
      setResult({ rows: [], unmatched: [], importable: [] });
      return;
    }
    const split = (line) => line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
    const headers = split(lines[0]);
    const mapped = headers.map((header) => spec.aliases[header.toLowerCase().replace(/[^a-z]/g, "")] ?? null);
    const seen = new Set((kind === "Patients" ? state.data.Patients : state.data["Test Catalogue"]).r.map((row) => row[0].toLowerCase()));
    const parsedRows = lines.slice(1).map((line, index) => {
      const values = split(line);
      const record = {};
      mapped.forEach((field, column) => { if (field) record[field] = values[column] || ""; });
      const missing = spec.required.filter((field) => !record[field]);
      let status = "ok";
      let message = "Ready";
      let canImport = true;
      if (missing.length) {
        status = "err";
        message = `Missing ${missing.join(", ")}`;
        canImport = false;
      } else if (seen.has(record[spec.fields[0]].toLowerCase())) {
        status = "warn";
        message = "Possible duplicate, skipped";
        canImport = false;
      } else {
        seen.add(record[spec.fields[0]].toLowerCase());
        if (kind === "Patients" && record.Phone && record.Phone.replace(/\D/g, "").length < 10) {
          status = "warn";
          message = "Phone looks short, imported anyway";
        }
        if (kind === "Test Catalogue" && record.Price && !/\d/.test(record.Price)) {
          status = "err";
          message = "Price is not a number";
          canImport = false;
        }
      }
      return { number: index + 2, values, record, status, message, canImport };
    });
    setResult({
      rows: parsedRows,
      unmatched: headers.filter((header, index) => !mapped[index]),
      importable: parsedRows.filter((row) => row.canImport).map((row) => row.record),
    });
  }

  async function loadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setText(await file.text());
      setFileName(file.name);
      setResult(null);
      setMessage("");
    } catch (error) {
      setMessage(`Could not read ${file.name}: ${error.message}`);
    }
  }

  function importRows() {
    if (!result?.importable.length) return;
    dispatch({
      type: "record-import",
      kind,
      rows: result.importable,
      fileName,
      date: new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }),
    });
    setText("");
    setResult(null);
  }

  return (
    <>
      <SectionHeader title="Data Import" description="Move patients or tests in from a spreadsheet. Check first, import only clean rows, and undo if needed." />
      <div className="box dots">
        <h2>1. What are you importing?</h2>
        <div className="row">
          {Object.keys(SPECS).map((option) => (
            <button className={kind === option ? "p" : ""} key={option} onClick={() => { setKind(option); setText(""); setResult(null); }}>
              {option}
            </button>
          ))}
        </div>
        <small>Columns: {spec.fields.join(", ")}. Required: {spec.required.join(", ")}. Commas inside quotes are not supported yet.</small>
      </div>
      <div className="box">
        <h2>2. Paste CSV or choose a file</h2>
        <textarea rows="6" aria-label="CSV data" placeholder={spec.fields.join(",")} value={text} onChange={(event) => { setText(event.target.value); setResult(null); }} />
        <div className="row">
          <input type="file" accept=".csv,text/csv" aria-label="Choose a CSV file" onChange={loadFile} />
          <button onClick={() => { setText(SAMPLES[kind]); setFileName("sample.csv"); setResult(null); }}>Load sample</button>
          <button className="p" disabled={!text.trim()} onClick={() => parseCsv(text)}>Check data</button>
        </div>
        {message && <p role="alert" className="cr">{message}</p>}
      </div>
      {result && (
        <div className="box ai">
          <h2>3. Check result</h2>
          <MetricCards items={[
            ["Rows", result.rows.length],
            ["Will import", result.importable.length, "ok"],
            ["Warnings", result.rows.filter((row) => row.status === "warn").length, "wn"],
            ["Errors", result.rows.filter((row) => row.status === "err").length, "cr"],
          ]} />
          <p>Unmatched columns: {result.unmatched.join(", ") || "none"}. Rows with errors and likely duplicates are skipped.</p>
          <DataTable headings={["Row", "Data", "Result"]} rows={rows} />
          <button className="p" disabled={!result.importable.length} onClick={importRows}>
            Import {result.importable.length} row(s)
          </button>
        </div>
      )}
      {state.lastImport && (
        <div className="box">
          <b>Last import: {state.lastImport.count} {state.lastImport.kind} row(s).</b>
          <button onClick={() => dispatch({ type: "undo-import" })}>Undo this import</button>
        </div>
      )}
      <div className="box">
        <h2>Import history</h2>
        <DataTable headings={state.data["Data Import"].h} rows={state.data["Data Import"].r.map((row, index) => (
          <tr key={`${row[0]}-${index}`}>{row.map((cell, cellIndex) => <td key={`${cellIndex}-${cell}`}>{cell}</td>)}</tr>
        ))} />
      </div>
    </>
  );
}
