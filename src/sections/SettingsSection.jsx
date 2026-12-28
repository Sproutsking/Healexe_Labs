import SectionHeader from "../components/SectionHeader.jsx";
import { SETTINGS_GROUPS } from "../app/appState.js";

const TABS = ["Laboratory", "Reports", "Numbering", "Clinical rules", "Integrations", "Notifications", "Security"];
const INTEGRATIONS = [
  ["WhatsApp results", "Send reports to patients who agree"],
  ["Analyser link", "Receive results from analysers"],
  ["HMO portals", "Submit claims electronically"],
  ["Payments", "Collect card and transfer payments"],
];

export default function SettingsSection({ state, dispatch }) {
  const active = state.settingsTab;
  const switchSetting = (label) => (
    <div className="setr" key={label}>
      <span>{label}</span>
      <button
        className={`sw ${state.settings[label] ? "on" : ""}`}
        role="switch"
        aria-checked={Boolean(state.settings[label])}
        aria-label={label}
        onClick={() => dispatch({ type: "toggle-setting", setting: label })}
      />
    </div>
  );
  const field = (key, label) => (
    <label className="fld" key={key}>
      <small>{label}</small>
      <input
        value={state.lab[key]}
        onChange={(event) => dispatch({ type: "set-lab-field", field: key, value: event.target.value })}
      />
    </label>
  );

  function content() {
    if (active === "Laboratory") return <>{field("name", "Laboratory name")}{field("addr", "Address")}{field("phone", "Phone")}</>;
    if (active === "Reports") {
      return (
        <>
          {field("footer", "Report footer")}
          {SETTINGS_GROUPS.Reporting.map(switchSetting)}
          <h2>Live preview</h2>
          <div className="paper2">
            <b style={{ fontSize: 17 }}>{state.lab.name}</b>
            <div>{state.lab.addr} · {state.lab.phone}</div>
            <hr />
            <div>Patient: Ngozi Madu, 31 F · {state.lab.ordP}-1842</div>
            <table style={{ minWidth: 0 }}>
              <tbody><tr><td>Haemoglobin</td><td>13.1 g/dL</td>
                {state.settings["Show reference ranges on printed reports"] && <td>12.0 to 15.5</td>}
              </tr></tbody>
            </table>
            {state.settings["Add a QR code to printed reports"] && <div className="qr" />}
            <small style={{ color: "#555" }}>{state.lab.footer}</small>
          </div>
        </>
      );
    }
    if (active === "Numbering") {
      return (
        <>
          {field("ordP", "Order prefix")}
          {field("invP", "Invoice prefix")}
          <p>Next order: <b>{state.lab.ordP}-{state.nextOrderNumber}</b></p>
        </>
      );
    }
    if (active === "Clinical rules") return <>{SETTINGS_GROUPS.Safety.map(switchSetting)}<small>Rules like these must be approved by your lab director.</small></>;
    if (active === "Notifications" || active === "Security") return SETTINGS_GROUPS[active].map(switchSetting);
    return (
      <>
        {INTEGRATIONS.map(([name, description]) => (
          <div className="setr" key={name}>
            <span><b>{name}</b><small style={{ display: "block" }}>{description}</small></span>
            <span className={`c ${state.integrations[name] ? "ok" : "wn"}`}>
              {state.integrations[name] ? "Set up (demo)" : "Not connected"}
            </span>
            <button onClick={() => dispatch({ type: "toggle-integration", name })}>
              {state.integrations[name] ? "Disconnect" : "Set up"}
            </button>
          </div>
        ))}
        <small>Nothing is really connected in this prototype.</small>
      </>
    );
  }

  return (
    <>
      <SectionHeader title="Settings" description="Control how this lab runs. Changes last for this session only." />
      <div className="split">
        <div className="box">
          {TABS.map((tab) => (
            <button
              className={`pt ${tab === active ? "sel" : ""}`}
              key={tab}
              onClick={() => dispatch({ type: "set-settings-tab", tab })}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="box"><h2>{active}</h2>{content()}</div>
      </div>
    </>
  );
}
