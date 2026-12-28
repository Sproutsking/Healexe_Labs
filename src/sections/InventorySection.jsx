import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function InventorySection({ state, dispatch }) {
  const items = state.stock
    .map((item, index) => ({ item, index, days: item.qty / item.use }))
    .sort((left, right) => left.days - right.days);
  const low = items.filter(({ days }) => days < 3).length;

  return (
    <>
      <SectionHeader title="Inventory" description="Stock is used as orders are created. Runway is days left at the current daily rate." />
      <MetricCards items={[
        ["Items", items.length],
        ["Under 3 days", low, "cr"],
      ]} />
      {state.inventoryMessage && <p role="status" className="wn">{state.inventoryMessage}</p>}
      <div className="cards2">
        {items.map(({ item, index, days }) => (
          <div className="box" key={item.lot}>
            <b>{item.n}</b>
            <small>Lot {item.lot}, expires {item.exp}</small>
            <div className={`n ${days < 3 ? "cr" : days < 7 ? "wn" : "ok"}`}>{days.toFixed(1)} days</div>
            <small>{item.qty} {item.unit} left, about {item.use} a day</small>
            <div className="m"><i style={{ width: `${Math.min(100, (days / 14) * 100)}%` }} /></div>
            <div className="row">
              <button className="p" onClick={() => dispatch({ type: "receive-stock", index })}>Receive {item.pk}</button>
              {days < 3 && <button onClick={() => dispatch({ type: "draft-reorder", index })}>Draft reorder</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
