import { useState } from "react";
import DataTable from "../components/DataTable.jsx";
import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

const SCOPES = ["Read results", "Read patients", "Create orders", "Read billing", "Manage webhooks"];
const EXPIRES = [30, 90, 365];

function createSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function dateLabel(date) {
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function ApiTokensSection({ state, dispatch }) {
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState(["Read results"]);
  const [expiresIn, setExpiresIn] = useState(90);
  const active = state.tokens.filter((token) => token.status === "Active").length;

  function createToken(event) {
    event.preventDefault();
    if (!name.trim() || !scopes.length) return;
    const secret = `nx_live_${createSecret()}`;
    const expires = new Date();
    expires.setDate(expires.getDate() + expiresIn);
    dispatch({
      type: "add-token",
      token: {
        name: name.trim(),
        scopes,
        prefix: secret.slice(0, 12),
        created: dateLabel(new Date()),
        expires: dateLabel(expires),
        lastUsed: "Never",
        status: "Active",
        secret,
      },
    });
    setName("");
  }

  const rows = state.tokens.map((token, index) => (
    <tr key={`${token.prefix}-${index}`}>
      <td>{token.name}</td>
      <td>{token.scopes.map((scope) => <span className="c" key={scope}>{scope}</span>)}</td>
      <td><code style={{ display: "inline", padding: "2px 6px" }}>{token.prefix}…</code></td>
      <td>{token.expires}</td><td>{token.lastUsed}</td>
      <td className={token.status === "Active" ? "ok" : "cr"}>{token.status}</td>
      <td>{token.status === "Active" && <button onClick={() => dispatch({ type: "revoke-token", index })}>Revoke</button>}</td>
    </tr>
  ));

  return (
    <>
      <SectionHeader title="API Tokens" description="Let other systems reach this lab safely. One token per system, only the access it needs." />
      <MetricCards items={[
        ["Active", active],
        ["Revoked", state.tokens.length - active],
        ["Never used", state.tokens.filter((token) => token.lastUsed === "Never").length, "wn"],
      ]} />
      {state.visibleToken && <div className="box al"><b>Copy this demo token now. It will not be hidden again in this prototype.</b><code>{state.visibleToken}</code></div>}
      <form className="box dots" onSubmit={createToken}>
        <h2>Create a token</h2>
        <div className="row">
          <input aria-label="Token name" placeholder="Name, e.g. Doctor portal" value={name} onChange={(event) => setName(event.target.value)} required />
        </div>
        <div className="row">
          {SCOPES.map((scope) => (
            <button
              type="button"
              className={scopes.includes(scope) ? "p" : ""}
              key={scope}
              onClick={() => setScopes((current) => current.includes(scope) ? current.filter((item) => item !== scope) : [...current, scope])}
            >
              {scope}
            </button>
          ))}
        </div>
        <div className="row">
          <small>Expires in</small>
          {EXPIRES.map((days) => (
            <button type="button" className={expiresIn === days ? "p" : ""} key={days} onClick={() => setExpiresIn(days)}>
              {days} days
            </button>
          ))}
          <button className="p" type="submit" disabled={!scopes.length}>Create token</button>
        </div>
        <small>Prototype only; these tokens do not authenticate to a service.</small>
      </form>
      <div className="box">
        <h2>Tokens</h2>
        <DataTable headings={["Name", "Access", "Starts with", "Expires", "Last used", "Status", ""]} rows={rows} />
        <small>A revoked token stops working immediately. Only the first characters are kept after creation.</small>
      </div>
    </>
  );
}
