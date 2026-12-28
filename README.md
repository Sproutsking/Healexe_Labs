# Healexe Labs

Healexe Labs is a React frontend foundation for laboratory operations.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run tests with `npm test`.

## Frontend structure

Every navigable work area has its own React section component under
`src/sections/`. The active app renders JSX and uses React state, reducers, and
event handlers; it does not render the former prototype's HTML strings or use
imperative event delegation.

```text
src/
  app/
    App.jsx                 App composition
    AppShell.jsx            React navigation, header, responsive shell
    appReducer.js           Immutable workflow transitions
    appState.js             Navigation, demo entities, initial state
  components/
    DataTable.jsx
    MetricCards.jsx
    RecordsSection.jsx      Shared accessible table/form foundation
    SectionHeader.jsx
    SectionIcon.jsx
  sections/
    *Section.jsx            One self-contained component per work area
    sectionRegistry.jsx     Complete navigation-to-component registry
  styles.css                Preserved visual system and responsive layout
```

Patients, orders, specimens, results, billing, inventory, staff, settings,
imports, and other work areas use session-only demonstration data. There is no
connected backend, authentication, durable storage, or server-side permission
enforcement. Do not enter real patient, clinical, or financial data.

The UI is now native React, but this is not yet a production-ready laboratory
system. Backend identity, access control, validated clinical workflows,
auditability, data isolation, persistence, recovery, and comprehensive
workflow-specific tests remain required before production use.
