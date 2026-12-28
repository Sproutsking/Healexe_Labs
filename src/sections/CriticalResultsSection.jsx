import { useState } from "react";
import SectionHeader from "../components/SectionHeader.jsx";

export default function CriticalResultsSection({ state, dispatch }) {
  const [name, setName] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    dispatch({ type: "record-readback", name });
  }

  return (
    <>
      <SectionHeader title="Critical results" description="Record who received the value and read it back." />
      {!state.readBackBy && (
        <section className="alarm" aria-label="Critical result">
          <div className="bar"><span>Critical potassium, call-back required</span><span>STAT</span></div>
          <div className="body">
            <div><div className="val">6.8</div>mmol/L, high</div>
            <div className="who">
              <h2>Ifeoma Nwosu, 34 F</h2>
              <small>ORD-1841, Ward 3B, Dr. Bello</small>
              <div className="gauge"><i /></div>
              <small>Reference 3.5 to 5.1. Previous 4.4.</small>
            </div>
          </div>
        </section>
      )}
      <div className={`box ${state.readBackBy ? "" : "al"}`}>
        <h2>Potassium 6.8 mmol/L</h2>
        <p>Ifeoma Nwosu, 34 F, ORD-1841, Ward 3B</p>
        {state.readBackBy ? (
          <p className="ok">Read back by {state.readBackBy}</p>
        ) : (
          <form className="row" onSubmit={submit}>
            <input
              aria-label="Read back by"
              placeholder="Name of person who read back"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <button className="p" type="submit">Record read-back</button>
          </form>
        )}
      </div>
    </>
  );
}
