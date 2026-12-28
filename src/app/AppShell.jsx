import { Suspense, useEffect, useMemo, useReducer, useState } from "react";
import { appReducer } from "./appReducer.js";
import { createInitialState, NAVIGATION } from "./appState.js";
import MetricCards from "../components/MetricCards.jsx";
import SectionIcon from "../components/SectionIcon.jsx";
import { sectionRegistry } from "../sections/sectionRegistry.jsx";

const FONT_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Space+Grotesk:wght@600;700&family=JetBrains+Mono&display=swap";

function getNotifications(state) {
  const critical = state.readBackBy
    ? []
    : [["Potassium 6.8, Ifeoma Nwosu", "Critical Results", "cr"]];
  const warnings = [
    ...state.data.Inventory.r
      .filter((row) => row.at(-1) === "Low")
      .map((row) => [`${row[0]} is low`, "Inventory", "wn"]),
    ...state.data.Instruments.r
      .filter((row) => row.at(-1) === "Due")
      .map((row) => [`${row[0]} is due`, "Instruments", "wn"]),
  ];
  const updates = state.data["HMO Claims"].r.some((row) => row.at(-1) === "Pending")
    ? [["HMO claim pending", "HMO Claims", "ok"]]
    : [];
  return [
    ["Danger", "cr", critical],
    ["Warnings", "wn", warnings],
    ["Updates", "ok", updates],
  ];
}

function getMatches(query, state) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const pages = NAVIGATION.flatMap((group) => group.sections)
    .filter((page) => page.toLowerCase().includes(normalized))
    .map((page) => ({ label: page, page, patient: null }));
  const records = Object.entries(state.data).flatMap(([page, recordSet]) =>
    recordSet.r
      .filter((row) => row.join(" ").toLowerCase().includes(normalized))
      .map((row) => ({
        label: `${row[0]} · ${page}`,
        page,
        patient: page === "Patients" ? row[0] : null,
      })),
  );
  return [...pages, ...records].slice(0, 8);
}

export default function AppShell() {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationTab, setNotificationTab] = useState("Danger");
  const [branchOpen, setBranchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sideWidth, setSideWidth] = useState(220);
  const [dragging, setDragging] = useState(false);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_STYLESHEET;
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  const ActiveSection = sectionRegistry[state.page] ?? sectionRegistry.Dashboard;
  const notifications = getNotifications(state);
  const notificationCount = notifications.reduce((sum, [, , items]) => sum + items.length, 0);
  const paletteMatches = useMemo(
    () => getMatches(paletteQuery, state),
    [paletteQuery, state.data],
  );

  function navigate(page) {
    if (!sectionRegistry[page]) return;
    dispatch({ type: "navigate", page });
    setMenuOpen(false);
    setBranchOpen(false);
    setNotificationsOpen(false);
    setPaletteOpen(false);
    setSearch("");
  }

  function handleKeyDown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      setPaletteOpen(true);
      setPaletteQuery("");
    } else if (event.key === "Escape") {
      setMenuOpen(false);
      setBranchOpen(false);
      setNotificationsOpen(false);
      setPaletteOpen(false);
    } else if (event.target.id === "gs" && event.key === "Enter") {
      const match = getMatches(search, state)[0];
      if (match) navigate(match.page);
      else event.target.setCustomValidity("No match");
    }
  }

  function resizeSide(event) {
    if (!dragging) return;
    const width = Math.min(380, Math.max(62, event.clientX));
    setSideWidth(width < 130 ? 62 : width);
  }

  function notificationGroups() {
    const [, , items] = notifications.find(([tab]) => tab === notificationTab) ?? [];
    return items ?? [];
  }

  return (
    <div
      className={`nx-root ${sideWidth === 62 ? "rail" : ""} ${dragging ? "drag" : ""} ${menuOpen ? "open" : ""}`}
      style={{ "--w": `${sideWidth}px` }}
      onKeyDown={handleKeyDown}
      onPointerMove={resizeSide}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <div id="hd">
        <header>
          <button id="mb" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <b /><b /><b /><b />
          </button>
          <strong className="logo">⬢ Healexe Labs</strong>
          <div className="dd">
            <button
              className="ddb"
              aria-expanded={branchOpen}
              aria-label={`Location: ${state.branch}`}
              onClick={() => setBranchOpen((open) => !open)}
            >
              <svg className="i pin" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4" />
              </svg>
              <span>{state.branch}</span>
              <svg className="i chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {branchOpen && (
              <div className="ddp">
                <small>Switch branch</small>
                {[
                  ["Main branch", "Lakeview Diagnostics"],
                  ["Second branch", "Sample location"],
                ].map(([branch, label]) => (
                  <button
                    key={branch}
                    aria-current={branch === state.branch}
                    onClick={() => dispatch({ type: "set-branch", branch })}
                  >
                    <i>{branch[0]}</i>
                    <span><strong>{branch}</strong><small>{label}</small></span>
                    <em>{branch === state.branch ? "✓" : ""}</em>
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            id="gs"
            type="search"
            aria-label="Search all records"
            placeholder="Search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              event.target.setCustomValidity("");
            }}
          />
          <span className={`net ${isOnline ? "" : "off"}`} role="status" aria-label={isOnline ? "Online" : "Offline"}>
            <i /><span>{isOnline ? "Online" : "Offline"}</span>
          </span>
          <button
            className="orb"
            aria-label={`Switch to ${state.theme === "light" ? "dark" : "light"} theme`}
            onClick={() => dispatch({ type: "set-theme", theme: state.theme === "light" ? "dark" : "light" })}
          >
            <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
              <path d={state.theme === "light" ? "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" : "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2"} />
            </svg>
          </button>
          <div className="bell">
            <button
              className={`orb ${state.readBackBy ? "" : "ring"}`}
              aria-label={`${notificationCount} notifications`}
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
            >
              <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
              </svg>
              {notificationCount > 0 && <em>{notificationCount}</em>}
            </button>
            {notificationsOpen && (
              <div className="tray" role="dialog" aria-label="Notifications">
                <div className="sheet">
                  <div className="th">
                    <h2>Notifications</h2>
                    <button className="orb" aria-label="Close notifications" onClick={() => setNotificationsOpen(false)}>×</button>
                  </div>
                  <div className="tabs" role="tablist">
                    {notifications.map(([tab, tone, items]) => (
                      <button
                        role="tab"
                        aria-selected={tab === notificationTab}
                        className={tone}
                        key={tab}
                        onClick={() => setNotificationTab(tab)}
                      >
                        {tab}<em>{items.length}</em>
                      </button>
                    ))}
                  </div>
                  {notificationGroups().map(([label, page, tone], index) => (
                    <button className={`note ${tone}`} key={`${label}-${index}`} onClick={() => navigate(page)}>
                      <i /><span><strong>{label}</strong><small>Open {page}</small></span>
                    </button>
                  ))}
                  {!notificationGroups().length && <p className="mu">All clear. Nothing needs you here.</p>}
                </div>
              </div>
            )}
          </div>
          <button className="me" aria-label="Profile" onClick={() => navigate("Staff")}>
            <span className="av">AA</span><span>Dr. A. Adeyemi</span>
          </button>
        </header>
      </div>
      <aside id="side">
        <div className="dh">
          <span className="mark">⬢</span>
          <div><strong>Healexe Labs</strong><small>Lakeview Diagnostics</small></div>
          <button aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
        </div>
        {NAVIGATION.map(({ group, sections }) => (
          <section key={group} aria-label={group}>
            <b>{group}</b>
            {sections.map((section) => (
              <button
                key={section}
                className={state.page === section ? "on" : ""}
                aria-current={state.page === section ? "page" : undefined}
                onClick={() => navigate(section)}
              >
                <SectionIcon section={section} />
                <span>{section}</span>
              </button>
            ))}
          </section>
        ))}
      </aside>
      <div
        id="grip"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        aria-valuenow={sideWidth}
        tabIndex="0"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerUp={() => setDragging(false)}
        onDoubleClick={() => setSideWidth(220)}
        onKeyDown={(event) => {
          const delta = { ArrowLeft: -40, ArrowRight: 40 }[event.key];
          if (delta) setSideWidth((width) => Math.min(380, Math.max(62, width + delta)));
        }}
      />
      <main id="app">
        <div className="pad">
          <Suspense fallback={<div className="box" role="status">Loading section…</div>}>
            <ActiveSection state={state} dispatch={dispatch} navigate={navigate} />
          </Suspense>
          <p className="prototype-notice">
            Demo workspace only. Do not enter real patient, clinical, or financial data.
          </p>
        </div>
      </main>
      <div id="veil" onClick={() => setMenuOpen(false)} />
      {paletteOpen && (
        <div className="palette-veil" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPaletteOpen(false);
        }}>
          <div className="palette box" role="dialog" aria-modal="true" aria-label="Command search">
            <input
              autoFocus
              aria-label="Jump to a section or patient"
              placeholder="Jump to a section or patient"
              value={paletteQuery}
              onChange={(event) => setPaletteQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && paletteMatches[0]) {
                  if (paletteMatches[0].patient) {
                    const index = state.data.Patients.r.findIndex((row) => row[0] === paletteMatches[0].patient);
                    dispatch({ type: "select-patient", index });
                  }
                  navigate(paletteMatches[0].page);
                }
              }}
            />
            <div id="pr">
              {paletteMatches.map((match, index) => (
                <button key={`${match.label}-${index}`} onClick={() => {
                  if (match.patient) {
                    const patientIndex = state.data.Patients.r.findIndex((row) => row[0] === match.patient);
                    dispatch({ type: "select-patient", index: patientIndex });
                  }
                  navigate(match.page);
                }}>
                  {match.label}
                </button>
              ))}
              {paletteQuery && !paletteMatches.length && "No match"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
