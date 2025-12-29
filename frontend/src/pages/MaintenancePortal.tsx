// frontend/src/pages/MaintenancePortal.tsx

import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import axios from "axios";

type StatusFilter = "all" | "pending" | "approved";

type SectionKey =
  | "home"
  | "maintenance_requests"
  | "work_orders"
  | "assets_equipment"
  | "technician_directory"
  | "schedules"
  | "all_bugs"
  | "report_bug"
  | "settings";

export type MaintenanceRow = {
  id: string;
  customer: string;
  reference?: string | null;
  type: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Pending" | "Approved" | "In Queue" | "Viewed" | "Maintenance Requested" | "Implementing Actions" | "Completed";
  owner: string;
  dateCreated: string;
  dateRequired: string;
  estCost: string;
  poNumber?: string | null;
  actualCost?: string | null;
  linkedRequestId?: number | null;
};

type WorkOrder = {
  id: string;
  title: string;
  priority: "Low" | "Medium" | "High";
  status: "Not Started" | "In Progress" | "Blocked" | "Done";
  assignee: string;
  dueDate: string;
};

type Asset = {
  id: string;
  name: string;
  location: string;
  status: "Operational" | "Needs Service" | "Out of Service";
  lastServiceDate: string;
};

type Technician = {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  shift: string;
};

type Bug = {
  id: string;
  title: string;
  description: string;
  severity: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
  createdBy: string;
};

type Theme = "dark" | "light";

export const mockMaintenanceRows: MaintenanceRow[] = [
  {
    id: "MR-00124",
    customer: "Building A – Unit 304",
    reference: "REQ-2025-0001",
    type: "Leak – Bathroom",
    priority: "High",
    status: "Pending",
    owner: "Miguel Santos",
    dateCreated: "2025-11-28T09:15:00",
    dateRequired: "2025-12-10",
    estCost: "$180.00",
    poNumber: null,
    actualCost: null,
  },
  {
    id: "MR-00118",
    customer: "Building B – Unit 110",
    reference: "REQ-2025-0002",
    type: "AC – Not Cooling",
    priority: "Medium",
    status: "Approved",
    owner: "Sarah Lee",
    dateCreated: "2025-11-25T14:30:00",
    dateRequired: "2025-12-06",
    estCost: "$250.00",
    poNumber: "PO-45812",
    actualCost: "$243.50",
  },
  {
    id: "MR-00102",
    customer: "Common Area – Lobby",
    reference: "REQ-2025-0003",
    type: "Lighting – Flickering",
    priority: "Low",
    status: "Pending",
    owner: "John Smith",
    dateCreated: "2025-11-20T16:45:00",
    dateRequired: "2025-12-04",
    estCost: "$95.00",
    poNumber: null,
    actualCost: null,
  },
];

type RequestStatus = "in_queue" | "viewed" | "maintenance_requested" | "implementing_actions" | "completed";
type PreferredTimeWindow = "anytime" | "morning" | "afternoon" | "evening";

const mockWorkOrders: WorkOrder[] = [
  {
    id: "WO-2201",
    title: "Replace lobby light fixtures",
    priority: "Medium",
    status: "In Progress",
    assignee: "John Smith",
    dueDate: "2025-12-08",
  },
  {
    id: "WO-2202",
    title: "Seasonal HVAC inspection – Building A",
    priority: "High",
    status: "Not Started",
    assignee: "Sarah Lee",
    dueDate: "2025-12-15",
  },
  {
    id: "WO-2203",
    title: "Clean dryer vents – Building C",
    priority: "Low",
    status: "Blocked",
    assignee: "External Vendor",
    dueDate: "2025-12-20",
  },
];

const mockAssets: Asset[] = [
  {
    id: "AS-1001",
    name: "Roof-top HVAC Unit – A1",
    location: "Building A – Roof",
    status: "Operational",
    lastServiceDate: "2025-10-02",
  },
  {
    id: "AS-1002",
    name: "Main Boiler",
    location: "Mechanical Room – B",
    status: "Needs Service",
    lastServiceDate: "2025-08-19",
  },
  {
    id: "AS-1003",
    name: "Fire Pump",
    location: "Basement – Central",
    status: "Operational",
    lastServiceDate: "2025-09-11",
  },
];

const mockTechnicians: Technician[] = [
  {
    id: "T-01",
    name: "John Smith",
    role: "Lead Maintenance Tech",
    phone: "(555) 010-1234",
    email: "john.smith@example.com",
    shift: "Mon–Fri, 8am–5pm",
  },
  {
    id: "T-02",
    name: "Sarah Lee",
    role: "HVAC Specialist",
    phone: "(555) 010-5678",
    email: "sarah.lee@example.com",
    shift: "Tue–Sat, 10am–7pm",
  },
  {
    id: "T-03",
    name: "Miguel Santos",
    role: "General Maintenance",
    phone: "(555) 010-9012",
    email: "miguel.santos@example.com",
    shift: "Mon–Fri, 12pm–9pm",
  },
];

const initialBugs: Bug[] = [
  {
    id: "BUG-001",
    title: "Cannot update maintenance status from tablet",
    description:
      "On the maintenance iPad, the status dropdown sometimes does not open on the first tap.",
    severity: "Medium",
    status: "Open",
    createdAt: "2025-12-01 09:14",
    createdBy: "Arsalan Ali",
  },
  {
    id: "BUG-002",
    title: "Export to CSV duplicates header row",
    description:
      "When exporting the maintenance table, the header row is repeated on page 2.",
    severity: "Low",
    status: "In Progress",
    createdAt: "2025-11-29 14:22",
    createdBy: "QA – Internal",
  },
  {
    id: "BUG-003",
    title: "Dark mode text too low contrast in sidebar",
    description:
      "On some monitors, sidebar section labels look almost invisible.",
    severity: "High",
    status: "Resolved",
    createdAt: "2025-11-20 11:45",
    createdBy: "Property Manager",
  },
];

const applyThemeVars = (theme: Theme) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (theme === "dark") {
    root.style.setProperty("--bg", "#020617");
    root.style.setProperty("--bg-elevated", "#020617");
    root.style.setProperty("--card-bg", "#020617");
    root.style.setProperty("--card-bg-soft", "#020617");
    root.style.setProperty("--border-subtle", "#1f2937");
    root.style.setProperty("--text-main", "#f9fafb");
    root.style.setProperty("--text-muted", "#9ca3af");
    root.style.setProperty("--accent-start", "#f97316");
    root.style.setProperty("--accent-mid", "#ec4899");
    root.style.setProperty("--accent-end", "#3b82f6");
    root.style.setProperty("--primary", "#3b82f6");
    root.style.setProperty("--primary-hover", "#60a5fa");
    root.style.setProperty("--danger", "#f97373");
    root.style.setProperty("--success", "#22c55e");
    root.style.setProperty("--shadow-soft", "0 18px 45px rgba(0, 0, 0, 0.65)");
    root.style.setProperty("--success", "#22c55e");
    root.style.setProperty("--shadow-soft", "0 18px 45px rgba(0, 0, 0, 0.65)");
    root.style.setProperty("--calendar-icon-invert", "1");
  } else {
    root.style.setProperty("--bg", "#f3f4f6");
    root.style.setProperty("--bg-elevated", "#ffffff");
    root.style.setProperty("--card-bg", "#ffffff");
    root.style.setProperty("--card-bg-soft", "#f9fafb");
    root.style.setProperty("--border-subtle", "#e5e7eb");
    root.style.setProperty("--text-main", "#020617");
    root.style.setProperty("--text-muted", "#6b7280");
    root.style.setProperty("--accent-start", "#f97316");
    root.style.setProperty("--accent-mid", "#ec4899");
    root.style.setProperty("--accent-end", "#3b82f6");
    root.style.setProperty("--primary", "#2563eb");
    root.style.setProperty("--primary-hover", "#1d4ed8");
    root.style.setProperty("--danger", "#dc2626");
    root.style.setProperty("--success", "#16a34a");
    root.style.setProperty(
      "--shadow-soft",
      "0 14px 35px rgba(15, 23, 42, 0.18)"
    );
    root.style.setProperty("--calendar-icon-invert", "0");
  }
};

const MaintenancePortal: React.FC = () => {
  const { user, logout, token } = useAuth();
  const displayName = user?.name || "Maintenance User";
  const displayEmail = user?.email || "maintenance@example.com";

  const [activeSection, setActiveSection] = useState<SectionKey>("home");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"open" | "all">("open");

  // Maintenance Requests State
  const [requests, setRequests] = useState<MaintenanceRow[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kefiat_maintenance_requests");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse saved requests", e);
        }
      }
    }
    return mockMaintenanceRows;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("kefiat_maintenance_requests", JSON.stringify(requests));
    }
  }, [requests]);

  const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<string | null>(null);
  const [availableRequestIds, setAvailableRequestIds] = useState<{ id: number; unit: string }[]>([]);

  const handleDeleteJob = () => {
    if (jobToDelete) {
      setRequests(previous => previous.filter(r => r.id !== jobToDelete));
      setJobToDelete(null);
    }
  };

  const [createJobForm, setCreateJobForm] = useState({
    building: "",
    apt: "",
    category: "General",
    status: "In Queue" as MaintenanceRow["status"],
    dateRequired: "",
    accessInstructions: "",
    timePreference: "anytime" as PreferredTimeWindow,
    associatedRequestId: null as number | null,
  });

  // Fetch available request IDs from API
  useEffect(() => {
    const fetchRequestIds = async () => {
      try {
        const token = localStorage.getItem("kefiat_token");
        if (!token) return;

        const api = axios.create({
          baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000",
        });

        const response = await api.get("/requests", {
          headers: { Authorization: `Bearer ${token}` },
        });


        // Extract id and unit from requests, filter to only active ones
        console.log("All requests from API:", response.data);
        const ids = response.data
          .filter((req: any) => {
            const isActive = req.status !== "Completed" && req.status !== "Resolved";
            console.log(`Request #${req.id}: status="${req.status}", isActive=${isActive}`);
            return isActive;
          })
          .map((req: any) => ({
            id: req.id,
            unit: req.unit || "Unknown"
          }));
        console.log("Filtered to active requests:", ids);
        setAvailableRequestIds(ids);
      } catch (error) {
        console.error("Failed to fetch request IDs:", error);
      }
    };

    fetchRequestIds();
  }, [user]);

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createJobForm.building || !createJobForm.apt) {
      alert("Building and Apt # are required.");
      return;
    }

    const newId = requests.length > 0
      ? `MR-${String(Math.max(...requests.map(r => parseInt(r.id.replace("MR-", "")) || 0)) + 1).padStart(5, "0")}`
      : "MR-00001";

    const newJob: MaintenanceRow = {
      id: newId,
      customer: `${createJobForm.building} – Unit ${createJobForm.apt}`,
      reference: `REQ-${new Date().getFullYear()}-${String(requests.length + 1).padStart(4, "0")}`,
      type: `${createJobForm.category}`,
      priority: "Medium", // Default to Medium, or add to form if needed
      status: createJobForm.status,
      owner: "Unassigned",
      dateCreated: new Date().toISOString(),
      dateRequired: createJobForm.dateRequired || new Date().toISOString().split('T')[0],
      estCost: "—",
      poNumber: null,
      actualCost: null,
      linkedRequestId: createJobForm.associatedRequestId,
    };

    setRequests(prev => [newJob, ...prev]);
    setIsCreateJobModalOpen(false);

    // Reset form
    setCreateJobForm({
      building: "",
      apt: "",
      category: "General",
      status: "In Queue",
      dateRequired: "",
      accessInstructions: "",
      timePreference: "anytime",
      associatedRequestId: null,
    });
  };

  const [bugs, setBugs] = useState<Bug[]>(initialBugs);
  const [bugTitle, setBugTitle] = useState("");
  const [bugDescription, setBugDescription] = useState("");
  const [bugSeverity, setBugSeverity] = useState<"Low" | "Medium" | "High">(
    "Medium"
  );

  const [settingsNotificationsEnabled, setSettingsNotificationsEnabled] =
    useState<boolean>(true);
  const [settingsShowIds, setSettingsShowIds] = useState<boolean>(false);

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "dark";
    const stored = window.localStorage.getItem("kefiat-theme");
    if (stored === "dark" || stored === "light") return stored;
    return "dark";
  });

  useEffect(() => {
    applyThemeVars(theme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("kefiat-theme", theme);
    }
  }, [theme]);

  const filteredMaintenanceRows = useMemo(() => {
    return requests.filter((row) => {
      if (tab === "open" && row.status === "Completed") return false;
      if (statusFilter === "pending" && row.status !== "Pending") return false;
      if (statusFilter === "approved" && row.status !== "Approved")
        return false;
      if (!search.trim()) return true;

      const q = search.toLowerCase();
      return (
        row.id.toLowerCase().includes(q) ||
        row.customer.toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q) ||
        (row.priority && row.priority.toLowerCase().includes(q)) ||
        row.owner.toLowerCase().includes(q)
      );
    });
  }, [requests, tab, statusFilter, search]);

  const handleBugSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!bugTitle.trim() || !bugDescription.trim()) return;

    const now = new Date();
    const id = `BUG-${String(bugs.length + 1).padStart(3, "0")}`;

    const newBug: Bug = {
      id,
      title: bugTitle.trim(),
      description: bugDescription.trim(),
      severity: bugSeverity,
      status: "Open",
      createdAt: now.toLocaleString(),
      createdBy: displayName,
    };

    setBugs((prev) => [newBug, ...prev]);
    setBugTitle("");
    setBugDescription("");
    setBugSeverity("Medium");
  };

  const toggleBugStatus = (id: string) => {
    setBugs((prev) =>
      prev.map((bug) => {
        if (bug.id !== id) return bug;
        if (bug.status === "Open") return { ...bug, status: "In Progress" };
        if (bug.status === "In Progress") return { ...bug, status: "Resolved" };
        return bug;
      })
    );
  };

  const getSectionTitle = (): string => {
    switch (activeSection) {
      case "home":
        return "Kefiat Maintenance Hub";
      case "maintenance_requests":
        return "Maintenance Jobs";
      case "work_orders":
        return "Work Orders";
      case "assets_equipment":
        return "Assets & Equipment";
      case "technician_directory":
        return "Technician Directory";
      case "schedules":
        return "Schedules";
      case "all_bugs":
        return "Bug Tracking – All Bugs";
      case "report_bug":
        return "Report a Bug";
      case "settings":
        return "Portal Settings";
      default:
        return "Kefiat Maintenance Hub";
    }
  };

  const getSectionSubtitle = (): string => {
    switch (activeSection) {
      case "home":
        return "At-a-glance view of your maintenance operation. Use the sidebar to drill into requests, work orders, assets, and more.";
      case "maintenance_requests":
        return "Filter, review, and triage live maintenance jobs coming in from tenants.";
      case "work_orders":
        return "Track internal work orders, priorities, and who is responsible for each task.";
      case "assets_equipment":
        return "Quick reference for critical building equipment, service status, and locations.";
      case "technician_directory":
        return "Who is on shift and how to reach them when something breaks.";
      case "schedules":
        return "Eye-level view of this week’s assignments and recurring maintenance.";
      case "all_bugs":
        return "Internal bug log so your team can track issues with the Kefiat platform itself.";
      case "report_bug":
        return "Log a new issue so the product team can reproduce and fix it.";
      case "settings":
        return "Adjust how the maintenance portal behaves for your team.";
      default:
        return "";
    }
  };

  const renderHomeSection = () => {
    const openCount = requests.filter(
      (row) => row.status === "Pending" || row.status === "In Queue"
    ).length;
    const approvedCount = requests.filter(
      (row) => row.status === "Approved"
    ).length;

    return (
      <>
        <div className="mp-kpi-row">
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Open Requests</p>
            <p className="mp-kpi-value">{openCount}</p>
            <p className="mp-kpi-meta">Waiting on a technician</p>
          </div>
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Approved Requests</p>
            <p className="mp-kpi-value">{approvedCount}</p>
            <p className="mp-kpi-meta">Ready to work</p>
          </div>
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Active Work Orders</p>
            <p className="mp-kpi-value">
              {
                mockWorkOrders.filter(
                  (wo) => wo.status === "In Progress" || wo.status === "Blocked"
                ).length
              }
            </p>
            <p className="mp-kpi-meta">In-flight tasks</p>
          </div>
        </div>

        <div className="mp-kpi-row">
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Today’s Focus</p>
            <p className="mp-kpi-meta">
              A short list of things your team should care about right now.
            </p>
            <ul>
              <li>✅ Verify high-priority HVAC tickets are assigned.</li>
              <li>🔧 Review work orders due in the next 3 days.</li>
              <li>🧹 Confirm common-area issues (lobby, hallways) are set.</li>
            </ul>
          </div>
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Quick Glance</p>
            <p className="mp-kpi-meta">
              These numbers are placeholder-only for now but wired in for later
              analytics.
            </p>
            <div>
              <div>Avg. Close Time: 2.4 days</div>
              <div>On-Time Completion: 91%</div>
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderMaintenanceRequestsSection = () => {
    return (
      <>
        <div className="mp-kpi-row">
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Open Requests</p>
            <p className="mp-kpi-value">
              {
                requests.filter((row) => row.status === "Pending" || row.status === "In Queue")
                  .length
              }
            </p>
            <p className="mp-kpi-meta">Active requests from tenants</p>
          </div>
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Total Requests</p>
            <p className="mp-kpi-value">{requests.length}</p>
            <p className="mp-kpi-meta">All time (mock data)</p>
          </div>
        </div>

        <div className="mp-table-card">
          <div className="mp-table-top" style={{ alignItems: "center" }}>
            <h3 className="mp-table-title" style={{ marginBottom: 0 }}>Maintenance Jobs</h3>

            <div className="mp-table-actions" style={{ display: "flex", alignItems: "center", gap: 16 }}>

              <div className="mp-tabs" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className={`mp-tab-btn ${tab === "open" ? "mp-tab-btn-active" : ""
                    }`}
                  onClick={() => setTab("open")}
                >
                  Open Requests
                </button>
                <button
                  type="button"
                  className={`mp-tab-btn ${tab === "all" ? "mp-tab-btn-active" : ""
                    }`}
                  onClick={() => setTab("all")}
                >
                  All Requests
                </button>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ position: "relative" }}>
                  <svg
                    style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}
                    width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                  </svg>
                  <select
                    className="mp-toolbar-select"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as StatusFilter)
                    }
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending only</option>
                    <option value="approved">Approved only</option>
                  </select>
                </div>

                <div style={{ position: "relative" }}>
                  <svg
                    style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}
                    width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                  <input
                    className="mp-toolbar-input"
                    placeholder="Search…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <style>{`
              .mp-toolbar-select, .mp-toolbar-input {
                background: var(--bg-elevated);
                border: 1px solid var(--border-subtle);
                color: var(--text-main);
                padding: 8px 12px 8px 36px; /* Space for icon */
                border-radius: 8px;
                font-size: 13px;
                height: 36px;
                outline: none;
                transition: all 0.2s;
                font-family: inherit;
              }
              .mp-toolbar-select:focus, .mp-toolbar-input:focus {
                border-color: var(--primary);
                box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
              }
              .mp-toolbar-select {
                 appearance: none;
                 cursor: pointer;
                 padding-right: 32px;
                 background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
                 background-repeat: no-repeat;
                 background-position: right 12px center;
              }
              .mp-toolbar-input {
                min-width: 240px;
              }
              .mp-toolbar-input::placeholder {
                color: var(--text-muted);
              }
            `}</style>
          </div>

          <div className="mp-table-wrapper">
            <table className="mp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tenant Location</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>REQ. ID</th>
                  <th>Assigned</th>
                  <th>Date Created</th>
                  <th>Date Required</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaintenanceRows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="mp-table-empty">
                      No requests match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredMaintenanceRows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>
                        <div className="mp-table-main">{row.customer}</div>
                        {row.reference && (
                          <div className="mp-table-sub">{row.reference}</div>
                        )}
                      </td>
                      <td>
                        <select
                          value={row.type}
                          onChange={(e) => {
                            setRequests(prev => prev.map(r =>
                              r.id === row.id ? { ...r, type: e.target.value } : r
                            ));
                          }}
                          style={{
                            background: 'var(--bg-elevated)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-main)',
                            padding: '6px 8px',
                            borderRadius: '6px',
                            fontSize: '13px',
                            cursor: 'pointer',
                            outline: 'none',
                            transition: 'all 0.2s'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                          onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
                        >
                          {["Plumbing", "Electrical", "HVAC", "Appliance", "General", "Pest Control", "Locksmith", "Leak – Bathroom", "AC – Not Cooling", "Lighting – Flickering", "Other"].map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          value={row.priority}
                          onChange={(e) => {
                            setRequests(prev => prev.map(r =>
                              r.id === row.id ? { ...r, priority: e.target.value as MaintenanceRow['priority'] } : r
                            ));
                          }}
                          style={{
                            background: 'transparent',
                            border: '1px solid var(--border-subtle)',
                            color: row.priority === "High" || row.priority === "Critical" ? "#ef4444"
                              : row.priority === "Medium" ? "#f59e0b"
                                : "#10b981",
                            padding: '6px 8px',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            outline: 'none',
                            transition: 'all 0.2s'
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                          onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </td>
                      <td>
                        {row.linkedRequestId ? (
                          <span style={{ color: 'var(--text-main)', fontSize: '13px' }}>#{row.linkedRequestId}</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>—</span>
                        )}
                      </td>
                      <td>{row.owner}</td>
                      <td>
                        <div>{row.dateCreated.split('T')[0]}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {new Date(row.dateCreated).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            timeZone: 'America/Chicago',
                            timeZoneName: 'short'
                          })}
                        </div>
                      </td>
                      <td>{row.dateRequired}</td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="mp-escalate-btn"
                            onClick={(event) => {
                              event.stopPropagation();
                              const url = `/maintenance/requests/${encodeURIComponent(
                                row.id
                              )}`;
                              window.open(url, "_blank", "noopener,noreferrer");
                            }}
                          >
                            Escalate
                          </button>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setJobToDelete(row.id); }}
                            style={{
                              background: "rgba(239, 68, 68, 0.1)",
                              color: "#ef4444",
                              border: "none",
                              borderRadius: 4,
                              width: 32,
                              height: 32,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              fontSize: 16
                            }}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  };

  const renderWorkOrdersSection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">Work Orders</h3>
            <p className="mp-table-subtitle">
              Internal tasks linked to maintenance requests and recurring jobs.
            </p>
          </div>
        </div>

        <div className="mp-table-wrapper">
          <table className="mp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {mockWorkOrders.map((wo) => (
                <tr key={wo.id}>
                  <td>{wo.id}</td>
                  <td>{wo.title}</td>
                  <td>{wo.priority}</td>
                  <td>{wo.status}</td>
                  <td>{wo.assignee}</td>
                  <td>{wo.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderAssetsSection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">Assets &amp; Equipment</h3>
            <p className="mp-table-subtitle">
              High-level equipment list with service status (mock data only).
            </p>
          </div>
        </div>

        <div className="mp-table-wrapper">
          <table className="mp-table">
            <thead>
              <tr>
                <th>Asset ID</th>
                <th>Name</th>
                <th>Location</th>
                <th>Status</th>
                <th>Last Service Date</th>
              </tr>
            </thead>
            <tbody>
              {mockAssets.map((asset) => (
                <tr key={asset.id}>
                  <td>{asset.id}</td>
                  <td>{asset.name}</td>
                  <td>{asset.location}</td>
                  <td>{asset.status}</td>
                  <td>{asset.lastServiceDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTechnicianDirectorySection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">Technician Directory</h3>
            <p className="mp-table-subtitle">
              Who is on your maintenance team and how to reach them.
            </p>
          </div>
        </div>

        <div className="mp-kpi-row">
          {mockTechnicians.map((tech) => (
            <div key={tech.id} className="mp-kpi-card">
              <p className="mp-kpi-label">{tech.name}</p>
              <p className="mp-kpi-meta">{tech.role}</p>
              <p className="mp-kpi-meta">{tech.phone}</p>
              <p className="mp-kpi-meta">{tech.email}</p>
              <p className="mp-kpi-meta">{tech.shift}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderSchedulesSection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">Weekly Schedules</h3>
            <p className="mp-table-subtitle">
              Lightweight placeholder schedule – ready to be wired to a real
              calendar.
            </p>
          </div>
        </div>

        <div className="mp-kpi-row">
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Today</p>
            <ul>
              <li>09:00 – 11:00 · Lobby lighting repair (John)</li>
              <li>13:00 – 15:00 · A/C diagnostics – B110 (Sarah)</li>
            </ul>
          </div>
          <div className="mp-kpi-card">
            <p className="mp-kpi-label">Tomorrow</p>
            <ul>
              <li>10:00 – 12:00 · Boiler inspection (Miguel)</li>
              <li>14:00 – 16:00 · Preventive HVAC check – A building</li>
            </ul>
          </div>
        </div>
      </div>
    );
  };

  const renderAllBugsSection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">All Bugs</h3>
            <p className="mp-table-subtitle">
              Internal log of platform issues. This is local-only for now but
              fully interactive.
            </p>
          </div>
        </div>

        <div className="mp-table-wrapper">
          <table className="mp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Created</th>
                <th>Reporter</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bugs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="mp-table-empty">
                    No bugs have been logged yet.
                  </td>
                </tr>
              ) : (
                bugs.map((bug) => (
                  <tr key={bug.id}>
                    <td>{bug.id}</td>
                    <td>{bug.title}</td>
                    <td>{bug.severity}</td>
                    <td>{bug.status}</td>
                    <td>{bug.createdAt}</td>
                    <td>{bug.createdBy}</td>
                    <td>
                      {bug.status !== "Resolved" && (
                        <button
                          type="button"
                          className="mp-primary-btn"
                          onClick={() => toggleBugStatus(bug.id)}
                        >
                          Advance Status
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderReportBugSection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">Report a Bug</h3>
            <p className="mp-table-subtitle">
              This form only stores data locally for now, but the flow is wired
              like a real bug submission.
            </p>
          </div>
        </div>

        <form onSubmit={handleBugSubmit}>
          <div className="mp-kpi-row">
            <div className="mp-kpi-card">
              <label className="mp-kpi-label">
                Title
                <input
                  className="mp-input"
                  value={bugTitle}
                  onChange={(e) => setBugTitle(e.target.value)}
                  placeholder="Short summary of the issue"
                />
              </label>
            </div>
            <div className="mp-kpi-card">
              <label className="mp-kpi-label">
                Severity
                <select
                  className="mp-select"
                  value={bugSeverity}
                  onChange={(e) =>
                    setBugSeverity(e.target.value as "Low" | "Medium" | "High")
                  }
                >
                  <option value="Low">Low – cosmetic or minor</option>
                  <option value="Medium">Medium – affects workflow</option>
                  <option value="High">High – blocks critical path</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mp-kpi-row">
            <div className="mp-kpi-card">
              <label className="mp-kpi-label">
                Description
                <textarea
                  className="mp-input"
                  style={{ minHeight: 120, resize: "vertical" }}
                  value={bugDescription}
                  onChange={(e) => setBugDescription(e.target.value)}
                  placeholder="What were you doing, what happened, and what did you expect?"
                />
              </label>
            </div>
          </div>

          <button className="mp-primary-btn" type="submit">
            Submit Bug
          </button>
        </form>
      </div>
    );
  };

  const renderSettingsSection = () => {
    return (
      <div className="mp-table-card">
        <div className="mp-table-top">
          <div>
            <h3 className="mp-table-title">Portal Settings</h3>
            <p className="mp-table-subtitle">
              These toggles are front-end only right now but mimic real
              preferences.
            </p>
          </div>
        </div>

        <div className="mp-kpi-row">
          <div className="mp-kpi-card">
            <div className="mp-kpi-label">Email notifications</div>
            <div className="mp-kpi-meta">
              Send an email when a new request is assigned to a technician.
            </div>
            <button
              type="button"
              className="mp-topbar-toggle"
              onClick={() => setSettingsNotificationsEnabled((prev) => !prev)}
            >
              <span className="mp-toggle-track">
                <span className="mp-toggle-thumb" />
              </span>
              <span className="mp-toggle-label">
                {settingsNotificationsEnabled ? "On" : "Off"}
              </span>
            </button>
          </div>

          <div className="mp-kpi-card">
            <div className="mp-kpi-label">Show internal IDs</div>
            <div className="mp-kpi-meta">
              Display internal IDs next to public-facing request numbers.
            </div>
            <button
              type="button"
              className="mp-topbar-toggle"
              onClick={() => setSettingsShowIds((prev) => !prev)}
            >
              <span className="mp-toggle-track">
                <span className="mp-toggle-thumb" />
              </span>
              <span className="mp-toggle-label">
                {settingsShowIds ? "Shown" : "Hidden"}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case "home":
        return renderHomeSection();
      case "maintenance_requests":
        return renderMaintenanceRequestsSection();
      case "work_orders":
        return renderWorkOrdersSection();
      case "assets_equipment":
        return renderAssetsSection();
      case "technician_directory":
        return renderTechnicianDirectorySection();
      case "schedules":
        return renderSchedulesSection();
      case "all_bugs":
        return renderAllBugsSection();
      case "report_bug":
        return renderReportBugSection();
      case "settings":
        return renderSettingsSection();
      default:
        return renderHomeSection();
    }
  };

  const sidebarLinkClass = (section: SectionKey) =>
    `mp-sidebar-link ${activeSection === section
      ? "mp-sidebar-link-selected mp-sidebar-link-active"
      : ""
    }`;

  // Cream color for active section text
  const ACTIVE_CREAM = "#fef3c7";

  const sidebarLinkStyle = (
    section: SectionKey
  ): React.CSSProperties | undefined =>
    activeSection === section ? { color: ACTIVE_CREAM } : undefined;

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div
      className="mp-shell"
      style={
        theme === "light"
          ? { backgroundColor: "#f3f4f6", color: "#020617" }
          : undefined
      }
    >
      <aside
        className="mp-sidebar"
        style={
          theme === "light"
            ? {
              background: "#ffffff",
              borderRight: "1px solid #e5e7eb",
            }
            : undefined
        }
      >
        <div className="mp-sidebar-header">
          <div className="mp-sidebar-logo-block">
            <div className="mp-sidebar-logo-icon">▢</div>
            <div className="mp-sidebar-logo-text">Kefiat AM</div>
            <div className="mp-sidebar-logo-badge">BETA</div>
          </div>
        </div>

        <nav className="mp-sidebar-nav">
          <div className="mp-sidebar-section">
            <div className="mp-sidebar-section-label">Navigation</div>
            <button
              className={sidebarLinkClass("home")}
              style={sidebarLinkStyle("home")}
              onClick={() => setActiveSection("home")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Home
            </button>
          </div>

          <div className="mp-sidebar-section">
            <div className="mp-sidebar-section-label">Maintenance</div>
            <button
              className={sidebarLinkClass("maintenance_requests")}
              style={sidebarLinkStyle("maintenance_requests")}
              onClick={() => setActiveSection("maintenance_requests")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Maintenance Jobs
            </button>
            <button
              className={sidebarLinkClass("work_orders")}
              style={sidebarLinkStyle("work_orders")}
              onClick={() => setActiveSection("work_orders")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Work Orders
            </button>
            <button
              className={sidebarLinkClass("assets_equipment")}
              style={sidebarLinkStyle("assets_equipment")}
              onClick={() => setActiveSection("assets_equipment")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Assets &amp; Equipment
            </button>
          </div>

          <div className="mp-sidebar-section">
            <div className="mp-sidebar-section-label">Employees</div>
            <button
              className={sidebarLinkClass("technician_directory")}
              style={sidebarLinkStyle("technician_directory")}
              onClick={() => setActiveSection("technician_directory")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Technician Directory
            </button>
            <button
              className={sidebarLinkClass("schedules")}
              style={sidebarLinkStyle("schedules")}
              onClick={() => setActiveSection("schedules")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Schedules
            </button>
          </div>

          <div className="mp-sidebar-section">
            <div className="mp-sidebar-section-label">Bug Tracking</div>
            <button
              className={sidebarLinkClass("all_bugs")}
              style={sidebarLinkStyle("all_bugs")}
              onClick={() => setActiveSection("all_bugs")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              All Bugs
            </button>
            <button
              className={sidebarLinkClass("report_bug")}
              style={sidebarLinkStyle("report_bug")}
              onClick={() => setActiveSection("report_bug")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Report Bug
            </button>
          </div>

          <div className="mp-sidebar-section">
            <div className="mp-sidebar-section-label">Settings</div>
            <button
              className={sidebarLinkClass("settings")}
              style={sidebarLinkStyle("settings")}
              onClick={() => setActiveSection("settings")}
              type="button"
            >
              <span className="mp-sidebar-link-dot" />
              Settings
            </button>
          </div>
        </nav>

        <div className="mp-sidebar-footer">
          <span className="mp-sidebar-footer-label">Kefiat AM</span>
          <span className="mp-sidebar-footer-badge">BETA</span>
        </div>
      </aside>

      <div className="mp-main">
        <header
          className="mp-topbar"
          style={
            theme === "light"
              ? {
                background: "rgba(249, 250, 251, 0.9)",
                borderBottom: "1px solid rgba(148, 163, 184, 0.25)",
              }
              : undefined
          }
        >
          <div className="mp-topbar-left">
            <div className="mp-breadcrumb">
              <span className="mp-breadcrumb-root">Maintenance</span>
              <span className="mp-breadcrumb-separator">/</span>
              <span className="mp-breadcrumb-leaf">{getSectionTitle()}</span>
            </div>
          </div>

          <div className="mp-topbar-right">
            <button
              className="mp-topbar-bug-btn"
              type="button"
              onClick={() => setActiveSection("report_bug")}
            >
              Report Bug
            </button>

            <button
              className="mp-topbar-toggle"
              type="button"
              aria-label="Toggle dark/light mode"
              onClick={handleThemeToggle}
            >
              <span
                className="mp-toggle-track"
                style={
                  theme === "light"
                    ? {
                      background: "rgba(249, 250, 251, 0.9)",
                      justifyContent: "flex-end",
                    }
                    : {
                      background: "rgba(15, 23, 42, 0.9)",
                      justifyContent: "flex-start",
                    }
                }
              >
                <span className="mp-toggle-thumb" />
              </span>
              <span className="mp-toggle-label">
                {theme === "dark" ? "Dark mode" : "Light mode"}
              </span>
            </button>

            <div className="mp-topbar-user">
              <div className="mp-topbar-avatar">
                <span>{displayName.charAt(0)}</span>
              </div>
              <div className="mp-topbar-user-info">
                <div className="mp-topbar-user-name">{displayName}</div>
                <div className="mp-topbar-user-email">{displayEmail}</div>
              </div>
            </div>

            <button
              className="mp-topbar-logout-btn"
              type="button"
              onClick={logout}
            >
              Log out
            </button>
          </div>
        </header>

        <main className="mp-main-content">
          <div className="mp-page">
            <div className="mp-header-row">
              <div>
                <h1 className="mp-title">{getSectionTitle()}</h1>
                <p className="mp-subtitle">{getSectionSubtitle()}</p>
              </div>

              {activeSection === "maintenance_requests" && (
                <div className="mp-header-actions">
                  <button
                    type="button"
                    className="mp-primary-btn"
                    onClick={() => setIsCreateJobModalOpen(true)}
                  >
                    + New Maintenance Job
                  </button>
                </div>
              )}
            </div>

            {renderSectionContent()}
          </div>
        </main>

        {/* CREATE JOB MODAL */}
        {isCreateJobModalOpen && (
          <div className="mp-modal-backdrop" style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
          }} onClick={() => setIsCreateJobModalOpen(false)}>
            <div
              className="mp-table-card"
              onClick={(e) => e.stopPropagation()}
              style={{
                width: 900,
                maxWidth: "95%",
                display: "flex",
                flexDirection: "column",
                maxHeight: "90vh",
                borderRadius: 16,
                overflow: "hidden",
                border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-soft)",
                animation: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
              }}
            >
              <style>{`
                @keyframes slideUp {
                  from { opacity: 0; transform: translateY(20px); }
                  to { opacity: 1; transform: translateY(0); }
                }
                .mp-input-styled, .mp-select-styled {
                  width: 100%;
                  background: var(--bg-elevated);
                  border: 1px solid var(--border-subtle);
                  color: var(--text-main);
                  padding: 10px 12px;
                  border-radius: 8px;
                  font-size: 14px;
                  transition: all 0.2s;
                  outline: none;
                }
                .mp-input-styled:focus, .mp-select-styled:focus {
                  border-color: var(--primary);
                  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
                }
                .mp-input-styled::placeholder {
                  color: var(--text-muted);
                  opacity: 0.7;
                }
                /* Custom Calendar Icon Color for Dark Mode */
                input[type="date"]::-webkit-calendar-picker-indicator {
                  filter: invert(var(--calendar-icon-invert));
                  cursor: pointer;
                }
              `}</style>

              {/* HEADER */}
              <div style={{
                padding: "24px 32px",
                borderBottom: "1px solid var(--border-subtle)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "var(--bg)"
              }}>
                <div>
                  <h3 className="mp-table-title" style={{ fontSize: 24, marginBottom: 6 }}>New Maintenance Job</h3>
                  <p className="mp-table-subtitle" style={{ fontSize: 14, marginBottom: 0 }}>Create a new ticket for the maintenance team.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateJobModalOpen(false)}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: 20,
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    width: 36,
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: "50%",
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "var(--text-main)";
                    e.currentTarget.style.borderColor = "var(--text-muted)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "var(--text-muted)";
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                  }}
                >
                  ×
                </button>
              </div>

              {/* BODY */}
              <div style={{ overflowY: "auto", padding: "32px", background: "var(--card-bg)" }}>
                <form onSubmit={handleCreateJob} style={{ display: "flex", flexDirection: "column", gap: 32 }}>

                  <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                      {/* Left Column */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>LOCATION</label>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 100px", gap: 12 }}>
                            <input
                              className="mp-input-styled"
                              placeholder="Building Name / Number"
                              value={createJobForm.building}
                              onChange={(e) => setCreateJobForm({ ...createJobForm, building: e.target.value })}
                              required
                            />
                            <input
                              className="mp-input-styled"
                              placeholder="Unit"
                              value={createJobForm.apt}
                              onChange={(e) => setCreateJobForm({ ...createJobForm, apt: e.target.value })}
                              required
                            />
                          </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>CATEGORY</label>
                          <select
                            className="mp-select-styled"
                            value={createJobForm.category}
                            onChange={(e) => setCreateJobForm({ ...createJobForm, category: e.target.value })}
                          >
                            {["Plumbing", "Electrical", "HVAC", "Appliance", "General", "Pest Control", "Locksmith", "Other"].map(c => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>INITIAL STATUS</label>
                          <select
                            className="mp-select-styled"
                            value={createJobForm.status}
                            onChange={(e) => setCreateJobForm({ ...createJobForm, status: e.target.value as any })}
                          >
                            <option value="In Queue">In Queue</option>
                            <option value="Pending">Pending</option>
                            <option value="Viewed">Viewed</option>
                            <option value="Maintenance Requested">Maintenance Requested</option>
                            <option value="Implementing Actions">Implementing Actions</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>DATE REQUIRED</label>
                          <div style={{ position: "relative" }}>
                            <input
                              type="date"
                              className="mp-input-styled"
                              value={createJobForm.dateRequired}
                              onChange={(e) => setCreateJobForm({ ...createJobForm, dateRequired: e.target.value })}
                              style={{ width: "100%", fontFamily: "inherit" }}
                            />
                          </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>PREFERRED TIME</label>
                          <select
                            className="mp-select-styled"
                            value={createJobForm.timePreference || ""}
                            onChange={(e) => setCreateJobForm({ ...createJobForm, timePreference: e.target.value as PreferredTimeWindow })}
                          >
                            <option value="anytime">Anytime (8am - 5pm)</option>
                            <option value="morning">Morning (8am - 12pm)</option>
                            <option value="afternoon">Afternoon (1pm - 5pm)</option>
                            <option value="evening">Evening (5pm - 8pm)</option>
                          </select>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>ASSOCIATED REQUEST</label>
                          <select
                            className="mp-select-styled"
                            value={createJobForm.associatedRequestId || ""}
                            onChange={(e) => setCreateJobForm({ ...createJobForm, associatedRequestId: e.target.value ? parseInt(e.target.value) : null })}
                          >
                            <option value="">N/A</option>
                            {availableRequestIds.map((req) => (
                              <option key={req.id} value={req.id}>
                                Request #{req.id} - Unit {req.unit}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                          <label className="mp-kpi-label" style={{ display: "block", marginBottom: 4 }}>NOTES / ACCESS</label>
                          <textarea
                            className="mp-input-styled"
                            placeholder="Key codes, gate access, detailed issue description..."
                            value={createJobForm.accessInstructions}
                            onChange={(e) => setCreateJobForm({ ...createJobForm, accessInstructions: e.target.value })}
                            style={{ flex: 1, minHeight: 100, resize: 'none', lineHeight: 1.5 }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: "flex-end", gap: 16, paddingTop: 24, borderTop: "1px solid var(--border-subtle)" }}>
                    <button
                      type="button"
                      className="mp-topbar-toggle"
                      style={{ width: 'auto', padding: '12px 24px', justifyContent: 'center', fontWeight: 500 }}
                      onClick={() => setIsCreateJobModalOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="mp-primary-btn"
                      style={{ padding: "12px 32px", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span>+</span> Create Job
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {jobToDelete && (
          <div className="mp-modal-backdrop" style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000
          }} onClick={() => setJobToDelete(null)}>
            <div
              className="mp-card"
              onClick={(e) => e.stopPropagation()}
              style={{
                padding: 32,
                width: 500,
                maxWidth: "90%",
                borderRadius: 16,
                background: "var(--card-bg)",
                border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-soft)",
                animation: "slideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
              }}
            >
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16, color: "var(--text-main)" }}>Delete Job?</h3>
              <p style={{ fontSize: 15, color: "var(--text-muted)", marginBottom: 32, lineHeight: 1.6 }}>
                Are you sure you want to delete <strong style={{ color: "var(--text-main)" }}>{jobToDelete}</strong>? This action cannot be undone.
              </p>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                <button
                  type="button"
                  style={{
                    background: "var(--border-subtle)",
                    color: "var(--text-main)",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                  onClick={() => setJobToDelete(null)}
                  onMouseEnter={(e) => e.currentTarget.style.background = "#374151"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "var(--border-subtle)"}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  style={{
                    background: "#dc2626",
                    color: "#ffffff",
                    border: "none",
                    padding: "10px 20px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    boxShadow: "0 2px 4px rgba(220, 38, 38, 0.2)",
                    transition: "background 0.2s"
                  }}
                  onClick={handleDeleteJob}
                  onMouseEnter={(e) => e.currentTarget.style.background = "#b91c1c"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "#dc2626"}
                >
                  Delete Job
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default MaintenancePortal;
