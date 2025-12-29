import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import ManagerContactsSection from "../components/ManagerContactsSection"; // Reusing for consistency if needed, though likely not fit here.
// We'll reuse styles from styles.css

// ---------------------------------------------------------------------
// 1. Local Types (similar to ManagerDashboard)
// ---------------------------------------------------------------------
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

type RequestComment = {
    id: number;
    body: string; // Changed from content to body to match backend
    createdAt: string;
    author: {
        id: number;
        name: string;
        email: string;
        role: "tenant" | "manager" | "admin";
    };
    isDeleted?: boolean;
};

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

    comments: RequestComment[];
};

// MaintenanceRow type from MaintenancePortal (for creating jobs)
type MaintenanceRow = {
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

// ---------------------------------------------------------------------
// 3. Helper Configs
// ---------------------------------------------------------------------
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

const statusPipeline: RequestStatus[] = [
    "in_queue",
    "viewed",
    "maintenance_requested",
    "implementing_actions",
    "completed",
];

const getStatusIndex = (status: RequestStatus) => statusPipeline.indexOf(status);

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


const statusOrder: RequestStatus[] = [
    "in_queue",
    "viewed",
    "maintenance_requested",
    "implementing_actions",
    "completed",
];

const categoryOptions = [
    "General",
    "Plumbing",
    "Electrical",
    "HVAC",
    "Appliances",
    "Pest Control",
    "Other",
];

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000",
});

// ---------------------------------------------------------------------
// 3. Component
// ---------------------------------------------------------------------
const ManagerRequestDetailsPage: React.FC = () => {
    const { requestId } = useParams<{ requestId: string }>();
    const navigate = useNavigate();
    const { token, user } = useAuth(); // Use context instead of manual localStorage

    const [request, setRequest] = useState<ManagerRequest | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [newComment, setNewComment] = useState("");
    const [commentNotice, setCommentNotice] = useState<string | null>(null);

    // Maintenance Job Modal State
    const [isCreateJobModalOpen, setIsCreateJobModalOpen] = useState(false);
    const [createJobForm, setCreateJobForm] = useState({
        building: "",
        apt: "",
        category: "General",
        status: "In Queue" as MaintenanceRow["status"],
        dateRequired: "",
        accessInstructions: "",
        timePreference: "anytime" as PreferredTimeWindow,
    });

    // Fetch logic
    useEffect(() => {
        const fetchRequest = async () => {
            try {
                if (!token) return; // Wait for token
                setLoading(true);
                // Use api instance with correct baseURL
                const res = await api.get(`/requests/${requestId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setRequest(res.data);
            } catch (err) {
                console.error(err);
                setError("Failed to load request details.");
            } finally {
                setLoading(false);
            }
        };

        if (requestId && token) {
            fetchRequest();
        }
    }, [requestId, token]);

    const handleStatusChange = async (newStatus: RequestStatus) => {
        if (!request || !token) return;
        try {
            const res = await api.patch(`/requests/${request.id}/status`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequest(prev => prev ? { ...prev, ...res.data } : null);
        } catch (err) {
            console.error(err);
            alert("Failed to update status");
        }
    };

    const handlePriorityChange = async (newPriority: RequestPriority) => {
        if (!request || !token) return;
        try {
            const res = await api.patch(`/requests/${request.id}/priority`, { priority: newPriority }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequest(prev => prev ? { ...prev, ...res.data } : null);
        } catch (err) {
            console.error(err);
            alert("Failed to update priority");
        }
    };

    const handleCategoryChange = async (newCategory: string) => {
        if (!request || !token) return;
        try {
            const res = await api.patch(`/requests/${request.id}/category`, { category: newCategory }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequest(prev => prev ? { ...prev, ...res.data } : null);
        } catch (err) {
            console.error(err);
            alert("Failed to update category");
        }
    };

    const handlePostComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !request || !token) return;

        try {
            const res = await api.post(
                `/requests/${request.id}/comments`,
                { body: newComment }, // Changed 'content' to 'body' to match backend/dashboard
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Optimistically add comment or refetch
            const createdComment = res.data;
            setRequest((prev) =>
                prev
                    ? {
                        ...prev,
                        comments: [...(prev.comments || []), createdComment],
                    }
                    : null
            );
            setNewComment("");
            setCommentNotice("Comment submitted");
            setTimeout(() => setCommentNotice(null), 2000);
        } catch (err) {
            console.error(err);
            alert("Failed to post comment.");
        }
    };

    const handleDeleteComment = async (commentId: number) => {
        if (!request || !token) return;

        try {
            const res = await api.delete<RequestComment>(
                `/requests/${request.id}/comments/${commentId}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            // Replace the matching comment with the server's soft-deleted version
            setRequest((prev) =>
                prev
                    ? {
                        ...prev,
                        comments: prev.comments.map((c) => (c.id === commentId ? res.data : c)),
                    }
                    : null
            );
        } catch (err) {
            console.error(err);
            alert("Failed to delete comment.");
        }
    };

    const handleCreateJob = (e: React.FormEvent) => {
        e.preventDefault();
        if (!createJobForm.building || !createJobForm.apt) {
            alert("Building and Apt # are required.");
            return;
        }

        // Load existing maintenance requests from localStorage
        const savedRequests = localStorage.getItem("kefiat_maintenance_requests");
        let requests: MaintenanceRow[] = [];
        if (savedRequests) {
            try {
                requests = JSON.parse(savedRequests);
            } catch (e) {
                console.error("Failed to parse saved requests", e);
            }
        }

        const newId = requests.length > 0
            ? `MR-${String(Math.max(...requests.map(r => parseInt(r.id.replace("MR-", "")) || 0)) + 1).padStart(5, "0")}`
            : "MR-00001";

        const newJob: MaintenanceRow = {
            id: newId,
            customer: `${createJobForm.building} – Unit ${createJobForm.apt}`,
            reference: null,
            type: `${createJobForm.category}`,
            priority: "Medium",
            status: createJobForm.status,
            owner: "Unassigned",
            dateCreated: new Date().toISOString(),
            dateRequired: createJobForm.dateRequired || new Date().toISOString().split('T')[0],
            estCost: "—",
            poNumber: null,
            actualCost: null,
            linkedRequestId: request?.id || null,
        };

        // Save to localStorage
        const updatedRequests = [newJob, ...requests];
        localStorage.setItem("kefiat_maintenance_requests", JSON.stringify(updatedRequests));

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
        });
    };

    const prettyRole = (role: string) => {
        if (role === "tenant") return "Tenant";
        if (role === "manager") return "Maintenance";
        if (role === "admin") return "Admin";
        return role || "User";
    };

    const formatDateTime = (value: string) =>
        new Date(value).toLocaleString(undefined, {
            dateStyle: "short",
            timeStyle: "short",
        });

    const goToDashboard = () => {
        navigate("/manager");
    };

    if (loading) {
        return (
            <div className="page-shell">
                <div className="page-content" style={{ color: "var(--text-main)" }}>
                    Loading...
                </div>
            </div>
        );
    }

    if (error || !request) {
        return (
            <div className="page-shell">
                <div className="page-content">
                    <p style={{ color: "var(--danger)" }}>{error || "Request not found"}</p>
                    <button className="btn btn-secondary" onClick={goToDashboard}>
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page-shell page-shell--sidebar">
            {/* SIDEBAR (Collapsed) */}
            <aside className="side-nav">
                <button
                    type="button"
                    className="side-nav-item side-nav-item--active"
                    onClick={() => navigate("/manager")}
                >
                    <span className="side-nav-icon">📋</span>
                    <span className="side-nav-label">Requests</span>
                </button>
                <button
                    type="button"
                    className="side-nav-item"
                    onClick={() => navigate("/manager")}
                >
                    <span className="side-nav-icon">📅</span>
                    <span className="side-nav-label">Calendar</span>
                </button>
                <button
                    type="button"
                    className="side-nav-item"
                    onClick={() => navigate("/manager")}
                >
                    <span className="side-nav-icon">👥</span>
                    <span className="side-nav-label">Contacts</span>
                </button>
                <button
                    type="button"
                    className="side-nav-item"
                    onClick={() => navigate("/manager")}
                >
                    <span className="side-nav-icon">📊</span>
                    <span className="side-nav-label">Analytics</span>
                </button>
                <button
                    type="button"
                    className="side-nav-item"
                    onClick={() => navigate("/manager")}
                >
                    <span className="side-nav-icon">🛠</span>
                    <span className="side-nav-label">Maintenance</span>
                </button>
                <button
                    type="button"
                    className="side-nav-item"
                    onClick={() => navigate("/manager")}
                >
                    <span className="side-nav-icon">⚙️</span>
                    <span className="side-nav-label">Settings</span>
                </button>
            </aside>

            <div className="page">
                <header className="page-header">
                    <div className="page-header-main">
                        <button
                            onClick={goToDashboard}
                            style={{
                                background: "transparent",
                                border: "none",
                                color: "var(--text-muted)",
                                fontSize: 14,
                                cursor: "pointer",
                                marginRight: 12,
                            }}
                        >
                            ⬅ Back
                        </button>
                        <h1 className="page-title">
                            Request #{request.id} – Unit {request.unit}
                        </h1>
                    </div>
                    <div className="page-header-actions">
                        <button
                            className="btn btn-primary"
                            onClick={() => setIsCreateJobModalOpen(true)}
                        >
                            Create Maintenance Job
                        </button>
                    </div>
                </header>

                <main className="page-content">
                    {/* TOP GRID: 3 COLUMNS */}
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr 1fr",
                            gap: 20,
                            marginBottom: 24,
                        }}
                    >
                        {/* COLUMN 1: CONTEXT (Tenant & Status) */}
                        <div className="card">
                            <h2 className="card-title" style={{ marginBottom: 16 }}>
                                Tenant Context
                            </h2>
                            <div style={{ marginBottom: 12 }}>
                                <label className="field-label">Tenant Name</label>
                                <div style={{ color: "var(--text-main)" }}>{request.tenant.name}</div>
                            </div>
                            <div style={{ marginBottom: 12 }}>
                                <label className="field-label">Contact Info</label>
                                <div style={{ fontSize: 13, color: "var(--text-main)" }}>
                                    {request.tenant.email}
                                </div>
                                <div style={{ fontSize: 13, color: "var(--text-main)" }}>
                                    {request.phone}
                                </div>
                            </div>
                            <div style={{ marginBottom: 12 }}>
                                <label className="field-label">Access Instructions</label>
                                <div style={{ fontSize: 13, color: "var(--text-muted)", fontStyle: "italic" }}>
                                    {request.accessInstructions || "None provided"}
                                </div>
                            </div>
                            <div style={{ marginTop: 20 }}>
                                <label className="field-label">Category</label>
                                <select
                                    className="select"
                                    style={{ width: "100%", marginTop: 4 }}
                                    value={request.category}
                                    onChange={(e) => handleCategoryChange(e.target.value)}
                                >
                                    {categoryOptions.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            </div>

                            {/* TIMELINE */}
                            <div style={{ marginTop: 24 }}>
                                <label className="field-label" style={{ marginBottom: 12, display: "block" }}>Timeline</label>
                                <div className="request-timeline" style={{ background: "var(--bg)", padding: 8, borderRadius: 8, border: "1px solid var(--border-subtle)" }}>
                                    <div className="request-timeline-bar-row">
                                        {statusPipeline.map((step, idx) => (
                                            <div key={step} className="request-timeline-step">
                                                {idx <= getStatusIndex(request.status) && (
                                                    <div className="request-timeline-step-fill" />
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <div className="request-timeline-label-row">
                                        {statusPipeline.map((step) => (
                                            <div key={step} className="request-timeline-label" style={{ fontSize: 9 }}>
                                                {statusLabels[step]}
                                            </div>
                                        ))}
                                    </div>

                                    <div style={{ marginTop: 4, display: "flex", justifyContent: "space-between", gap: 2 }}>
                                        {statusPipeline.map((step, index) => {
                                            const times = [
                                                { status: "in_queue", time: request.inQueueAt || request.createdAt },
                                                { status: "viewed", time: request.viewedAt },
                                                { status: "maintenance_requested", time: request.maintenanceRequestedAt },
                                                { status: "implementing_actions", time: request.implementingActionsAt },
                                                { status: "completed", time: request.completedAt },
                                            ];
                                            const timeEntry = times.find((t) => t.status === step);
                                            const timeVal = timeEntry?.time || null;
                                            const timeStr = timeVal ? formatTimeOnly(timeVal) : null;

                                            let delta: string | null = null;
                                            if (index > 0 && timeVal && times[index - 1].time) {
                                                delta = formatDuration(times[index - 1].time as string, timeVal);
                                            }

                                            return (
                                                <div key={step} style={{ flex: 1, textAlign: "center", fontSize: 10, lineHeight: 1.1 }}>
                                                    <div style={{ color: timeStr ? "var(--text-main)" : "var(--text-muted)" }}>
                                                        {timeStr || "—"}
                                                    </div>
                                                    {delta && (
                                                        <div style={{ marginTop: 1, fontSize: 9, color: "var(--text-muted)" }}>
                                                            +{delta}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* COLUMN 2: METADATA & STATUS (Moved to Middle) */}
                        <div className="card">
                            <h2 className="card-title" style={{ marginBottom: 16 }}>
                                Status & Meta
                            </h2>
                            <div style={{ marginBottom: 16 }}>
                                <label className="field-label">Current Status</label>
                                <select
                                    className="select"
                                    style={{
                                        display: "block",
                                        width: "100%",
                                        marginTop: 4,
                                        borderColor: statusColor[request.status] // Visual cue
                                    }}
                                    value={request.status}
                                    onChange={(e) => handleStatusChange(e.target.value as RequestStatus)}
                                >
                                    {statusOrder.map(s => (
                                        <option key={s} value={s}>{statusLabels[s]}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <label className="field-label">Priority</label>
                                <select
                                    className="select"
                                    style={{
                                        display: "block",
                                        width: "100%",
                                        marginTop: 4,
                                        color: priorityColor[request.priority]
                                    }}
                                    value={request.priority}
                                    onChange={(e) => handlePriorityChange(e.target.value as RequestPriority)}
                                >
                                    <option value="low">Low</option>
                                    <option value="normal">Normal</option>
                                    <option value="high">High</option>
                                    <option value="emergency">Emergency</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <label className="field-label">Preferred Time</label>
                                <div style={{ fontSize: 13, color: "var(--text-main)" }}>
                                    {request.preferredTimeWindow || "Anytime"}
                                </div>
                            </div>
                            <hr style={{ borderColor: "var(--border-subtle)", margin: "16px 0" }} />
                            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                <div>Created: {new Date(request.createdAt).toLocaleString()}</div>
                                <div style={{ marginTop: 4 }}>
                                    Last Updated: {new Date(request.updatedAt).toLocaleString()}
                                </div>
                            </div>
                        </div>

                        {/* COLUMN 3: THE WORK */}
                        <div className="card" style={{ display: "flex", flexDirection: "column" }}>
                            <h2 className="card-title" style={{ marginBottom: 16 }}>
                                Work Details
                            </h2>
                            <div style={{ flex: 1 }}>
                                <label className="field-label">Issue Description</label>
                                <p
                                    style={{
                                        fontSize: 14,
                                        lineHeight: 1.5,
                                        color: "var(--text-main)",
                                        whiteSpace: "pre-wrap",
                                    }}
                                >
                                    {request.description}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* BOTTOM SECTION: COMMENTS */}
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 20,
                        }}
                    >
                        {/* LEFT: Internal Review (Read Only for now) */}
                        <div className="card">
                            <h2 className="card-title" style={{ marginBottom: 16 }}>
                                Internal Review (Logs)
                            </h2>
                            <div style={{
                                height: 260,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: "var(--bg-elevated)",
                                borderRadius: 8,
                                border: "1px dashed var(--border-subtle)"
                            }}>
                                <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)", letterSpacing: 1 }}>
                                    COMING SOON !
                                </p>
                            </div>
                        </div>

                        {/* RIGHT: Interactive Comments (Chat) */}
                        <div className="card">
                            <h2 className="card-title" style={{ marginBottom: 16 }}>
                                Interactive Comments
                            </h2>
                            <div
                                style={{
                                    maxHeight: 260,
                                    overflowY: "auto",
                                    padding: 8,
                                    borderRadius: 8,
                                    background: "var(--comment-bg)",
                                    border: "1px solid var(--border-subtle)",
                                    marginBottom: 16,
                                }}
                            >
                                {(!request.comments || request.comments.length === 0) ? (
                                    <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0, padding: 8 }}>
                                        No comments yet. Start the conversation below.
                                    </p>
                                ) : (
                                    request.comments.map((c) => {
                                        // Need 'user' from auth context to check ownership
                                        const isMine = user && c.author && (c.author.id === user.id);

                                        return (
                                            <div
                                                key={c.id}
                                                className="comment-bubble"
                                                style={{
                                                    opacity: c.isDeleted ? 0.6 : 1,
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "flex-start",
                                                        marginBottom: 2,
                                                    }}
                                                >
                                                    <div className="comment-author">
                                                        {c.author?.name} ({prettyRole(c.author?.role)}){" "}
                                                        <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: 4 }}>
                                                            • {formatDateTime(c.createdAt)}
                                                        </span>
                                                    </div>

                                                    {isMine && !c.isDeleted && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteComment(c.id)}
                                                            style={{
                                                                background: "transparent",
                                                                border: "none",
                                                                cursor: "pointer",
                                                                padding: 4,
                                                                marginLeft: 8,
                                                                color: "var(--text-muted)",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                transition: "all 0.2s ease"
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.currentTarget.style.color = "#ef4444";
                                                                e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
                                                                e.currentTarget.style.borderRadius = "4px";
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.currentTarget.style.color = "var(--text-muted)";
                                                                e.currentTarget.style.background = "transparent";
                                                            }}
                                                            title="Delete comment"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>

                                                <div
                                                    className="comment-body"
                                                    style={{
                                                        fontSize: 13,
                                                        color: "var(--text-main)",
                                                        textDecoration: c.isDeleted ? "line-through" : "none",
                                                    }}
                                                >
                                                    {c.body}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <form onSubmit={handlePostComment}>
                                {commentNotice && (
                                    <div style={{ fontSize: 11, color: "var(--primary-hover)", marginBottom: 4 }}>
                                        {commentNotice}
                                    </div>
                                )}
                                <textarea
                                    value={newComment}
                                    onChange={(e) => {
                                        setNewComment(e.target.value);
                                        if (commentNotice) setCommentNotice(null);
                                    }}
                                    className="textarea"
                                    placeholder="Add a comment or update..."
                                    style={{
                                        fontSize: 13,
                                        minHeight: 70,
                                        marginBottom: 8,
                                    }}
                                />
                                <button
                                    type="submit"
                                    disabled={!newComment.trim()}
                                    className="btn btn-primary"
                                    style={{ fontSize: 13, paddingInline: 14 }}
                                >
                                    Send Message
                                </button>
                            </form>
                        </div>
                    </div>
                </main>
            </div >

            {/* CREATE JOB MODAL */}
            {isCreateJobModalOpen && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
                }} onClick={() => setIsCreateJobModalOpen(false)}>
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: 900,
                            maxWidth: "95%",
                            display: "flex",
                            flexDirection: "column",
                            maxHeight: "90vh",
                            borderRadius: 16,
                            overflow: "hidden",
                            background: "var(--bg)",
                            border: "1px solid var(--border-subtle)",
                            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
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
                                <h3 style={{ fontSize: 24, marginBottom: 6, fontWeight: 600 }}>New Maintenance Job</h3>
                                <p style={{ fontSize: 14, marginBottom: 0, color: "var(--text-muted)" }}>Create a new ticket for the maintenance team.</p>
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
                                                <label style={{ display: "block", marginBottom: 4, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>LOCATION</label>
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
                                                <label style={{ display: "block", marginBottom: 4, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>CATEGORY</label>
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
                                                <label style={{ display: "block", marginBottom: 4, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>INITIAL STATUS</label>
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
                                                <label style={{ display: "block", marginBottom: 4, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>DATE REQUIRED</label>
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
                                                <label style={{ display: "block", marginBottom: 4, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>PREFERRED TIME</label>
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

                                            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                                                <label style={{ display: "block", marginBottom: 4, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>NOTES / ACCESS</label>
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
                                        className="btn btn-secondary"
                                        onClick={() => setIsCreateJobModalOpen(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        style={{ display: "flex", alignItems: "center", gap: 8 }}
                                    >
                                        <span>+</span> Create Job
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div >
    );
};

export default ManagerRequestDetailsPage;
