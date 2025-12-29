import React from "react";
import { useNavigate } from "react-router-dom";
import MiniDatePicker from "./MiniDatePicker";

type RequestStatus =
  | "in_queue"
  | "viewed"
  | "maintenance_requested"
  | "implementing_actions"
  | "completed";

type RequestPriority = "low" | "normal" | "high" | "emergency";

type PreferredTimeWindow =
  | "morning"
  | "afternoon"
  | "evening"
  | "anytime"
  | null;

type UpdatedByRole = "tenant" | "manager" | "system";

type ManagerRequest = {
  id: number;
  unit: string;
  category: string;
  description: string;
  phone: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  priority: RequestPriority;
  preferredTimeWindow: PreferredTimeWindow;
  preferredWindow1?: string | null;
  preferredWindow2?: string | null;
  accessInstructions?: string | null;
  dateDue?: string | null;
  lastUpdatedByRole: UpdatedByRole;

  inQueueAt: string | null;
  viewedAt: string | null;
  maintenanceRequestedAt: string | null;
  implementingActionsAt: string | null;
  completedAt: string | null;

  tenant: {
    name: string;
    email: string;
  };
};

type DateFilterKey = "all" | "today" | "last7" | "last30";

/** 🔹 Local labels / helpers (copied from ManagerDashboard so section is self-contained) */
const statusLabels: Record<RequestStatus, string> = {
  in_queue: "In Queue",
  viewed: "Viewed",
  maintenance_requested: "Maintenance Requested",
  implementing_actions: "Implementing Actions",
  completed: "Completed",
};

const statusColor: Record<RequestStatus, string> = {
  in_queue: "#4b5563",
  viewed: "#0ea5e9",
  maintenance_requested: "#f97316",
  implementing_actions: "#eab308",
  completed: "#16a34a",
};

const statusOrder: RequestStatus[] = [
  "in_queue",
  "viewed",
  "maintenance_requested",
  "implementing_actions",
  "completed",
];

const statusPipeline: RequestStatus[] = [
  "in_queue",
  "viewed",
  "maintenance_requested",
  "implementing_actions",
  "completed",
];

const priorityLabels: Record<RequestPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  emergency: "Emergency",
};

const priorityColor: Record<RequestPriority, string> = {
  low: "#6b7280",
  normal: "#0ea5e9",
  high: "#f97316",
  emergency: "#ef4444",
};

const categoryOptions = [
  "General",
  "Plumbing",
  "Electrical",
  "HVAC",
  "Appliances",
  "Pest Control",
  "Other",
];

const timeWindowLabels: Record<Exclude<PreferredTimeWindow, null>, string> = {
  morning: "Morning (8–12)",
  afternoon: "Afternoon (12–4)",
  evening: "Evening (4–8)",
  anytime: "Anytime",
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const formatTimeOnly = (value: string) =>
  new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

const formatDuration = (start: string, end: string): string | null => {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (isNaN(s) || isNaN(e) || e <= s) return null;

  const diffMs = e - s;
  const totalMinutes = Math.round(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes - hours * 60;

  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
};

const getStatusIndex = (status: RequestStatus) =>
  statusPipeline.indexOf(status);

const formatUpdatedBy = (role: UpdatedByRole) => {
  if (role === "tenant") return "Tenant";
  if (role === "manager") return "Maintenance";
  return "System";
};

type ManagerRequestsSectionProps = {
  loading: boolean;
  error: string | null;
  totalOpen: number;
  jobsDueThisWeek?: number;
  totalCompleted: number;
  filteredRequests: ManagerRequest[];

  statusFilter: "all" | RequestStatus;
  setStatusFilter: (val: "all" | RequestStatus) => void;

  priorityFilter: "all" | RequestPriority;
  setPriorityFilter: (val: "all" | RequestPriority) => void;

  categoryFilter: "all" | string;
  setCategoryFilter: (val: "all" | string) => void;

  dateFilter: DateFilterKey;
  setDateFilter: (val: DateFilterKey) => void;

  search: string;
  setSearch: (val: string) => void;

  handleStatusChange: (id: number, newStatus: RequestStatus) => void;
  handlePriorityChange: (id: number, newPriority: RequestPriority) => void;
  handleCategoryChange: (id: number, newCategory: string) => void;
  handleDateDueChange: (id: number, newDate: string | null) => void;

  openRequestDetails: (req: ManagerRequest) => void;

  sortConfig: {
    key: "id" | "createdAt" | "dateDue" | "updatedAt";
    direction: "asc" | "desc";
  };
  setSortConfig: (val: {
    key: "id" | "createdAt" | "dateDue" | "updatedAt";
    direction: "asc" | "desc";
  }) => void;
};

/**
 * 🔧 ManagerRequestsSection
 * Renders:
 *  - Summary cards (Active / Completed)
 *  - Filter chips & dropdowns
 *  - Requests table with timeline + click-to-open modal
 */
const ManagerRequestsSection: React.FC<ManagerRequestsSectionProps> = ({
  loading,
  error,
  totalOpen,
  jobsDueThisWeek,
  totalCompleted,
  filteredRequests,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
  dateFilter,
  setDateFilter,
  search,
  setSearch,
  handleStatusChange,
  handlePriorityChange,
  handleCategoryChange,
  handleDateDueChange,

  openRequestDetails,
  sortConfig,
  setSortConfig,
}) => {
  const navigate = useNavigate();
  /* Removed custom sort logic */
  // id of request being edited, and the rect to position the popup against
  const [activeDateRequest, setActiveDateRequest] = React.useState<{
    id: number;
    rect: { top: number; left: number };
  } | null>(null);

  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = React.useState(false);
  // Removed isSortDropdownOpen

  // Close status dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // simple global close
      if (isStatusDropdownOpen) setIsStatusDropdownOpen(false);
    };
    if (isStatusDropdownOpen) {
      document.addEventListener("click", handleClickOutside);
    }
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isStatusDropdownOpen]);

  // Labels for the main dropdown button
  const currentStatusLabel =
    statusFilter === "all"
      ? "Active (All)"
      : statusLabels[statusFilter] || statusFilter;

  return (
    <>
      {/* Summary cards */}
      <section className="card-grid">
        <div className="card">
          <p className="card-title">Active Maintenance Requests</p>
          <p className="card-value">{totalOpen}</p>
        </div>
        <div className="card">
          <p className="card-title">Completed</p>
          <p className="card-value">{totalCompleted}</p>
        </div>
      </section>

      {/* Filters + Table */}
      <section className="card">
        <div className="filters-bar" style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {/* Status Dropdown (left) */}
            <div
              className="requests-filters-primary"
              style={{ position: "relative" }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="chip chip-active"
                style={{ paddingRight: 12, minWidth: 160, justifyContent: "space-between" }}
                onClick={() => {
                  setIsStatusDropdownOpen(!isStatusDropdownOpen);
                }}
              >
                {currentStatusLabel}
                <span style={{ fontSize: 10, opacity: 0.7 }}>▼</span>
              </button>

              {isStatusDropdownOpen && (
                <div
                  className="dropdown-menu"
                  style={{
                    position: "absolute",
                    top: "110%",
                    left: 0,
                    background: "var(--card-bg)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 12,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                    zIndex: 100,
                    minWidth: 200,
                    padding: 6,
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  {(
                    [
                      ["all", "Active (All)"],
                      ["in_queue", "In Queue"],
                      ["viewed", "Viewed"],
                      ["maintenance_requested", "Maintenance Requested"],
                      ["implementing_actions", "Implementing Actions"],
                      ["completed", "Completed"],
                    ] as ["all" | RequestStatus, string][]
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      style={{
                        background: statusFilter === value ? "var(--bg-elevated)" : "transparent",
                        color: statusFilter === value ? "var(--primary)" : "var(--text-main)",
                        border: "none",
                        padding: "8px 12px",
                        fontSize: 13,
                        textAlign: "left",
                        borderRadius: 6,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                      onClick={() => {
                        setStatusFilter(value);
                        setIsStatusDropdownOpen(false);
                      }}
                    >
                      {label}
                      {statusFilter === value && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Filters + Search (right) */}
          <div
            className="filters-inline"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginLeft: "auto",
              flexWrap: "wrap", // 🔹 Allow wrap
            }}
          >
            {/* Sort: ID */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 100 }}
              value={sortConfig.key === "id" ? sortConfig.direction : ""}
              onChange={(e) => {
                if (e.target.value) setSortConfig({ key: "id", direction: e.target.value as "asc" | "desc" });
              }}
            >
              <option value="" disabled>Sort: ID</option>
              <option value="asc">ID Asc</option>
              <option value="desc">ID Desc</option>
            </select>

            {/* Sort: Date Created */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 120 }}
              value={sortConfig.key === "createdAt" ? sortConfig.direction : ""}
              onChange={(e) => {
                if (e.target.value) setSortConfig({ key: "createdAt", direction: e.target.value as "asc" | "desc" });
              }}
            >
              <option value="" disabled>Sort: Created</option>
              <option value="asc">Oldest</option>
              <option value="desc">Newest</option>
            </select>

            {/* Sort: Date Due */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 120 }}
              value={sortConfig.key === "dateDue" ? sortConfig.direction : ""}
              onChange={(e) => {
                if (e.target.value) setSortConfig({ key: "dateDue", direction: e.target.value as "asc" | "desc" });
              }}
            >
              <option value="" disabled>Sort: Due Date</option>
              <option value="asc">Earliest</option>
              <option value="desc">Latest</option>
            </select>

            {/* Sort: Last Updated */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 120 }}
              value={sortConfig.key === "updatedAt" ? sortConfig.direction : ""}
              onChange={(e) => {
                if (e.target.value) setSortConfig({ key: "updatedAt", direction: e.target.value as "asc" | "desc" });
              }}
            >
              <option value="" disabled>Sort: Updated</option>
              <option value="asc">Oldest</option>
              <option value="desc">Newest</option>
            </select>
            {/* Priority filter */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 140 }}
              value={priorityFilter}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) =>
                setPriorityFilter(e.target.value as "all" | RequestPriority)
              }
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="emergency">Emergency</option>
            </select>

            {/* Category filter */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 140 }}
              value={categoryFilter}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Date filter */}
            <select
              className="select"
              style={{ fontSize: 11, minWidth: 140 }}
              value={dateFilter}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setDateFilter(e.target.value as DateFilterKey)}
            >
              <option value="all">Any time</option>
              <option value="today">Reported today</option>
              <option value="last7">Last 7 days</option>
              <option value="last30">Last 30 days</option>
            </select>

            {/* Search */}
            <input
              type="text"
              className="input"
              placeholder="Search by unit, name, email, phone, or category..."
              style={{ minWidth: 240, flex: 1 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Table / content */}
        {loading ? (
          <p>Loading requests...</p>
        ) : error ? (
          <p className="text-error">{error}</p>
        ) : filteredRequests.length === 0 ? (
          <p>No matching requests.</p>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Unit</th>
                  <th>Tenant</th>
                  <th>Date Created</th>
                  <th>Date Due</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Preferred Time</th>
                  <th>Description</th>
                  <th>Last Updated</th>
                  <th style={{ width: 130 }}>Status</th>
                  <th>Escalate</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => {
                  const isLocked = !req.dateDue;
                  const currentIndex = getStatusIndex(req.status);

                  const times: {
                    status: RequestStatus;
                    time: string | null;
                  }[] = [
                      {
                        status: "in_queue",
                        time: req.inQueueAt || req.createdAt,
                      },
                      { status: "viewed", time: req.viewedAt },
                      {
                        status: "maintenance_requested",
                        time: req.maintenanceRequestedAt,
                      },
                      {
                        status: "implementing_actions",
                        time: req.implementingActionsAt,
                      },
                      { status: "completed", time: req.completedAt },
                    ];

                  return (
                    <tr
                      key={req.id}
                      className={`table-row ${isLocked ? "locked-row" : ""}`}
                      onClick={(e) => {
                        e.preventDefault();
                        openRequestDetails(req); // 🔥 opens popup
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      <td>{req.id}</td>
                      <td>{req.unit}</td>
                      <td>
                        <div>{req.tenant?.name}</div>
                        <div style={{ fontSize: 11, color: "#9ca3af" }}>
                          {req.tenant?.email}
                        </div>
                      </td>

                      {/* Date Created */}
                      <td style={{ fontSize: 11 }}>{formatDateTime(req.createdAt)}</td>

                      {/* Date Due */}
                      <td>
                        <button
                          type="button"
                          className="input"
                          style={{
                            fontSize: 11,
                            padding: "4px 8px",
                            width: 110,
                            textAlign: "left",
                            cursor: "pointer",
                            background: "transparent",
                            color: req.dateDue ? "var(--text-main)" : "var(--text-muted)",
                          }}
                          // disabled={isLocked} // 🔹 ENABLED so we can unlock it
                          onClick={(e) => {
                            e.stopPropagation();
                            // if (isLocked) return; 🔹 REMOVED check
                            const rect = e.currentTarget.getBoundingClientRect();
                            setActiveDateRequest({
                              id: req.id,
                              rect: { top: rect.bottom + 5, left: rect.left },
                            });
                          }}
                        >
                          {req.dateDue
                            ? new Date(req.dateDue).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                            : req.dateDue === null ? "Assign Date" : "Set Date"}
                        </button>
                      </td>
                      <td>
                        <select
                          value={req.category}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleCategoryChange(req.id, e.target.value);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="select"
                          style={{ fontSize: 12 }}
                          disabled={isLocked}
                        >
                          {categoryOptions.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Priority (editable) */}
                      <td>
                        <select
                          value={req.priority}
                          onChange={(e) => {
                            e.stopPropagation();
                            handlePriorityChange(
                              req.id,
                              e.target.value as RequestPriority
                            );
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="select"
                          style={{ fontSize: 11 }}
                          disabled={isLocked}
                        >
                          <option value="low">Low</option>
                          <option value="normal">Normal</option>
                          <option value="high">High</option>
                          <option value="emergency">Emergency</option>
                        </select>
                      </td>

                      {/* Preferred Time */}
                      <td style={{ fontSize: 11 }}>
                        {req.preferredWindow1 || req.preferredWindow2 ? (
                          <>
                            {req.preferredWindow1 && (
                              <div>{req.preferredWindow1}</div>
                            )}
                            {req.preferredWindow2 && (
                              <div>{req.preferredWindow2}</div>
                            )}
                          </>
                        ) : req.preferredTimeWindow ? (
                          timeWindowLabels[req.preferredTimeWindow]
                        ) : (
                          "—"
                        )}
                      </td>

                      {/* Description + Access */}
                      <td>
                        <div>{req.description}</div>
                        {req.accessInstructions && (
                          <div
                            style={{
                              marginTop: 4,
                              fontSize: 11,
                              color: "#9ca3af",
                            }}
                          >
                            Access: {req.accessInstructions}
                          </div>
                        )}
                      </td>

                      {/* Phone removed */}

                      {/* Last Updated */}
                      <td style={{ fontSize: 11 }}>
                        <div>{formatDateTime(req.updatedAt)}</div>
                        <div style={{ color: "#9ca3af" }}>
                          by {formatUpdatedBy(req.lastUpdatedByRole)}
                        </div>
                      </td>

                      {/* Status + Timeline */}
                      <td>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                          }}
                        >
                          <select
                            value={req.status}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleStatusChange(
                                req.id,
                                e.target.value as RequestStatus
                              );
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="select"
                            disabled={isLocked}
                            style={{
                              fontSize: 12,
                              color: statusColor[req.status],
                              borderColor: statusColor[req.status],
                              fontWeight: 600
                            }}
                          >
                            {statusOrder.map((s) => (
                              <option key={s} value={s} style={{ color: "var(--text-main)" }}>
                                {statusLabels[s]}
                              </option>
                            ))}
                          </select>

                          {/* Timeline */}
                          <div className="request-timeline">
                            <div className="request-timeline-bar-row">
                              {statusPipeline.map((step, idx) => (
                                <div
                                  key={step}
                                  className="request-timeline-step"
                                >
                                  {idx <= currentIndex && (
                                    <div className="request-timeline-step-fill" />
                                  )}
                                </div>
                              ))}
                            </div>

                            <div className="request-timeline-label-row">
                              {statusPipeline.map((step) => (
                                <div
                                  key={step}
                                  className="request-timeline-label"
                                >
                                  {statusLabels[step]}
                                </div>
                              ))}
                            </div>

                            <div
                              style={{
                                marginTop: 4,
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 4,
                              }}
                            >
                              {statusPipeline.map((step, index) => {
                                const timeEntry = times.find(
                                  (t) => t.status === step
                                );
                                const timeVal = timeEntry?.time || null;
                                const timeStr = timeVal
                                  ? formatTimeOnly(timeVal)
                                  : null;

                                let delta: string | null = null;
                                if (
                                  index > 0 &&
                                  timeVal &&
                                  times[index - 1].time
                                ) {
                                  delta = formatDuration(
                                    times[index - 1].time as string,
                                    timeVal
                                  );
                                }

                                return (
                                  <div
                                    key={step}
                                    style={{
                                      flex: 1,
                                      textAlign: "center",
                                      fontSize: 11,
                                      lineHeight: 1.2,
                                    }}
                                  >
                                    <div
                                      style={{
                                        color: timeStr ? "#e5e7eb" : "#9ca3af",
                                      }}
                                    >
                                      {timeStr || "Pending"}
                                    </div>
                                    {delta && (
                                      <div
                                        style={{
                                          marginTop: 2,
                                          fontSize: 10,
                                          color: "#9ca3af",
                                        }}
                                      >
                                        +{delta}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Escalate */}
                      <td>
                        <button
                          type="button"
                          className="mp-escalate-btn"
                          onClick={(e) => {
                            e.stopPropagation(); // don't trigger row click/modal
                            navigate(`/manager/requests/${req.id}`);
                          }}
                        >
                          Escalate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}


        {/* Custom Date Picker Popup */}
        {activeDateRequest && (
          <MiniDatePicker
            value={
              filteredRequests.find((r) => r.id === activeDateRequest.id)
                ?.dateDue || null
            }
            position={activeDateRequest.rect}
            onClose={() => setActiveDateRequest(null)}
            minDate={new Date()} // 🔹 Enforce future dates
            onChange={(date) => {
              handleDateDueChange(activeDateRequest.id, date);
            }}
          />
        )}
      </section>
    </>
  );
};

export default ManagerRequestsSection;
