import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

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

type TenantRequest = {
  id: number;
  unit: string;
  category: string;
  description: string;
  phone: string;
  priority: RequestPriority;
  preferredWindow1?: string | null;
  preferredWindow2?: string | null;
  accessInstructions?: string | null;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  inQueueAt?: string | null;
  viewedAt?: string | null;
  maintenanceRequestedAt?: string | null;
  implementingActionsAt?: string | null;
  completedAt?: string | null;
  lastUpdatedByRole?: UpdatedByRole | string | null;
};

type RequestComment = {
  id: number;
  body: string;
  createdAt: string;
  author?: {
    id: number;
    name: string;
    role: string;
  } | null;
};

type TimeEntry = {
  status: RequestStatus;
  time?: string | null;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000",
});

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
  maintenance_requested: "#eab308",
  implementing_actions: "#f97316",
  completed: "#22c55e",
};

const priorityLabels: Record<RequestPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  emergency: "Emergency",
};

const priorityColor: Record<RequestPriority, string> = {
  low: "#9ca3af",
  normal: "#e5e7eb",
  high: "#f97316",
  emergency: "#ef4444",
};

const statusPipeline: RequestStatus[] = [
  "in_queue",
  "viewed",
  "maintenance_requested",
  "implementing_actions",
  "completed",
];

const allowedWindowOptions = [
  "8:00 AM - 10:00 AM",
  "9:00 AM - 11:00 AM",
  "10:00 AM - 12:00 PM",
  "11:00 AM - 1:00 PM",
  "12:00 PM - 2:00 PM",
  "1:00 PM - 3:00 PM",
  "2:00 PM - 4:00 PM",
  "3:00 PM - 5:00 PM",
] as const;

type WindowString = (typeof allowedWindowOptions)[number];

const TenantDashboard: React.FC = () => {
  const { user, token, logout } = useAuth();

  const [requests, setRequests] = useState<TenantRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [requestView, setRequestView] = useState<"active" | "completed">(
    "active"
  );

  // Modal for "Mark as resolved"
  const [modalOpen, setModalOpen] = useState(false);
  const [modalRequestId, setModalRequestId] = useState<number | null>(null);

  // Modal for request details + comments
  const [selectedRequest, setSelectedRequest] = useState<TenantRequest | null>(
    null
  );
  const [comments, setComments] = useState<RequestComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState("");

  const openResolveModal = (id: number) => {
    setModalRequestId(id);
    setModalOpen(true);
  };

  const closeResolveModal = () => {
    setModalOpen(false);
    setModalRequestId(null);
  };

  const statusStepIndex = (status: RequestStatus) =>
    statusPipeline.indexOf(status);

  const getTimeEntries = (req: TenantRequest): TimeEntry[] => [
    { status: "in_queue", time: req.inQueueAt || req.createdAt },
    { status: "viewed", time: req.viewedAt || null },
    {
      status: "maintenance_requested",
      time: req.maintenanceRequestedAt || null,
    },
    { status: "implementing_actions", time: req.implementingActionsAt || null },
    { status: "completed", time: req.completedAt || null },
  ];

  const whoUpdatedBy = (role: UpdatedByRole) => {
    if (role === "tenant") return "You";
    if (role === "manager") return "Maintenance";
    return "System";
  };

  // *** NEW: fixed MM/DD/YYYY 00:00 AM/PM formatting ***
  const formatDateTime = (value: string) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const yyyy = d.getFullYear();
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;
    const hh = String(hours).padStart(2, "0");
    return `${mm}/${dd}/${yyyy} ${hh}:${minutes} ${ampm}`;
  };

  const formatTimeOnly = (value: string) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;
    const hh = String(hours).padStart(2, "0");
    return `${hh}:${minutes} ${ampm}`;
  };

  const formatDuration = (from: string, to: string) => {
    const start = new Date(from).getTime();
    const end = new Date(to).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
    const diffMs = end - start;
    const diffMinutes = Math.round(diffMs / 60000);
    if (diffMinutes < 60) {
      return `${diffMinutes} min`;
    }
    const hours = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    if (mins === 0) return `${hours} hr`;
    return `${hours} hr ${mins} min`;
  };

  const [form, setForm] = useState<{
    unit: string;
    category: string;
    description: string;
    phone: string;
    priority: RequestPriority;
    preferredWindow1: WindowString | "";
    preferredWindow2: WindowString | "";
    accessInstructions: string;
  }>({
    unit: "",
    category: "",
    description: "",
    phone: "",
    priority: "normal",
    preferredWindow1: "",
    preferredWindow2: "",
    accessInstructions: "",
  });

  const activeRequests = requests.filter((r) => r.status !== "completed");
  const completedRequests = requests.filter((r) => r.status === "completed");

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    async function fetchRequests() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get<TenantRequest[]>("/requests/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) {
          const sorted = [...res.data].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setRequests(sorted);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error(err);
          setError(
            err?.response?.data?.message ||
              "Failed to load your maintenance requests."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRequests();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (!user || !token) {
    return (
      <div className="app-shell">
        <header className="app-topbar">
          <div className="app-topbar-left">
            <div className="app-logo-circle">K</div>
            <div>
              <h1 className="app-topbar-title">Tenant Portal</h1>
              <p className="app-topbar-subtitle">
                Please log in again to access your requests.
              </p>
            </div>
          </div>
        </header>
        <main className="app-main">
          <div className="card">
            <p>You are not logged in. Please refresh and log in again.</p>
          </div>
        </main>
      </div>
    );
  }

  const handleChange = (
    field: keyof typeof form,
    value: string | RequestPriority
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateWindows = (
    w1: WindowString | "",
    w2: WindowString | ""
  ): string | null => {
    if (!w1) return "Please choose at least one preferred window.";
    const idx1 = allowedWindowOptions.indexOf(w1 as WindowString);
    if (idx1 === -1) return "First window is not valid.";

    if (w2) {
      const idx2 = allowedWindowOptions.indexOf(w2 as WindowString);
      if (idx2 === -1) return "Backup window is not valid.";

      if (idx1 === idx2) {
        return "Backup window must be different from your first choice.";
      }

      const getRange = (w: WindowString) => {
        const [startStr, endStr] = w.split(" - ");
        return { startStr, endStr };
      };

      const parseTime = (timeStr: string) => {
        const [time, ampm] = timeStr.split(" ");
        let [hStr, mStr] = time.split(":");
        let h = parseInt(hStr, 10);
        const m = parseInt(mStr, 10);
        if (ampm === "PM" && h !== 12) h += 12;
        if (ampm === "AM" && h === 12) h = 0;
        return { hour: h, minute: m };
      };

      const r1 = getRange(w1 as WindowString);
      const r2 = getRange(w2 as WindowString);

      const r1Start = parseTime(r1.startStr);
      const r1End = parseTime(r1.endStr);
      const r2Start = parseTime(r2.startStr);
      const r2End = parseTime(r2.endStr);

      const r1StartMinutes = r1Start.hour * 60 + r1Start.minute;
      const r1EndMinutes = r1End.hour * 60 + r1End.minute;
      const r2StartMinutes = r2Start.hour * 60 + r2Start.minute;
      const r2EndMinutes = r2End.hour * 60 + r2End.minute;

      if (r1StartMinutes === r2StartMinutes && r1EndMinutes === r2EndMinutes) {
        return "Backup window must be a different 2-hour slot.";
      }

      const twoHours = 120;
      if (r1EndMinutes - r1StartMinutes < twoHours) {
        return "Each window must be a full 2-hour block.";
      }
      if (r2EndMinutes - r2StartMinutes < twoHours) {
        return "Each window must be a full 2-hour block.";
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitMessage(null);

    const trimmed = {
      unit: form.unit.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      phone: form.phone.trim(),
      accessInstructions: form.accessInstructions.trim(),
    };

    if (!trimmed.unit || !trimmed.category || !trimmed.description) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!trimmed.phone) {
      setError("Please provide a phone number so maintenance can reach you.");
      return;
    }

    const windowError = validateWindows(
      form.preferredWindow1,
      form.preferredWindow2
    );
    if (windowError) {
      setError(windowError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<TenantRequest>(
        "/requests",
        {
          unit: form.unit,
          category: form.category,
          description: form.description,
          phone: form.phone,
          priority: form.priority,
          preferredWindow1: form.preferredWindow1,
          preferredWindow2: form.preferredWindow2 || undefined,
          accessInstructions: form.accessInstructions || undefined,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setRequests((prev) => [res.data, ...prev]);
      setForm({
        unit: "",
        category: "",
        description: "",
        phone: "",
        priority: "normal",
        preferredWindow1: "",
        preferredWindow2: "",
        accessInstructions: "",
      });
      setSubmitMessage(
        "Request submitted! Maintenance will review your preferred times."
      );
      setRequestView("active");
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedRequest || !newComment.trim()) return;

    try {
      const res = await api.post<RequestComment>(
        `/requests/${selectedRequest.id}/comments`,
        { body: newComment.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments((prev) => [...prev, res.data]);
      setNewComment("");
    } catch (err) {
      console.error(err);
      alert("Failed to add comment");
    }
  };

  const openRequestDetails = async (request: TenantRequest) => {
    if (!token) return;
    setSelectedRequest(request);
    setComments([]);
    setCommentsError(null);
    setCommentsLoading(true);

    try {
      const res = await api.get<RequestComment[]>(
        `/requests/${request.id}/comments`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setComments(res.data);
    } catch (err) {
      console.error(err);
      setCommentsError("Failed to load comments");
    } finally {
      setCommentsLoading(false);
    }
  };

  const closeRequestDetails = () => {
    setSelectedRequest(null);
    setComments([]);
    setCommentsError(null);
    setNewComment("");
  };

  const confirmResolve = async () => {
    if (!token || !modalRequestId) return;

    try {
      const res = await api.patch<TenantRequest>(
        `/requests/${modalRequestId}/close`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setRequests((prev) =>
        prev.map((r) => (r.id === modalRequestId ? { ...r, ...res.data } : r))
      );
    } catch (err: any) {
      console.error(err);
      alert(
        err?.response?.data?.message ||
          "Failed to mark request as resolved. Please try again."
      );
    } finally {
      closeResolveModal();
    }
  };

  const getRequestsForView =
    requestView === "active" ? activeRequests : completedRequests;

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-left">
          <div className="app-logo-circle">K</div>
          <div>
            <h1 className="app-topbar-title">Tenant Portal</h1>
            <p className="app-topbar-subtitle">
              Submit issues and track your maintenance in real time.
            </p>
          </div>
        </div>
        <div className="app-topbar-right">
          <div className="app-topbar-user">
            <div>{user?.name}</div>
            <div>{user?.email}</div>
          </div>
          <button
            onClick={logout}
            className="btn btn-secondary"
            style={{ marginTop: 6 }}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="layout-grid">
          <section className="card card-form">
            <h2 className="card-title">Submit a Maintenance Request</h2>
            <p className="card-subtitle">
              Provide details about the issue and your preferred visit window.
            </p>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: 12 }}>
                {error}
              </div>
            )}
            {submitMessage && (
              <div className="alert alert-success" style={{ marginBottom: 12 }}>
                {submitMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-row">
                <label className="label">
                  Unit / Apartment
                  <input
                    className="input"
                    placeholder="e.g. 12B"
                    value={form.unit}
                    onChange={(e) => handleChange("unit", e.target.value)}
                  />
                </label>
                <label className="label">
                  Category
                  <input
                    className="input"
                    placeholder="e.g. Plumbing, AC, Electrical"
                    value={form.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                  />
                </label>
              </div>

              <label className="label">
                Description
                <textarea
                  className="textarea"
                  placeholder="Describe the issue in detail..."
                  rows={3}
                  value={form.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                />
              </label>

              <div className="form-row">
                <label className="label">
                  Phone number
                  <input
                    className="input"
                    placeholder="Where maintenance can reach you"
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                  />
                </label>

                <label className="label">
                  Priority
                  <select
                    className="input"
                    value={form.priority}
                    onChange={(e) =>
                      handleChange(
                        "priority",
                        e.target.value as RequestPriority
                      )
                    }
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label className="label">
                  Preferred 2-hour window
                  <select
                    className="input"
                    value={form.preferredWindow1}
                    onChange={(e) =>
                      handleChange(
                        "preferredWindow1",
                        e.target.value as WindowString | ""
                      )
                    }
                  >
                    <option value="">Select a window</option>
                    {allowedWindowOptions.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                  <span className="help-text">
                    Required. Between 8 AM and 5 PM.
                  </span>
                </label>

                <label className="label">
                  Backup 2-hour window (optional)
                  <select
                    className="input"
                    value={form.preferredWindow2}
                    onChange={(e) =>
                      handleChange(
                        "preferredWindow2",
                        e.target.value as WindowString | ""
                      )
                    }
                  >
                    <option value="">No backup window</option>
                    {allowedWindowOptions.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                  <span className="help-text">
                    Must be a different 2-hour slot.
                  </span>
                </label>
              </div>

              <label className="label">
                Access instructions (optional)
                <textarea
                  className="textarea"
                  placeholder="e.g. OK to enter if I am not home."
                  rows={2}
                  value={form.accessInstructions}
                  onChange={(e) =>
                    handleChange("accessInstructions", e.target.value)
                  }
                />
              </label>

              <div style={{ textAlign: "right", marginTop: 8 }}>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </section>

          <section className="card card-requests">
            <div className="card-header-row">
              <div>
                <h2 className="card-title">Track your requests</h2>
                <p className="card-subtitle">
                  See the status timeline for each request and how long each
                  step took.
                </p>
              </div>
              <div className="pill-toggle">
                <button
                  className={
                    "pill-toggle-btn" +
                    (requestView === "active" ? " pill-toggle-btn-active" : "")
                  }
                  onClick={() => setRequestView("active")}
                >
                  Active
                </button>
                <button
                  className={
                    "pill-toggle-btn" +
                    (requestView === "completed"
                      ? " pill-toggle-btn-active"
                      : "")
                  }
                  onClick={() => setRequestView("completed")}
                >
                  Previous
                </button>
              </div>
            </div>

            {loading ? (
              <p>Loading your requests...</p>
            ) : getRequestsForView.length === 0 ? (
              <p className="text-muted">
                No {requestView === "active" ? "active" : "completed"} requests
                yet.
              </p>
            ) : (
              <div className="request-list">
                {getRequestsForView.map((r) => {
                  const currentIndex = statusStepIndex(r.status);
                  const times = getTimeEntries(r);

                  return (
                    <div
                      key={r.id}
                      className="request-card"
                      onClick={() => openRequestDetails(r)}
                    >
                      <div className="request-card-header">
                        <div>
                          <div className="request-card-title-row">
                            <h3 className="request-card-title">
                              {r.category} – Unit {r.unit}
                            </h3>
                          </div>
                          <p className="request-card-subtitle">
                            Submitted: {formatDateTime(r.createdAt)}
                          </p>
                        </div>
                        <div className="request-card-badges">
                          <span
                            className="status-pill"
                            style={{
                              backgroundColor: statusColor[r.status],
                            }}
                          >
                            {statusLabels[r.status]}
                          </span>
                          <span
                            className="priority-pill"
                            style={{
                              color: priorityColor[r.priority],
                              borderColor: priorityColor[r.priority],
                            }}
                          >
                            {priorityLabels[r.priority]}
                          </span>
                        </div>
                      </div>

                      <p className="request-card-text">{r.description}</p>
                      <p className="request-card-footer">Contact: {r.phone}</p>
                      {r.accessInstructions && (
                        <p className="request-card-footer">
                          Access: {r.accessInstructions}
                        </p>
                      )}

                      {/* TIMELINE */}
                      <div className="request-timeline">
                        {/* bar */}
                        <div className="request-timeline-bar-row">
                          {statusPipeline.map((step, idx) => (
                            <div key={step} className="request-timeline-step">
                              {idx <= currentIndex && (
                                <div className="request-timeline-step-fill" />
                              )}
                            </div>
                          ))}
                        </div>

                        {/* labels */}
                        <div className="request-timeline-label-row">
                          {statusPipeline.map((step) => (
                            <div key={step} className="request-timeline-label">
                              {statusLabels[step]}
                            </div>
                          ))}
                        </div>

                        {/* times under each label */}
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
                            if (index > 0 && timeVal && times[index - 1].time) {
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

                        <p
                          className="request-card-footer"
                          style={{ marginTop: 6 }}
                        >
                          Last updated by:{" "}
                          {r.lastUpdatedByRole
                            ? whoUpdatedBy(r.lastUpdatedByRole as UpdatedByRole)
                            : "System"}
                        </p>
                      </div>

                      {r.status === "completed" && (
                        <p className="request-card-footer">
                          Completed at:{" "}
                          {r.completedAt
                            ? formatDateTime(r.completedAt)
                            : "N/A"}
                        </p>
                      )}

                      {r.status !== "completed" && (
                        <div
                          style={{
                            marginTop: 8,
                            textAlign: "right",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            openResolveModal(r.id);
                          }}
                        >
                          <button className="btn btn-secondary btn-sm">
                            Mark as resolved
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Resolve confirmation modal */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 className="modal-title">Resolve Request?</h3>
            <p className="modal-text">
              Mark this request as resolved? This will complete it for
              maintenance.
            </p>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeResolveModal}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={confirmResolve}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request details + comments modal */}
      {selectedRequest && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 700, width: "95%" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 8,
              }}
            >
              <div>
                <h3 className="modal-title">
                  Request #{selectedRequest.id} – {selectedRequest.category} –
                  Unit {selectedRequest.unit}
                </h3>
                <p className="modal-text">
                  Submitted: {formatDateTime(selectedRequest.createdAt)}
                </p>
              </div>
              <button
                className="btn btn-secondary"
                style={{ padding: "2px 8px", fontSize: 12 }}
                onClick={closeRequestDetails}
              >
                Close
              </button>
            </div>

            {/* SIDE-BY-SIDE LAYOUT: left = details, right = comments */}
            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                marginTop: 4,
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  marginBottom: 12,
                  padding: 8,
                  borderRadius: 8,
                  background: "#020617",
                  border: "1px solid #1f2937",
                }}
              >
                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    className="status-pill"
                    style={{
                      backgroundColor: statusColor[selectedRequest.status],
                      marginLeft: 4,
                    }}
                  >
                    {statusLabels[selectedRequest.status]}
                  </span>
                </p>
                <p>
                  <strong>Priority:</strong>{" "}
                  <span
                    style={{ color: priorityColor[selectedRequest.priority] }}
                  >
                    {priorityLabels[selectedRequest.priority]}
                  </span>
                </p>
                <p style={{ marginTop: 4 }}>
                  <strong>Description:</strong> {selectedRequest.description}
                </p>
                {selectedRequest.accessInstructions && (
                  <p style={{ marginTop: 4 }}>
                    <strong>Access:</strong>{" "}
                    {selectedRequest.accessInstructions}
                  </p>
                )}
              </div>

              <div
                className="request-comments"
                style={{ flex: 1, minWidth: 0, marginBottom: 12 }}
              >
                <h4 style={{ marginBottom: 8 }}>Comments</h4>

                {commentsLoading && (
                  <p className="text-muted">Loading comments...</p>
                )}
                {commentsError && <p className="text-error">{commentsError}</p>}
                {!commentsLoading &&
                  !commentsError &&
                  comments.length === 0 && (
                    <p className="text-muted">
                      No comments yet. Start the conversation.
                    </p>
                  )}

                <div
                  className="comments-list"
                  style={{
                    maxHeight: 260,
                    overflowY: "auto",
                    paddingRight: 4,
                    marginBottom: 10,
                  }}
                >
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="comment-item"
                      style={{
                        padding: 8,
                        borderRadius: 8,
                        border: "1px solid #111827",
                        background: "#020617",
                        marginBottom: 6,
                      }}
                    >
                      <div
                        className="comment-meta"
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: 4,
                          fontSize: 11,
                          color: "#9ca3af",
                        }}
                      >
                        <span className="comment-author">
                          {c.author?.name} ({c.author?.role})
                        </span>
                        <span className="comment-time">
                          {formatDateTime(c.createdAt)}
                        </span>
                      </div>
                      <p
                        className="comment-body"
                        style={{ fontSize: 13, color: "#e5e7eb" }}
                      >
                        {c.body}
                      </p>
                    </div>
                  ))}
                </div>

                <form className="comment-form" onSubmit={handleAddComment}>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    rows={2}
                    className="textarea"
                    style={{ marginBottom: 6 }}
                  />
                  <div style={{ textAlign: "right" }}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={!newComment.trim()}
                      style={{ fontSize: 12, padding: "4px 10px" }}
                    >
                      Send
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantDashboard;
