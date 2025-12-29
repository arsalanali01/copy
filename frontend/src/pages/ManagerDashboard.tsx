import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Existing Components
import ManagerMaintenanceSection from "../components/ManagerMaintenanceSection";
import ManagerAnalyticsSection from "../components/ManagerAnalyticsSection";
import ManagerSettingsSection from "../components/ManagerSettingsSection";
import ManagerRequestsSection from "../components/ManagerRequestsSection";
import ManagerCalendarSection from "../components/ManagerCalendarSection";
import ManagerContactsSection from "../components/ManagerContactsSection";

// New Placeholder Components
import ManagerPropertiesSection from "../components/ManagerPropertiesSection";
import ManagerLeasesSection from "../components/ManagerLeasesSection";
import ManagerViolationsSection from "../components/ManagerViolationsSection";
import ManagerFinancialsSection from "../components/ManagerFinancialsSection";
import ManagerCommunicationsSection from "../components/ManagerCommunicationsSection";
import ManagerTeamSection from "../components/ManagerTeamSection";
import ManagerVendorsSection from "../components/ManagerVendorsSection";
import ManagerComplaintsSection from "../components/ManagerComplaintsSection";
import ManagerParkingSection from "../components/ManagerParkingSection";

// Icons
const Icons = {
  Dashboard: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
  Operations: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>,
  Leasing: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>,
  Finance: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>,
  Communication: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>,
  Team: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
  System: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>,
  Complaints: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
};

/* =========================================================
   TYPES
   ========================================================= */
type RequestStatus = "in_queue" | "viewed" | "maintenance_requested" | "implementing_actions" | "completed";
type RequestPriority = "low" | "normal" | "high" | "emergency";
type PreferredTimeWindow = "morning" | "afternoon" | "evening" | "anytime" | null;
type UpdatedByRole = "tenant" | "manager" | "system";

export type ManagerRequest = {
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

type Contact = {
  id: number;
  name: string;
  role: string;
  phone: string;
  email: string;
  unit: string;
  createdAt: string;
};

// NAVIGATION CONFIG
type NavGroup = "Dashboard" | "Operations" | "Complaints" | "Leasing" | "Finance" | "Communication" | "Team" | "System";
type NavItemKey =
  | "dashboard_home"
  | "ops_requests" | "ops_calendar" | "ops_violations"
  | "complaints_issue" | "complaints_parking" | "complaints_service" | "complaints_policy"
  | "lease_properties" | "lease_tenants" | "lease_contracts"
  | "fin_rentroll" | "fin_expenses" | "fin_reports"
  | "comm_inbox" | "comm_announcements"
  | "team_staff" | "team_vendors"
  | "sys_analytics" | "sys_settings";

interface NavStructure {
  label: string;
  group: NavGroup;
  icon: React.FC<any>;
  items: { label: string; key: NavItemKey }[];
  directLinkKey?: NavItemKey; // If present, clicking group header navigates directly
}

const navStructure: NavStructure[] = [
  {
    label: "Dashboard", group: "Dashboard", icon: Icons.Dashboard,
    items: [],
    directLinkKey: "dashboard_home"
  },
  {
    label: "Operations", group: "Operations", icon: Icons.Operations,
    items: [
      { label: "Maintenance", key: "ops_requests" },
      { label: "Calendar", key: "ops_calendar" },
      { label: "Violations", key: "ops_violations" },
    ]
  },
  {
    label: "Complaints", group: "Complaints", icon: Icons.Complaints,
    items: [
      { label: "Neighbor Issue", key: "complaints_issue" },
      { label: "Parking Issue", key: "complaints_parking" },
      { label: "Service Quality", key: "complaints_service" },
      { label: "Property Policy", key: "complaints_policy" },
    ]
  },
  {
    label: "Leasing", group: "Leasing", icon: Icons.Leasing,
    items: [
      { label: "Properties", key: "lease_properties" },
      { label: "Tenants", key: "lease_tenants" },
      { label: "Leases", key: "lease_contracts" },
    ]
  },
  {
    label: "Finance", group: "Finance", icon: Icons.Finance,
    items: [
      { label: "Rent Roll", key: "fin_rentroll" },
      { label: "Expenses", key: "fin_expenses" },
      { label: "Reports", key: "fin_reports" },
    ]
  },
  {
    label: "Communication", group: "Communication", icon: Icons.Communication,
    items: [
      { label: "Messages", key: "comm_inbox" },
    ]
  },
  {
    label: "Team", group: "Team", icon: Icons.Team,
    items: [
      { label: "Staff", key: "team_staff" },
      { label: "Vendors", key: "team_vendors" },
    ]
  },
  {
    label: "System", group: "System", icon: Icons.System,
    items: [
      { label: "Analytics", key: "sys_analytics" },
      { label: "Settings", key: "sys_settings" },
    ]
  },
];

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000",
});

// --- TYPES (Expanded) ---
type RequestComment = {
  id: number;
  body: string;
  imageUrl?: string;
  createdAt: string;
  author: {
    id: number;
    name: string;
    email: string;
    role: "tenant" | "manager" | "admin";
  };
  isDeleted?: boolean;
};

// --- HELPER CONFIGS (Copied for Modal) ---
const statusPipeline: RequestStatus[] = ["in_queue", "viewed", "maintenance_requested", "implementing_actions", "completed"];
const getStatusIndex = (status: RequestStatus) => statusPipeline.indexOf(status);
const statusLabels: Record<RequestStatus, string> = { in_queue: "In Queue", viewed: "Viewed", maintenance_requested: "Maintenance Requested", implementing_actions: "Implementing Actions", completed: "Completed" };
const formatTimeOnly = (val: string) => new Date(val).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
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
const formatDateTime = (val: string) => new Date(val).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
const prettyRole = (role: string) => { if (role === "tenant") return "Tenant"; if (role === "manager") return "Maintenance"; if (role === "admin") return "Admin"; return role || "User"; };


// --- RICH MODAL COMPONENT ---
const RequestDetailsModal: React.FC<{
  request: ManagerRequest;
  onClose: () => void;
  onEscalate: (id: number) => void;
}> = ({ request: initialRequest, onClose, onEscalate }) => {
  const { token, user } = useAuth();
  const [fullRequest, setFullRequest] = useState<ManagerRequest & { comments: RequestComment[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [commentNotice, setCommentNotice] = useState<string | null>(null);

  // Fetch full details (comments, timeline) on mount
  useEffect(() => {
    const fetchDetails = async () => {
      if (!token) return;
      try {
        const res = await api.get(`/requests/${initialRequest.id}`, { headers: { Authorization: `Bearer ${token}` } });
        setFullRequest(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to load full details", err);
        setLoading(false);
      }
    };
    fetchDetails();
  }, [initialRequest.id, token]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !token) return; // Fix: Don't block on !fullRequest
    // Use initialRequest.id as fallback if fullRequest is null
    const targetId = fullRequest?.id || initialRequest.id;
    try {
      const res = await api.post(`/requests/${targetId}/comments`, { body: newComment }, { headers: { Authorization: `Bearer ${token}` } });
      setFullRequest(prev => {
        // If no fullRequest yet, mock it with minimal data + new comment
        if (!prev) return { ...initialRequest, comments: [res.data] } as any;
        return { ...prev, comments: [...(prev.comments || []), res.data] };
      });
      setNewComment("");
      setCommentNotice("Sent");
      setTimeout(() => setCommentNotice(null), 2000);
    } catch (err) { alert("Failed to post comment"); }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!fullRequest || !token) return;
    try {
      const res = await api.delete(`/requests/${fullRequest.id}/comments/${commentId}`, { headers: { Authorization: `Bearer ${token}` } });
      setFullRequest(prev => prev ? { ...prev, comments: prev.comments.map(c => c.id === commentId ? res.data : c) } : null);
    } catch (err) { alert("Failed to delete comment"); }
  };

  const req = fullRequest || initialRequest; // Fallback to initial while loading active fields
  const comments = fullRequest?.comments || [];

  return ReactDOM.createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content rich-modal-modern" onClick={e => e.stopPropagation()}>
        <div className="glass-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Request #{req.id}</h3>
            <span className={`status-badge ${req.status}`}>{req.status.replace('_', ' ')}</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.5)', border: 'none' }} onClick={() => window.open(`/manager/requests/${req.id}`, '_blank')}>Open Full Page ↗</button>
            <button className="close-btn" style={{ fontSize: 20, opacity: 0.6 }} onClick={onClose}>&times;</button>
          </div>
        </div>

        <div className="modal-body">
          {/* SIDEBAR: Context */}
          <div className="modal-sidebar">
            <div className="info-block">
              <div className="info-label">Tenant</div>
              <div className="info-value" style={{ fontWeight: 600 }}>{req.tenant.name}</div>
              <div className="sub-text">{req.phone}</div>
              <div className="sub-text">{req.tenant.email}</div>
            </div>

            <div className="info-block">
              <div className="info-label">Details</div>
              <div style={{ marginBottom: 4 }}><span className="sub-text">Category:</span> <span className="info-value">{req.category}</span></div>
              <div style={{ marginBottom: 4 }}><span className="sub-text">Priority:</span> <span className={`priority-badge ${req.priority}`}>{req.priority}</span></div>
              <div><span className="sub-text">Unit:</span> <span className="info-value">{req.unit}</span></div>
            </div>

            <div className="info-block">
              <div className="info-label">Timeline</div>
              {/* Mini Timeline Vertical */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {statusPipeline.map((step, i) => {
                  const active = i <= getStatusIndex(req.status);
                  return (
                    <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: active ? 1 : 0.4 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: active ? 'var(--primary)' : '#ccc' }}></div>
                      <span style={{ fontSize: 11, fontWeight: active ? 600 : 400 }}>{statusLabels[step]}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* MAIN: Description + Chat */}
          <div className="modal-main-content">
            <div className="ticket-context">
              <div className="info-label">Description</div>
              <p style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--text-main)' }}>{req.description}</p>
            </div>

            <div className="chat-window">
              <div className="chat-messages-area">
                {loading && !fullRequest && <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>Loading history...</div>}

                {comments.length === 0 && !loading && (
                  <div style={{ textAlign: 'center', padding: 40, color: '#ccc' }}>
                    <div style={{ fontSize: 40, marginBottom: 10 }}>💬</div>
                    <div>No comments yet. Start the conversation!</div>
                  </div>
                )}

                {comments.map(c => {
                  const isMine = user && c.author && String(c.author.id) === String(user.id);
                  return (
                    <div key={c.id} className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                      <div className="chat-meta">
                        <span>{isMine ? 'Me' : c.author?.name}</span>
                        <span>{formatDateTime(c.createdAt)}</span>
                      </div>
                      <div>
                        {c.imageUrl && (
                          <div style={{ marginBottom: 8 }}>
                            <img
                              src={`${(api.defaults.baseURL || 'http://localhost:4000').replace(/\/api$/, '')}/${c.imageUrl?.includes('uploads') ? c.imageUrl : 'uploads/' + c.imageUrl}`}
                              alt="Attachment"
                              style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, cursor: 'pointer', display: 'block' }}
                              onClick={() => window.open(`${(api.defaults.baseURL || 'http://localhost:4000').replace(/\/api$/, '')}/${c.imageUrl?.includes('uploads') ? c.imageUrl : 'uploads/' + c.imageUrl}`, '_blank')}
                              onError={(e) => console.log('Image load error', e.currentTarget.src)}
                              crossOrigin="anonymous"
                            />
                          </div>
                        )}
                        {c.body}
                        {isMine && !c.isDeleted && (
                          <span
                            onClick={() => handleDeleteComment(c.id)}
                            style={{ marginLeft: 8, cursor: 'pointer', opacity: 0.5, fontSize: 10 }}
                            title="Delete"
                          >🗑</span>
                        )}
                      </div>
                      {c.isDeleted && <span className="deleted-tag" style={{ display: 'block', fontSize: 10, marginTop: 4, fontStyle: 'italic' }}>(Deleted)</span>}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handlePostComment} className="chat-input-area">
                <input
                  className="chat-input"
                  type="text"
                  placeholder="Type your reply..."
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                />
                <button
                  type="submit"
                  className="send-btn-circle"
                  disabled={!newComment.trim()}
                >
                  ➤
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};


const ManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();

  // STATE: Theme
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // STATE: Navigation
  const [collapsed, setCollapsed] = useState(true); // Sidebar state
  const [activeGroup, setActiveGroup] = useState<NavGroup>("Dashboard");
  const [activePage, setActivePage] = useState<NavItemKey>("dashboard_home");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "Operations": true,
    "Complaints": false,
    "Leasing": false,
    "Finance": false,
    "Communication": false,
    "Team": false,
    "System": false,
  });

  // STATE: Data
  const [requests, setRequests] = useState<ManagerRequest[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<{ id: string; requestId: number; }[]>([]);

  // STATE: Calendar
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  // STATE: Modal
  const [selectedRequest, setSelectedRequest] = useState<ManagerRequest | null>(null);

  // Filters State
  const [statusFilter, setStatusFilter] = useState<"all" | RequestStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | RequestPriority>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "last7" | "last30">("all");
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: "id" | "createdAt" | "dateDue" | "updatedAt"; direction: "asc" | "desc"; }>({ key: "createdAt", direction: "desc" });

  // Polling logic
  const prevRequestsRef = useRef<number[]>([]);
  const initialLoadRef = useRef(true);

  useEffect(() => {
    if (!token) return;
    const fetchRequests = async () => {
      try {
        const res = await api.get("/requests", { headers: { Authorization: `Bearer ${token}` } });

        const currentRequests = res.data;
        const currentIds = currentRequests.map((r: ManagerRequest) => r.id);

        if (initialLoadRef.current) {
          prevRequestsRef.current = currentIds;
          initialLoadRef.current = false;
        } else {
          const newIds = currentIds.filter((id: number) => !prevRequestsRef.current.includes(id));
          newIds.forEach((id: number) => addToast(id));
          prevRequestsRef.current = currentIds;
        }

        setRequests(currentRequests);
        setLoading(false);
      } catch (err) {
        console.error(err);
        if (initialLoadRef.current) setError("Failed to load requests");
        setLoading(false);
      }
    };
    fetchRequests();
    const interval = setInterval(fetchRequests, 5000);
    return () => clearInterval(interval);
  }, [token]);

  // Toast Logic
  const addToast = (requestId: number) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, requestId }]);
    setTimeout(() => removeToast(id), 5000);
  };
  const removeToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // Data Filtering
  const filteredRequests = useMemo(() => {
    let result = [...requests];

    // 1. Status - Fix: "active" filter (or undefined/empty filter) should exclude completed
    if (statusFilter === "all") {
      // "all" (as per user UI label "Active (All)") usually means everything NOT completed
      // Unless "all" specifically means "History" including completed.
      // Given user said "when completed it doesn't go away", they expect generic view to hide completed.
      // Let's assume the UI dropdown "Active (All)" maps to 'active' here logic-wise to hide completed.

      // Treat 'all' as 'Active Only' based on label
      result = result.filter(r => r.status !== "completed");
    } else {
      // Specific status selected (e.g. "completed", "in_queue")
      result = result.filter(r => r.status === statusFilter);
    }

    // 2. Priority
    if (priorityFilter !== "all") result = result.filter(r => r.priority === priorityFilter);

    // 3. Category
    if (categoryFilter !== "all") result = result.filter(r => r.category === categoryFilter);

    // 4. Date
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = now.getTime() - 7 * 86400000;
    const thirtyDaysAgo = now.getTime() - 30 * 86400000;

    if (dateFilter !== "all") {
      result = result.filter(r => {
        const createdTs = new Date(r.createdAt).getTime();
        if (dateFilter === "today") return createdTs >= todayStart;
        if (dateFilter === "last7") return createdTs >= sevenDaysAgo;
        if (dateFilter === "last30") return createdTs >= thirtyDaysAgo;
        return true;
      });
    }

    // 5. Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.unit.toLowerCase().includes(q) ||
        r.tenant.name.toLowerCase().includes(q) ||
        String(r.id).includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.phone.includes(q)
      );
    }

    // 6. Sort
    result.sort((a, b) => {
      const valA = a[sortConfig.key] ?? (sortConfig.key === 'id' ? 0 : "");
      const valB = b[sortConfig.key] ?? (sortConfig.key === 'id' ? 0 : "");

      if (sortConfig.key === "id") {
        return sortConfig.direction === "asc" ? (Number(valA) - Number(valB)) : (Number(valB) - Number(valA));
      }

      // Dates
      const dateA = new Date(valA as string).getTime() || 0;
      const dateB = new Date(valB as string).getTime() || 0;
      if (dateA !== dateB) return sortConfig.direction === "asc" ? dateA - dateB : dateB - dateA;
      return 0;
    });
    return result;
  }, [requests, statusFilter, priorityFilter, categoryFilter, dateFilter, search, sortConfig]);

  // Calendar Props Preparation
  const requestsByDate = useMemo(() => {
    const map: Record<string, ManagerRequest[]> = {};
    requests.forEach(r => {
      // Use dateDue or createdAt? Typically Calendar shows Due Dates or Created.
      // Let's use dateDue if available, else createdAt
      const dStr = r.dateDue || r.createdAt;
      const dateKey = new Date(dStr).toLocaleDateString("en-CA", { timeZone: "America/Chicago" }); // YYYY-MM-DD
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(r);
    });
    return map;
  }, [requests]);

  const goToMonth = (offset: number) => {
    setCalendarMonth(prev => {
      const next = new Date(prev);
      next.setMonth(prev.getMonth() + offset);
      return next;
    });
  };

  const totalOpen = requests.filter(r => r.status !== "completed").length;
  const totalCompleted = requests.filter(r => r.status === "completed").length;

  const jobsDueThisWeek = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay();
    const start = new Date(now);
    start.setDate(now.getDate() - currentDay);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return requests.filter((r) => {
      if (r.status === "completed") return false;
      if (!r.dateDue) return false;
      const due = new Date(r.dateDue);
      return due >= start && due <= end;
    }).length;
  }, [requests]);

  // HANDLERS
  const toggleGroup = (group: string) => {
    if (collapsed) setCollapsed(false); // Auto expand sidebar if group clicked
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const handleNavClick = (key: NavItemKey, group: NavGroup) => {
    setActivePage(key);
    setActiveGroup(group);
  };

  // Request Handlers
  const handleStatusChange = async (id: number, val: RequestStatus) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: val } : r));
    try { await api.patch(`/requests/${id}/status`, { status: val }, { headers: { Authorization: `Bearer ${token}` } }); } catch { }
  };
  const handlePriorityChange = async (id: number, val: RequestPriority) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, priority: val } : r));
    try { await api.patch(`/requests/${id}/priority`, { priority: val }, { headers: { Authorization: `Bearer ${token}` } }); } catch { }
  };
  const handleCategoryChange = async (id: number, val: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, category: val } : r));
    try { await api.patch(`/requests/${id}/category`, { category: val }, { headers: { Authorization: `Bearer ${token}` } }); } catch { }
  };
  const handleDateDueChange = async (id: number, dateStr: string | null) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, dateDue: dateStr } : r));
    try { await api.patch(`/requests/${id}/dateDue`, { dateDue: dateStr }, { headers: { Authorization: `Bearer ${token}` } }); } catch { }
  };

  // MODAL OPENER
  const openRequestDetails = (req: ManagerRequest) => {
    setSelectedRequest(req); // Show Modal
  };

  // ESCALATE (From Modal)
  const handleEscalate = (id: number) => {
    setSelectedRequest(null);
    navigate(`/manager/requests/${id}`);
  };

  // Contact Handlers
  const handleAddContact = async (c: any) => { /* Placeholder */ };
  const handleRemoveContact = async (id: number) => { /* Placeholder */ };

  // RENDER CONTENT SWITCHER
  const renderContent = () => {
    switch (activePage) {
      case "dashboard_home":
        return (
          <div className="fade-in">
            {/* 1. Recent Activity (Requests) First */}
            <div style={{ marginBottom: 30 }}>
              <h3 className="text-lg font-bold mb-4">Recent Activity</h3>
              <ManagerRequestsSection
                loading={loading}
                error={error}
                totalOpen={totalOpen}
                jobsDueThisWeek={0}
                totalCompleted={totalCompleted}
                filteredRequests={filteredRequests.slice(0, 5)}
                statusFilter={statusFilter as any} setStatusFilter={setStatusFilter as any}
                priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
                categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter}
                dateFilter={dateFilter} setDateFilter={setDateFilter}
                search={search} setSearch={setSearch}
                sortConfig={sortConfig} setSortConfig={setSortConfig}
                handleStatusChange={handleStatusChange}
                handlePriorityChange={handlePriorityChange}
                handleCategoryChange={handleCategoryChange}
                handleDateDueChange={handleDateDueChange}
                openRequestDetails={openRequestDetails}
              />
            </div>

            {/* 2. Analytics Second */}
            <ManagerAnalyticsSection />
          </div>
        );

      case "ops_requests":
        return <ManagerRequestsSection
          loading={loading} error={error}
          totalOpen={totalOpen} jobsDueThisWeek={jobsDueThisWeek} totalCompleted={totalCompleted}
          filteredRequests={filteredRequests}
          statusFilter={statusFilter as any} setStatusFilter={setStatusFilter as any}
          priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
          categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter}
          dateFilter={dateFilter} setDateFilter={setDateFilter}
          search={search} setSearch={setSearch}
          sortConfig={sortConfig} setSortConfig={setSortConfig}
          handleStatusChange={handleStatusChange}
          handlePriorityChange={handlePriorityChange}
          handleCategoryChange={handleCategoryChange}
          handleDateDueChange={handleDateDueChange}
          openRequestDetails={openRequestDetails}
        />;
      case "ops_calendar":
        return <ManagerCalendarSection
          calendarMonth={calendarMonth}
          setCalendarMonth={setCalendarMonth}
          requestsByDate={requestsByDate}
          maintenanceJobs={[]} // Add job data if available
          selectedDateKey={selectedDateKey}
          setSelectedDateKey={setSelectedDateKey}
          openRequestDetails={openRequestDetails}
        />;
      case "ops_violations": return <ManagerViolationsSection />;
      case "complaints_issue": return <ManagerComplaintsSection />;
      case "complaints_parking": return <ManagerParkingSection />;
      case "complaints_service": return <div className="fade-in" style={{ padding: 24 }}><h2>Service Quality</h2><p>Coming Soon</p></div>;
      case "complaints_policy": return <div className="fade-in" style={{ padding: 24 }}><h2>Property Policy</h2><p>Coming Soon</p></div>;
      case "lease_properties": return <ManagerPropertiesSection />;
      case "lease_contracts": return <ManagerLeasesSection />;
      case "lease_tenants": return <ManagerContactsSection contacts={contacts} contactForm={{ name: '', email: '', phone: '', role: 'tenant', unit: '' }} setContactForm={() => { }} contactError={null} handleAddContact={handleAddContact} formatDateOnly={(d) => d} onRemoveContact={handleRemoveContact} />;
      case "fin_rentroll":
      case "fin_expenses":
      case "fin_reports": return <ManagerFinancialsSection />;
      case "comm_inbox": return <ManagerCommunicationsSection />;
      case "team_staff":
        // Restored "Contacts" Page functionality here for Staff/Team
        return <ManagerContactsSection
          contacts={contacts}
          contactForm={{ name: '', email: '', phone: '', role: 'manager', unit: '' }}
          setContactForm={() => { }}
          contactError={null}
          handleAddContact={handleAddContact}
          formatDateOnly={(d) => d}
          onRemoveContact={handleRemoveContact}
        />;
      case "team_vendors": return <ManagerVendorsSection />;
      case "sys_analytics": return <ManagerAnalyticsSection />;
      case "sys_settings": return <ManagerSettingsSection theme={"dark"} onChangeTheme={() => { }} />;

      default: return <div>Page not found</div>;
    }
  };

  return (
    <div className="layout-container">
      {/* SIDEBAR */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header" style={{ justifyContent: collapsed ? 'center' : 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="app-logo-circle">K</div>
            <span className="app-name">Kefiat v2</span>
          </div>
          {/* Collapse Button */}
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {collapsed ? <path d="M13 17l5-5-5-5M6 17l5-5-5-5" /> : <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />}
            </svg>
          </button>
        </div>

        <nav className="sidebar-nav">
          {navStructure.map((group) => {
            const isActiveGroup = activeGroup === group.group;
            const isExpanded = expandedGroups[group.group];
            const Icon = group.icon;

            return (
              <div key={group.group} className="nav-group">
                <button
                  className={`nav-item ${isActiveGroup ? "active" : ""}`}
                  onClick={() => {
                    if (group.directLinkKey) {
                      setActivePage(group.directLinkKey);
                      setActiveGroup(group.group);
                    } else {
                      toggleGroup(group.group);
                    }
                  }}
                  title={collapsed ? group.label : ""}
                  style={{ justifyContent: collapsed ? 'center' : 'space-between' }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Icon />
                    <span>{group.label}</span>
                  </div>
                  {!collapsed && !group.directLinkKey && <span style={{ fontSize: 10, opacity: 0.5 }}>{isExpanded ? "▲" : "▼"}</span>}
                </button>

                {isExpanded && !collapsed && (
                  <div className="nav-children">
                    {group.items.map(item => (
                      <button
                        key={item.key}
                        className={`nav-child-item ${activePage === item.key ? "active" : ""}`}
                        onClick={() => handleNavClick(item.key, group.group)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="sidebar-footer">
            <button className="nav-item text-danger" onClick={logout}>
              <span>Log out</span>
            </button>
          </div>
        )}
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="main-content">
        {/* NAVBAR */}
        <header className="navbar" style={{ justifyContent: "space-between" }}>
          <div className="navbar-left" style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* Only show title/crumbs if sidebar active or collapsed logic */}
            {collapsed ? (
              <>
                <h1 className="page-title">
                  {navStructure.find(g => g.group === activeGroup)?.label}
                  {!navStructure.find(g => g.group === activeGroup)?.directLinkKey && (
                    <>
                      <span style={{ opacity: 0.5, margin: "0 8px" }}>/</span>
                      {navStructure.find(g => g.group === activeGroup)?.items.find(i => i.key === activePage)?.label}
                    </>
                  )}
                </h1>
                <div className="nav-hover-menu" style={{ display: "flex", gap: 16, marginLeft: 20 }}>
                  {navStructure.map(group => (
                    <div key={group.group} className="nav-dropdown-container">
                      <div
                        className="nav-link-header"
                        style={{ fontSize: 13, fontWeight: 500, cursor: "pointer", padding: "8px 0", color: activeGroup === group.group ? "var(--primary)" : "var(--text-muted)" }}
                        onClick={() => {
                          if (group.directLinkKey) {
                            setActivePage(group.directLinkKey);
                            setActiveGroup(group.group);
                          }
                        }}
                      >
                        {group.label}
                      </div>
                      {group.items.length > 0 && (
                        <div className="nav-dropdown-content">
                          {group.items.map(item => (
                            <div key={item.key} className="nav-dropdown-item" onClick={() => handleNavClick(item.key, group.group)}>
                              {item.label}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : (<div />)}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Theme Toggle (Moved Here) */}
            <button
              className="btn btn-secondary"
              onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
              style={{ width: 32, height: 32, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', lineHeight: 0 }}
              title="Toggle Theme"
            >
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
              )}
            </button>

            {/* Maintenance Portal Link (Restored) */}
            <button
              className="btn-secondary"
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '13px',
                cursor: 'pointer'
              }}
              onClick={() => window.open('/maintenance', '_blank')}
            >
              Maintenance Portal
            </button>

            {/* Right Side: User Profile with Dropdown (CSS HOVER) */}
            <div className="account-dropdown-container">
              <div className="user-profile">
                <div className="user-avatar">{user?.name?.charAt(0) || "M"}</div>
                <div className="user-info">
                  <p className="user-name">{user?.name || "Manager"}</p>
                  <p className="user-role">Manager</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>

              {/* Dropdown Menu (Controlled by CSS :hover) */}
              <div className="account-menu">
                <div className="account-menu-item" onClick={() => handleNavClick("sys_settings", "System")}>
                  <Icons.System /> Settings
                </div>
                <div className="account-menu-item danger" onClick={logout}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  Log out
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="content-scrollable">
          {renderContent()}
        </main>
      </div>

      {/* ALERTS */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-alert">
            <div className="toast-header">
              <span>New Request Alert</span>
              <button
                className="toast-close-btn"
                onClick={() => removeToast(toast.id)}
              >
                &times;
              </button>
            </div>
            <div className="toast-body">Request ID: {toast.requestId}</div>
            <div className="toast-progress-bar" />
          </div>
        ))}
      </div>

      {/* MODAL */}
      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onEscalate={handleEscalate}
        />
      )}
    </div>
  );
};
export default ManagerDashboard;
