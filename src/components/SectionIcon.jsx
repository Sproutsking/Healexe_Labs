const PATHS = {
  Dashboard: "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z",
  People: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  Tube: "M9 2v6L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3L15 8V2M8 2h8",
  Report: "M6 2h9l5 5v15H6zM9 14l2 2 4-4",
  Quality: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10M9 12l2 2 4-4",
  Chart: "M3 3v18h18M7 15l4-4 3 3 5-6",
  Box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  Card: "M2 5h20v14H2zM2 10h20",
  Gear: "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12",
  File: "M6 2h9l5 5v15H6zM9 14h8M9 18h5",
};

const SECTION_ICON = {
  Dashboard: "Dashboard",
  Patients: "People",
  Staff: "People",
  Doctors: "People",
  Orders: "Report",
  Results: "Report",
  "Critical Results": "Quality",
  Samples: "Tube",
  Bookings: "Report",
  Microbiology: "Tube",
  Molecular: "Tube",
  Pathology: "Tube",
  Referrals: "Report",
  QC: "Quality",
  EQA: "Quality",
  "Quality Register": "Quality",
  "Audit Trail": "File",
  "TAT Analytics": "Chart",
  Reports: "Chart",
  "Management Review": "Chart",
  Inventory: "Box",
  "Test Catalogue": "Tube",
  Instruments: "Box",
  Billing: "Card",
  "HMO Claims": "Card",
  Subscription: "Card",
  "API Tokens": "Quality",
  "Backup & Downtime": "Quality",
  Settings: "Gear",
  "Data Import": "File",
  "AI Assistant": "Chart",
  Documents: "File",
};

export default function SectionIcon({ section, className = "i" }) {
  const path = PATHS[SECTION_ICON[section]] ?? PATHS.File;
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
