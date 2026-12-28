import SectionHeader from "../components/SectionHeader.jsx";

export default function AiAssistantSection({ state, dispatch }) {
  return (
    <>
      <SectionHeader title="Assistant" description="Quick answers from the records here. Not a live AI model yet." />
      <div className="box ai">
        <div className="row">
          <button onClick={() => dispatch({ type: "answer-assistant", question: "attention" })}>What needs attention?</button>
          <button onClick={() => dispatch({ type: "answer-assistant", question: "billing" })}>What is unpaid?</button>
        </div>
        <p role="status">{state.assistantAnswer}</p>
      </div>
    </>
  );
}
