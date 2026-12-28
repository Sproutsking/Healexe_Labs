import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

const PLANS = [
  ["Basic", 20000, ["500 tests a month", "5 users, 1 branch", "Patients, orders, barcodes", "Result authorisation"]],
  ["Professional", 50000, ["2,500 tests a month", "20 users, 3 branches", "QC rules and EQA", "Inventory and analyser import"]],
  ["Enterprise", 110000, ["Unlimited tests", "Unlimited users and branches", "Setup and on-site training", "Named account manager"]],
];

export default function SubscriptionSection({ state, dispatch }) {
  const { yearly, plan, requested } = state.subscription;
  return (
    <>
      <SectionHeader title="Subscription" description="Proposed plans. Prices and limits are placeholders." />
      <div className="box">
        <MetricCards items={[
          ["Tests this month", "30 of 2,500"],
          ["Active staff", `${state.data.Staff.r.length} of 20`],
          ["Branches", "1 of 3"],
        ]} />
      </div>
      <div className="row">
        <button className={!yearly ? "p" : ""} onClick={() => dispatch({ type: "set-billing-cycle", yearly: false })}>Monthly</button>
        <button className={yearly ? "p" : ""} onClick={() => dispatch({ type: "set-billing-cycle", yearly: true })}>Annual, save 20%</button>
      </div>
      <div className="plans">
        {PLANS.map(([name, price, features]) => (
          <div className={`plan ${name === "Professional" ? "hot" : ""}`} key={name}>
            <h2>{name}</h2>
            <div className="n">₦{(yearly ? price * 0.8 : price).toLocaleString()}</div>
            a month{yearly ? ", billed yearly" : ""}
            <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            <button className={plan === name ? "p" : ""} onClick={() => dispatch({ type: "select-plan", plan: name })}>
              {plan === name ? "✓ Selected" : `Choose ${name}`}
            </button>
          </div>
        ))}
      </div>
      <div className="box ai">
        <h2>Request {plan}</h2>
        <div className="row">
          <input type="tel" aria-label="Phone or WhatsApp" placeholder="Phone or WhatsApp" />
          <button className="p" onClick={() => dispatch({ type: "request-subscription" })}>Request activation</button>
        </div>
        <span role="status">{requested ? "Noted in this prototype only. Nothing was sent." : ""}</span>
      </div>
    </>
  );
}
