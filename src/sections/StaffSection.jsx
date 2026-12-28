import { useState } from "react";
import DataTable from "../components/DataTable.jsx";
import MetricCards from "../components/MetricCards.jsx";
import SectionHeader from "../components/SectionHeader.jsx";

export default function StaffSection({ state, dispatch }) {
  const [name, setName] = useState("");
  const staff = state.data.Staff.r;
  const permissions = state.permissions;

  function add(event) {
    event.preventDefault();
    if (!name.trim()) return;
    dispatch({ type: "add-staff", name, role: state.selectedRole });
    setName("");
  }

  const permissionRows = permissions.map((permission, index) => (
    <tr key={permission}>
      <td>{permission}</td>
      {state.roles.map((role) => (
        <td key={role}>
          <button
            className={`sw ${state.rolePermissions[role][index] ? "on" : ""}`}
            role="switch"
            aria-checked={state.rolePermissions[role][index]}
            aria-label={`${role}: ${permission}`}
            disabled={role === "Lab director"}
            onClick={() => dispatch({ type: "toggle-permission", role, index })}
          />
        </td>
      ))}
    </tr>
  ));

  return (
    <>
      <SectionHeader title="Staff" description="People, roles and exactly what each role may do." />
      <MetricCards items={[
        ["Staff", staff.length],
        ["Roles", state.roles.length],
        ["Licences ending soon", staff.filter((row) => /(Jan|Feb|Mar) 2027/.test(row[3])).length, "wn"],
      ]} />
      <form className="box dots" onSubmit={add}>
        <div className="row">
          <input aria-label="Full name" placeholder="Full name" value={name} onChange={(event) => setName(event.target.value)} required />
          {state.roles.map((role) => (
            <button type="button" className={state.selectedRole === role ? "p" : ""} key={role} onClick={() => dispatch({ type: "set-selected-role", role })}>
              {role}
            </button>
          ))}
          <button className="p" type="submit">Add staff</button>
        </div>
      </form>
      <div className="cards2">
        {staff.map((row, index) => (
          <div className="box" key={`${row[0]}-${index}`}>
            <div className="row">
              <span className="av">{row[0].split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
              <div><b>{row[0]}</b><small>{row[1]} · {row[2]}</small></div>
            </div>
            <span className={`c ${/(Jan|Feb|Mar) 2027/.test(row[3]) ? "wn" : "ok"}`}>Licence {row[3]}</span>
          </div>
        ))}
      </div>
      <div className="box">
        <h2>What each role can do</h2>
        <DataTable headings={["Permission", ...state.roles]} rows={permissionRows} />
        <small>Only roles with Authorise results can release a result. The lab director role is fixed.</small>
      </div>
    </>
  );
}
