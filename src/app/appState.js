const RAW_RECORDS = {
  Patients:
    "Name,Age/Sex,Phone,HMO,Status|Ngozi Madu,31 F,0800 000 0001,Self-pay,Active;Tunde Bakare,52 M,0800 000 0002,Sample HMO,Active",
  Orders:
    "Order,Patient,Tests,Priority,Status|ORD-1842,Ngozi Madu,FBC,Routine,In review;ORD-1841,Ifeoma Nwosu,Potassium,STAT,Critical;ORD-1840,Tunde Bakare,HbA1c,Routine,Pending",
  Bookings:
    "Time,Patient,Type,Location,Status|09:30,Aisha Lawal,Home collection,Wuse,Pending;11:00,Emeka Obi,Walk-in,Main branch,Confirmed",
  Samples:
    "Barcode,Patient,Tube,Stored,Status|S-9001,Ngozi Madu,EDTA,Rack A1,Received;S-9002,Tunde Bakare,Fluoride,Rack B3,Pending",
  Microbiology:
    "Lab no,Specimen,Organism,Sensitivity,Status|M-201,Urine,E. coli,Nitrofurantoin S,In review;M-202,Blood,No growth yet,—,Incubating",
  Molecular: "Run,Assay,Samples,Result,Status|PCR-31,HBV viral load,12,Awaiting,Running",
  Pathology:
    "Case,Specimen,Stage,Pathologist,Status|H-77,Cervical smear,Screening,Not assigned,Pending",
  Referrals: "Ref,Test,Sent to,Due,Status|R-12,Karyotype,Reference lab,28 Dec,Sent",
  Doctors: "Name,Clinic,Phone,Referrals,Status|Dr. Bello,Ward 3B,0800 000 0010,14,Active",
  EQA: "Round,Scheme,Due,Score,Status|2026-4,Haematology,30 Dec,—,Pending",
  "Quality Register":
    "No,Type,Detail,Owner,Status|NC-4,Nonconformity,Unlabelled tube,A. Adeyemi,Open",
  Documents: "Code,Title,Version,Review date,Status|SOP-01,Sample rejection,3,12 Jan,Active",
  "Test Catalogue":
    "Code,Test,Sample,Price,Status|FBC,Full blood count,EDTA,₦6000,Active;K,Potassium,Serum,₦3500,Active",
  Inventory:
    "Item,Lot,Stock,Expiry,Status|FBC diluent,L22,4 packs,Mar 2027,Active;Albumin reagent,A09,2 days,Jan 2027,Low",
  Instruments:
    "Analyser,Section,Link,Last QC,Status|Sysmex XN-550,Haematology,Not connected,07:02,Active;Mindray BS-240,Chemistry,Not connected,06:50,Due",
  Billing:
    "Invoice,Patient,Amount,Method,Status|INV-501,Ngozi Madu,₦6000,Transfer,Paid;INV-502,Tunde Bakare,₦8000,HMO,Pending",
  "HMO Claims": "Claim,HMO,Patient,Amount,Status|C-88,Sample HMO,Tunde Bakare,₦8000,Pending",
  Staff:
    "Name,Role,Branch,Licence expiry,Status|Dr. A. Adeyemi,Lab director,Main,Jun 2027,Active",
  "Data Import": "File,Type,Rows,Date,Status|patients.csv,Patients,0,18 Dec,Pending",
  Subscription: "Plan,Cycle,Price,Renews,Status|Professional,Monthly,Set price,—,Active",
  "API Tokens": "Label,Scope,Created,Last used,Status|Portal,Read results,18 Dec,Never,Active",
  "Backup & Downtime":
    "Event,Started,Duration,Note,Status|Downtime drill,01 Dec,20 min,Paper forms used,Closed",
  Settings:
    "Setting,Value,Branch,Changed by,Status|Report header,Lakeview Diagnostics,Main,Admin,Active",
  Reports: "Report,Period,Format,Owner,Status|Daily workload,Today,PDF,Admin,Pending",
};

export const NAVIGATION = [
  { group: "Overview", sections: ["Dashboard"] },
  {
    group: "Clinical",
    sections: [
      "Patients",
      "Orders",
      "Bookings",
      "Samples",
      "Results",
      "Critical Results",
      "Microbiology",
      "Molecular",
      "Pathology",
      "Referrals",
      "Doctors",
      "AI Assistant",
    ],
  },
  {
    group: "Quality",
    sections: ["QC", "EQA", "Quality Register", "Documents", "Audit Trail"],
  },
  {
    group: "Analytics",
    sections: ["TAT Analytics", "Reports", "Management Review"],
  },
  {
    group: "Operations",
    sections: [
      "Test Catalogue",
      "Inventory",
      "Instruments",
      "Billing",
      "HMO Claims",
      "Staff",
      "Data Import",
    ],
  },
  {
    group: "Admin",
    sections: ["Subscription", "API Tokens", "Backup & Downtime", "Settings"],
  },
];

export const SETTINGS_GROUPS = {
  Reporting: [
    "Require a read-back before releasing a critical value",
    "Show reference ranges on printed reports",
    "Add a QR code to printed reports",
  ],
  Safety: [
    "Require a second person to authorise STAT results",
    "Flag changes of 25% or more from the last result",
    "Block release when QC has failed",
  ],
  Notifications: [
    "Alert on critical values",
    "Alert when a reagent has under 3 days left",
    "Alert on overdue samples",
  ],
  Security: [
    "Sign out after 15 minutes idle",
    "Ask for a password before changing prices",
    "Keep the audit trail read-only",
  ],
};

export const STAFF_ROLES = [
  "Lab director",
  "Scientist",
  "Phlebotomist",
  "Receptionist",
  "Accountant",
];

export const STAFF_PERMISSIONS = [
  "Register patients",
  "Create orders",
  "Collect samples",
  "Enter results",
  "Authorise results",
  "Release critical results",
  "Edit prices",
  "View billing",
  "Manage staff",
];

const ROLE_PERMISSIONS = {
  "Lab director": STAFF_PERMISSIONS.map(() => true),
  Scientist: [false, false, false, true, true, false, false, false, false],
  Phlebotomist: [true, false, true, false, false, false, false, false, false],
  Receptionist: [true, true, false, false, false, false, false, true, false],
  Accountant: [false, false, false, false, false, false, true, true, false],
};

const INITIAL_STOCK = [
  { n: "FBC diluent", lot: "L22", qty: 120, unit: "tests", use: 22, exp: "Mar 2027", pk: 100 },
  { n: "Potassium reagent", lot: "K07", qty: 18, unit: "tests", use: 9, exp: "Feb 2027", pk: 100 },
  { n: "Glucose reagent", lot: "G15", qty: 140, unit: "tests", use: 15, exp: "Jan 2027", pk: 200 },
  { n: "Malaria rapid test kits", lot: "M31", qty: 40, unit: "tests", use: 12, exp: "Nov 2027", pk: 50 },
];

const NEXT_STATUS = {
  Pending: "Confirmed",
  Confirmed: "Done",
  Open: "Closed",
  "In review": "Released",
  Incubating: "In review",
  Running: "In review",
  Sent: "Received",
  Due: "Active",
  Low: "Ordered",
  Ordered: "Active",
};

const SAMPLE_TRANSITIONS = {
  Pending: "Collected",
  Collected: "Received",
  Received: "Stored",
};

const TEST_COLORS = {
  EDTA: "#8b3fe0",
  Fluoride: "#8d93a1",
  Serum: "#d9a514",
  Citrate: "#3b82f6",
};

const FBC_RESULTS = [
  ["Haemoglobin", 9.8, 12, 15.5],
  ["PCV", 31, 36, 46],
  ["MCV", 71, 80, 100],
  ["MCH", 23.1, 27, 33],
  ["WBC", 6.9, 4, 11],
  ["Platelets", 412, 150, 400],
];

function createRecords() {
  return Object.fromEntries(
    Object.entries(RAW_RECORDS).map(([section, raw]) => {
      const [headings, rows] = raw.split("|");
      return [
        section,
        {
          h: headings.split(","),
          r: rows.split(";").map((row) => row.split(",")),
        },
      ];
    }),
  );
}

export function createInitialState() {
  const data = createRecords();
  const stock = INITIAL_STOCK.map((item) => ({ ...item }));
  data["Test Catalogue"].r.push(
    ["FBS", "Fasting blood sugar", "Fluoride", "₦2000", "Active"],
    ["HBA1C", "HbA1c", "EDTA", "₦8000", "Active"],
    ["LIPID", "Lipid profile", "Serum", "₦9000", "Active"],
    ["MP", "Malaria parasite", "EDTA", "₦2500", "Active"],
  );
  data.Staff.r.push(
    ["Ada Eze", "Scientist", "Main", "Feb 2027", "Active"],
    ["Tolu Bright", "Phlebotomist", "Main", "Aug 2027", "Active"],
    ["Zainab Musa", "Receptionist", "Main", "—", "Active"],
  );
  data.Inventory.r = stock.map((item) => [
    item.n,
    item.lot,
    `${item.qty} ${item.unit}`,
    item.exp,
    item.qty / item.use < 3 ? "Low" : "Active",
  ]);
  const settings = Object.fromEntries(
    Object.values(SETTINGS_GROUPS).flat().map((setting) => [setting, true]),
  );

  return {
    page: "Dashboard",
    data,
    stock,
    nextStatus: { ...NEXT_STATUS },
    sampleTransitions: { ...SAMPLE_TRANSITIONS },
    testColors: { ...TEST_COLORS },
    fbc: FBC_RESULTS.map((row) => [...row]),
    audit: [],
    selectedPatient: 0,
    orderPatient: 0,
    selectedTests: [],
    priority: "Routine",
    nextOrderNumber: 1846,
    readBackBy: "",
    resultReleased: false,
    assistantAnswer: "",
    branch: "Main branch",
    theme: "dark",
    settings,
    settingsTab: "Reporting",
    lab: {
      name: "Lakeview Diagnostics",
      addr: "12 Example Road, Abuja",
      phone: "0800 000 0000",
      footer: "Results are valid only with an authorised signature.",
      ordP: "ORD",
      invP: "INV",
    },
    integrations: {},
    roles: [...STAFF_ROLES],
    permissions: [...STAFF_PERMISSIONS],
    rolePermissions: Object.fromEntries(
      Object.entries(ROLE_PERMISSIONS).map(([role, permissions]) => [
        role,
        [...permissions],
      ]),
    ),
    selectedRole: "Scientist",
    tokens: [
      {
        name: "Doctor portal",
        scopes: ["Read results"],
        prefix: "nx_live_7Kq2",
        created: "18 Dec 2026",
        expires: "18 Mar 2027",
        lastUsed: "Never",
        status: "Active",
      },
    ],
    importHistory: [],
    lastImport: null,
    subscription: { plan: "Professional", yearly: false, requested: false },
  };
}
