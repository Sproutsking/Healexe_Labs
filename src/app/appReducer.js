function withAudit(state, changes, message) {
  return {
    ...state,
    ...changes,
    audit: [
      [new Date().toLocaleTimeString(), message],
      ...state.audit,
    ],
  };
}

function updateRows(state, section, transform) {
  const recordSet = state.data[section];
  if (!recordSet) return state;

  const rows = transform(recordSet.r);
  return {
    ...state,
    data: {
      ...state.data,
      [section]: { ...recordSet, r: rows },
    },
  };
}

function syncInventory(state, stock) {
  const rows = stock.map((item) => [
    item.n,
    item.lot,
    `${item.qty} ${item.unit}`,
    item.exp,
    item.qty / item.use < 3 ? "Low" : "Active",
  ]);
  return {
    ...state,
    stock,
    data: {
      ...state.data,
      Inventory: { ...state.data.Inventory, r: rows },
    },
  };
}

export function appReducer(state, action) {
  switch (action.type) {
    case "navigate":
      return {
        ...state,
        page: action.page,
        visibleToken: action.page === "API Tokens" ? state.visibleToken : null,
      };
    case "set-branch":
      return { ...state, branch: action.branch };
    case "set-theme":
      return { ...state, theme: action.theme };
    case "select-patient":
      return { ...state, selectedPatient: action.index };
    case "select-order-patient":
      return { ...state, orderPatient: action.index };
    case "toggle-order-test": {
      const selectedTests = state.selectedTests.includes(action.code)
        ? state.selectedTests.filter((code) => code !== action.code)
        : [...state.selectedTests, action.code];
      return { ...state, selectedTests };
    }
    case "set-priority":
      return { ...state, priority: action.priority };
    case "register-patient": {
      if (!action.name.trim()) return state;
      const data = {
        ...state.data,
        Patients: {
          ...state.data.Patients,
          r: [
            [
              action.name.trim(),
              action.ageSex.trim() || "—",
              action.phone.trim() || "—",
              action.hmo?.trim() || "Self-pay",
              "Active",
            ],
            ...state.data.Patients.r,
          ],
        },
      };
      return withAudit(
        state,
        { data, selectedPatient: 0 },
        `Patient registered: ${action.name.trim()}`,
      );
    }
    case "create-order": {
      if (!state.selectedTests.length) return state;
      const patient =
        state.data.Patients.r[action.patientIndex ?? state.orderPatient] ??
        state.data.Patients.r[0];
      if (!patient) return state;
      const tests = state.data["Test Catalogue"].r.filter((row) =>
        state.selectedTests.includes(row[0]),
      );
      if (!tests.length) return state;

      const id = `${state.lab.ordP}-${state.nextOrderNumber}`;
      const total = tests.reduce(
        (sum, row) => sum + Number(String(row[3]).replace(/\D/g, "")),
        0,
      );
      const tubes = [...new Set(tests.map((row) => row[2]))];
      const orderRows = [
        [id, patient[0], tests.map((row) => row[0]).join(" + "), state.priority, "Pending"],
        ...state.data.Orders.r,
      ];
      const sampleRows = [
        ...tubes.map((tube, index) => [
          `S-${9001 + state.data.Samples.r.length + index}`,
          patient[0],
          tube,
          "Rack —",
          "Pending",
        ]),
        ...state.data.Samples.r,
      ];
      const invoiceRows = [
        [
          `${state.lab.invP}-${501 + state.data.Billing.r.length}`,
          patient[0],
          `₦${total}`,
          patient[3] === "Self-pay" ? "Cash" : "HMO",
          "Pending",
        ],
        ...state.data.Billing.r,
      ];
      const data = {
        ...state.data,
        Orders: { ...state.data.Orders, r: orderRows },
        Samples: { ...state.data.Samples, r: sampleRows },
        Billing: { ...state.data.Billing, r: invoiceRows },
      };
      const stock = state.stock.map((item, index) => {
        const code = tests.find((row) => ({ FBC: 0, K: 1, FBS: 2, MP: 3 }[row[0]] === index));
        return code && item.qty > 0 ? { ...item, qty: item.qty - 1 } : item;
      });
      let nextState = { ...state, data, nextOrderNumber: state.nextOrderNumber + 1 };
      nextState = syncInventory(nextState, stock);
      return withAudit(
        nextState,
        { selectedTests: [], orderMessage: `${id} created with ${tubes.length} sample label(s) and an invoice.` },
        `${id} created for ${patient[0]}`,
      );
    }
    case "move-sample":
      return withAudit(
        updateRows(state, "Samples", (rows) =>
          rows.map((row, index) =>
            index === action.index && state.sampleTransitions[row.at(-1)]
              ? [...row.slice(0, -1), state.sampleTransitions[row.at(-1)]]
              : row,
          ),
        ),
        {},
        `Sample ${state.data.Samples.r[action.index]?.[0] ?? ""} moved`,
      );
    case "move-record": {
      const row = state.data[action.section]?.r[action.index];
      const next = row && state.nextStatus[row.at(-1)];
      if (!next) return state;
      return withAudit(
        updateRows(state, action.section, (rows) =>
          rows.map((item, index) =>
            index === action.index ? [...item.slice(0, -1), next] : item,
          ),
        ),
        {},
        `${action.section}: ${row[0]} moved to ${next}`,
      );
    }
    case "add-record": {
      const fields = action.values.map((value) => value.trim() || "—");
      if (!fields[0]) return state;
      const result = updateRows(state, action.section, (rows) => [
        [...fields, "Pending"],
        ...rows,
      ]);
      return withAudit(result, {}, `${action.section}: added ${fields[0]}`);
    }
    case "release-result": {
      const result = updateRows(state, "Orders", (rows) =>
        rows.map((row) =>
          row[0] === "ORD-1842" ? [...row.slice(0, -1), "Released"] : row,
        ),
      );
      return withAudit(
        { ...result, resultReleased: true },
        {},
        "ORD-1842 authorised and released",
      );
    }
    case "record-readback":
      if (!action.name.trim()) return state;
      return withAudit(
        { ...state, readBackBy: action.name.trim() },
        {},
        `ORD-1841 potassium read back by ${action.name.trim()}`,
      );
    case "receive-stock": {
      const item = state.stock[action.index];
      if (!item) return state;
      const stock = state.stock.map((entry, index) =>
        index === action.index ? { ...entry, qty: entry.qty + entry.pk } : entry,
      );
      return withAudit(
        syncInventory(state, stock),
        {},
        `Received ${item.pk} ${item.n}`,
      );
    }
    case "draft-reorder": {
      const item = state.stock[action.index];
      if (!item) return state;
      return withAudit(
        { ...state, inventoryMessage: `Reorder drafted for ${item.pk} ${item.n}. Nothing was sent.` },
        {},
        `Reorder drafted: ${item.n}`,
      );
    }
    case "pay-invoice":
      return withAudit(
        updateRows(state, "Billing", (rows) =>
          rows.map((row, index) =>
            index === action.index
              ? [row[0], row[1], row[2], action.method, "Paid"]
              : row,
          ),
        ),
        {},
        `Invoice ${state.data.Billing.r[action.index]?.[0] ?? ""} paid by ${action.method}`,
      );
    case "claim-invoice": {
      const invoice = state.data.Billing.r[action.index];
      if (!invoice) return state;
      let result = updateRows(state, "Billing", (rows) =>
        rows.map((row, index) =>
          index === action.index ? [...row.slice(0, -1), "Claimed"] : row,
        ),
      );
      result = updateRows(result, "HMO Claims", (rows) => [
        [
          `C-${90 + rows.length}`,
          "Sample HMO",
          invoice[1],
          invoice[2],
          "Pending",
        ],
        ...rows,
      ]);
      return withAudit(result, {}, `${invoice[0]} sent to HMO claims`);
    }
    case "toggle-setting": {
      const value = !state.settings[action.setting];
      return withAudit(
        {
          ...state,
          settings: { ...state.settings, [action.setting]: value },
        },
        {},
        `Setting ${value ? "on" : "off"}: ${action.setting}`,
      );
    }
    case "set-settings-tab":
      return { ...state, settingsTab: action.tab };
    case "set-lab-field":
      return {
        ...state,
        lab: { ...state.lab, [action.field]: action.value },
      };
    case "toggle-integration": {
      const value = !state.integrations[action.name];
      return withAudit(
        {
          ...state,
          integrations: { ...state.integrations, [action.name]: value },
        },
        {},
        `Integration ${value ? "set up (demo)" : "disconnected"}: ${action.name}`,
      );
    }
    case "add-staff": {
      if (!action.name.trim()) return state;
      const result = updateRows(state, "Staff", (rows) => [
        [action.name.trim(), action.role, "Main", "—", "Active"],
        ...rows,
      ]);
      return withAudit(result, {}, `Staff added: ${action.name.trim()}`);
    }
    case "toggle-permission": {
      const current = state.rolePermissions[action.role];
      if (!current || action.role === "Lab director") return state;
      const rolePermissions = {
        ...state.rolePermissions,
        [action.role]: current.map((allowed, index) =>
          index === action.index ? !allowed : allowed,
        ),
      };
      return withAudit(
        { ...state, rolePermissions },
        {},
        `${action.role}: ${state.permissions[action.index]} ${
          rolePermissions[action.role][action.index] ? "allowed" : "removed"
        }`,
      );
    }
    case "set-selected-role":
      return { ...state, selectedRole: action.role };
    case "record-import": {
      const section = action.kind === "Patients" ? "Patients" : "Test Catalogue";
      const rows = action.rows.map((row) =>
        action.kind === "Patients"
          ? [row.Name, row["Age/Sex"] || "—", row.Phone || "—", row.HMO || "Self-pay", "Active"]
          : [row.Code, row.Test, row.Sample || "—", row.Price ? `₦${row.Price}` : "—", "Active"],
      );
      const data = {
        ...state.data,
        [section]: {
          ...state.data[section],
          r: [...rows, ...state.data[section].r],
        },
        "Data Import": {
          ...state.data["Data Import"],
          r: [
            [action.fileName, action.kind, String(rows.length), action.date, "Imported"],
            ...state.data["Data Import"].r,
          ],
        },
      };
      return withAudit(
        { ...state, data, lastImport: { kind: action.kind, count: rows.length } },
        {},
        `Imported ${rows.length} ${action.kind} row(s) from ${action.fileName}`,
      );
    }
    case "undo-import": {
      if (!state.lastImport) return state;
      const section = state.lastImport.kind === "Patients" ? "Patients" : "Test Catalogue";
      const result = updateRows(state, section, (rows) =>
        rows.slice(state.lastImport.count),
      );
      const dataImport = result.data["Data Import"];
      const data = {
        ...result.data,
        "Data Import": {
          ...dataImport,
          r: dataImport.r.map((row, index) =>
            index === 0 ? [...row.slice(0, -1), "Undone"] : row,
          ),
        },
      };
      return withAudit(
        { ...result, data, lastImport: null },
        {},
        `Undid import of ${state.lastImport.count} ${state.lastImport.kind} row(s)`,
      );
    }
    case "add-token":
      return withAudit(
        {
          ...state,
          tokens: [action.token, ...state.tokens],
          visibleToken: action.token.secret,
        },
        {},
        `API token created: ${action.token.name}`,
      );
    case "revoke-token":
      return withAudit(
        {
          ...state,
          tokens: state.tokens.map((token, index) =>
            index === action.index ? { ...token, status: "Revoked" } : token,
          ),
        },
        {},
        `API token revoked: ${state.tokens[action.index]?.name ?? ""}`,
      );
    case "select-plan":
      return {
        ...state,
        subscription: { ...state.subscription, plan: action.plan, requested: false },
      };
    case "set-billing-cycle":
      return {
        ...state,
        subscription: { ...state.subscription, yearly: action.yearly },
      };
    case "request-subscription":
      return {
        ...state,
        subscription: { ...state.subscription, requested: true },
      };
    case "answer-assistant":
      return {
        ...state,
        assistantAnswer:
          action.question === "attention"
            ? `${
                state.readBackBy
                  ? "No critical call-back pending"
                  : "Potassium read-back is pending"
              }. ${state.data.Inventory.r.filter((row) => row.at(-1) === "Low").length} item(s) low on stock.`
            : `${state.data.Billing.r.filter((row) => row.at(-1) === "Pending").length} invoice(s) and ${state.data["HMO Claims"].r.filter((row) => row.at(-1) === "Pending").length} HMO claim(s) pending.`,
      };
    default:
      return state;
  }
}
