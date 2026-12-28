import SectionHeader from "../components/SectionHeader.jsx";

const STAGES = ["Pending", "Collected", "Received", "Stored"];

export default function SamplesSection({ state, dispatch }) {
  return (
    <>
      <SectionHeader title="Samples" description="Tap a tube to move it to the next stage." />
      <div className="board">
        {STAGES.map((stage) => {
          const samples = state.data.Samples.r
            .map((sample, index) => ({ sample, index }))
            .filter(({ sample }) => sample.at(-1) === stage);
          return (
            <div className="box col" key={stage}>
              <h2>{stage} <small>{samples.length}</small></h2>
              {samples.map(({ sample, index }) => (
                <button
                  className="tube2"
                  style={{ "--c": state.testColors[sample[2]] ?? "#888" }}
                  key={`${sample[0]}-${index}`}
                  disabled={!state.sampleTransitions[stage]}
                  onClick={() => dispatch({ type: "move-sample", index })}
                >
                  <b>{sample[0]}</b>
                  <span>{sample[1]}</span>
                  <small>{sample[2]} · {sample[3]}</small>
                </button>
              ))}
              {!samples.length && <small>Empty</small>}
            </div>
          );
        })}
      </div>
    </>
  );
}
