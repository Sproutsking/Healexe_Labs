import DataTable from "../components/DataTable.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function ResultsSection({ state, dispatch }) {
  const rows = state.fbc.map(([name, value, low, high]) => {
    const tone = value < low ? "wn" : value > high ? "cr" : "ok";
    return (
      <tr key={name}>
        <td>{name}</td>
        <td className={tone}>{value}</td>
        <td>{low} to {high}</td>
        <td className={tone}>
          <div className="rb">
            <i style={{ left: `${Math.min(96, Math.max(4, 30 + ((value - low) / (high - low)) * 40))}%` }} />
          </div>
        </td>
        <td className={tone}>{tone === "ok" ? "Normal" : tone === "wn" ? "Low" : "High"}</td>
      </tr>
    );
  });

  return (
    <>
      <SectionHeader title="Result authorisation" description="Ngozi Madu, 31 F, ORD-1842" />
      <div className="box">
        <h2>Full blood count</h2>
        <DataTable headings={["Parameter", "Result", "Reference", "Position", "Flag"]} rows={rows} />
      </div>
      <div className="box ai">
        Low haemoglobin with low MCV and MCH suggests a microcytic picture. Consider ferritin and a blood film.
        This is a fixed example note, for a qualified person to review.
      </div>
      <button
        className="p"
        disabled={state.resultReleased}
        onClick={() => dispatch({ type: "release-result" })}
      >
        {state.resultReleased ? "Released" : "Authorise and release"}
      </button>
    </>
  );
}
