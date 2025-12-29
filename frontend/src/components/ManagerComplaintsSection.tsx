import React, { useEffect, useState, useMemo, useRef } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

type Complaint = {
    id: number;
    issueType: string;
    otherIssueDetails?: string;
    locationBuilding: string;
    locationUnit: string;
    locationFloor: string;
    description: string;
    dateTimeOccurred: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    inProgressAt?: string;
    resolvedAt?: string;
    declinedAt?: string;
    severity: string;
    evidenceAttached: boolean;
    evidence?: { type: 'image' | 'video' | 'file'; uri: string; name?: string }[];
    frequency?: string;
    desiredOutcome?: string;
    isAnonymous?: boolean;
};

// ... (Rest of component)



const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || "http://localhost:4000";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
});

const getEvidenceUrl = (uri: string) => {
    if (uri.startsWith('http')) return uri;
    // Remove leading slash if present to avoid double slashes
    const cleanUri = uri.startsWith('/') ? uri.slice(1) : uri;
    return `${API_BASE}/${cleanUri}`;
};

export const ManagerComplaintsSection: React.FC = () => {
    const { token } = useAuth();
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [newAlert, setNewAlert] = useState<{ id: number; type: string } | null>(null);
    const [harmonyAlert, setHarmonyAlert] = useState<{ title: string; message: string; color: string } | null>(null);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [lastResetTime, setLastResetTime] = useState<string | null>(localStorage.getItem("kefiat_harmony_reset_time"));

    // Store previous count to detect new items
    const prevCountRef = useRef<number>(0);
    const prevHarmonyRef = useRef<string>("All Systems Normal");

    const fetchComplaints = async (isPolling = false) => {
        if (!token) return;
        try {
            const res = await api.get("/complaints/neighbor", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data: Complaint[] = res.data;

            // Sort by ID desc (newest first)
            data.sort((a, b) => b.id - a.id);

            setComplaints(data);
            if (!isPolling) setLoading(false);

            // Check for new complaints
            if (isPolling && data.length > prevCountRef.current) {
                // Determine the newest one
                const latest = data[0];
                if (latest) {
                    setNewAlert({ id: latest.id, type: latest.issueType });
                    // Auto-dismiss after 5s
                    setTimeout(() => setNewAlert(null), 5000);
                }
            }
            prevCountRef.current = data.length;

        } catch (err) {
            console.error("Failed to fetch complaints", err);
            if (!isPolling) {
                setError("Failed to load complaints");
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchComplaints(); // Initial load

        // Poll every 5 seconds
        const interval = setInterval(() => {
            fetchComplaints(true);
        }, 5000);

        return () => clearInterval(interval);
    }, [token]);

    const handleResetSystem = () => {
        const now = new Date().toISOString();
        setLastResetTime(now);
        localStorage.setItem("kefiat_harmony_reset_time", now);
        localStorage.removeItem("kefiat_dismissed_alert"); // Also clear dismissal so it works fresh next time
        setShowResetConfirm(false);
        setHarmonyAlert(null); // Clear any active alert
    };

    // --- DERIVED METRICS ---
    const metrics = useMemo(() => {
        if (!complaints.length) return {
            active: 0,
            resolved: 0,
            avgSeverity: "N/A",
            newToday: 0,
            hourlyRate: 0,
            harmonyStatus: { text: "All Systems Normal", color: "#22c55e", glow: "rgba(34, 197, 94, 0.5)" }
        };

        const active = complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Archived').length;
        const resolved = complaints.filter(c => c.status === 'Resolved').length;

        // Avg Severity (Active Only)
        // Minor=1, Ongoing=2, Serious=3
        const activeComplaints = complaints.filter(c => c.status === 'Active');

        const normalizeSev = (s: string) => s?.toLowerCase().trim() || "";
        const severityMap: Record<string, number> = {
            "minor": 1, "low": 1,
            "ongoing": 2, "normal": 2, "medium": 2,
            "serious": 3, "high": 3, "major": 3, "critical": 3
        };

        console.log("Severities Found:", activeComplaints.map(c => c.severity));

        const totalSev = activeComplaints.reduce((acc, c) => {
            const val = severityMap[normalizeSev(c.severity)];
            return acc + (val !== undefined ? val : 2);
        }, 0);

        let avgSeverity = "N/A";
        if (activeComplaints.length > 0) {
            const avgSevNum = totalSev / activeComplaints.length;
            // Rounding:
            // 1.0 - 1.6 = Minor
            // 1.6 - 2.4 = Ongoing
            // 2.4+      = Serious
            avgSeverity = avgSevNum < 1.6 ? "Minor" : avgSevNum < 2.4 ? "Ongoing" : "Serious";
        } else {
            avgSeverity = "None"; // or Minor?
        }

        const now = new Date();
        const newToday = complaints.filter(c => {
            const d = new Date(c.createdAt);
            return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).length;

        // Harmony Logic: Complaints per hour (Last 60 mins)
        // AND must be created AFTER the last reset time (if user reset system)
        const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
        const hourlyRate = complaints.filter(c => {
            const d = new Date(c.createdAt);
            const afterReset = lastResetTime ? d > new Date(lastResetTime) : true;
            return d >= oneHourAgo && afterReset;
        }).length;

        let harmonyStatus;
        if (hourlyRate >= 6) {
            harmonyStatus = { text: "Community Disturbance Alert", color: "#ef4444", glow: "rgba(239, 68, 68, 0.5)" }; // Red
        } else if (hourlyRate >= 3) {
            harmonyStatus = { text: "Elevated Activity Detected", color: "#eab308", glow: "rgba(234, 179, 8, 0.5)" }; // Yellow
        } else {
            harmonyStatus = { text: "All Systems Normal", color: "#22c55e", glow: "rgba(34, 197, 94, 0.5)" }; // Green
        }

        return { active, resolved, avgSeverity, newToday, hourlyRate, harmonyStatus };
    }, [complaints, lastResetTime]);

    // Watch for Harmony Status Changes
    useEffect(() => {
        const currentText = metrics.harmonyStatus.text;
        const prevText = prevHarmonyRef.current;
        const dismissedStatus = localStorage.getItem("kefiat_dismissed_alert");

        // RESET: If status returns to normal, clear the dismissal memory so future alerts trigger
        if (currentText === "All Systems Normal") {
            if (dismissedStatus) localStorage.removeItem("kefiat_dismissed_alert");
        }
        // TRIGGER: If status is NOT normal
        else {
            // Trigger if:
            // 1. It's a new status change (e.g. Normal -> Yellow, or Yellow -> Red)
            // 2. AND we haven't already dismissed THIS specific status message
            // Note: We use prevText === "All Systems Normal" to catch the initial load case 
            // where the ref defaults to Normal but the actual data says Alert.
            if ((currentText !== prevText || prevText === "All Systems Normal") && dismissedStatus !== currentText) {
                setHarmonyAlert({
                    title: currentText === "Community Disturbance Alert" ? "Critical Alert" : "Status Warning",
                    message: `Community status changed to: ${currentText}`,
                    color: metrics.harmonyStatus.color
                });
            }
        }

        prevHarmonyRef.current = currentText;
    }, [metrics.harmonyStatus]);

    // --- TABS & FILTERING ---
    const [activeTab, setActiveTab] = useState<'current' | 'progress' | 'completed' | 'declined'>('current');
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

    const filteredComplaints = useMemo(() => {
        return complaints.filter(c => {
            const status = c.status || 'Active'; // Default to Active
            switch (activeTab) {
                case 'current': return status === 'Active' || status === 'Pending';
                case 'progress': return status === 'In Progress';
                // 'Completed' maps to 'Resolved' in backend/schema usually
                case 'completed': return status === 'Resolved' || status === 'Completed';
                case 'declined': return status === 'Declined';
                default: return true;
            }
        });
    }, [complaints, activeTab]);

    const handleStatusChange = async (id: number, newStatus: string) => {
        setUpdatingId(id);

        const now = new Date().toISOString();
        const updates: Partial<Complaint> = { status: newStatus, updatedAt: now };

        // Optimistic Timestamps
        if (newStatus === 'In Progress') updates.inProgressAt = now;

        if (newStatus === 'Resolved' || newStatus === 'Completed') {
            updates.resolvedAt = now;
            // Ensure "In Progress" is filled if jumping straight to Resolved?
            // User didn't explicitly ask for this for Resolved, but it's good UX.
            // For now, adhering strictly to "Declined" request, but maybe good to do for both.
            // Let's stick to user request: "automatically put the in review as the same time as the Declined"
        }

        if (newStatus === 'Declined') {
            updates.declinedAt = now;
            // "automatically put the in review as the same time as the Declined"
            updates.inProgressAt = now;
        }

        // Optimistic Update
        const oldComplaints = [...complaints];
        setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));

        if (selectedComplaint && selectedComplaint.id === id) {
            setSelectedComplaint(prev => prev ? { ...prev, ...updates } : null);
        }

        try {
            // Ideally we call API here
            await api.patch(`/complaints/${id}/status`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (err) {
            console.error("Failed to update status", err);
            // Revert
            setComplaints(oldComplaints);
            if (selectedComplaint && selectedComplaint.id === id) {
                // Revert selected complaint too if needed
            }
        } finally {
            setUpdatingId(null);
        }
    };

    // ... (Charts logic)

    // ...


    // --- CHARTS DATA ---
    const issuesByType = useMemo(() => {
        const counts: Record<string, number> = {};
        complaints.forEach(c => {
            const type = c.issueType === 'Other' ? 'Misc' : c.issueType;
            counts[type] = (counts[type] || 0) + 1;
        });
        const total = complaints.length;
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1]) // Sort desc
            .map(([label, value]) => ({
                label,
                value,
                pct: total ? Math.round((value / total) * 100) : 0
            }));
    }, [complaints]);

    const volumeByDay = useMemo(() => {
        // Last 7 days
        const days = [];
        const now = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(now.getDate() - i);
            const key = d.toISOString().split('T')[0];

            const count = complaints.filter(c => c.createdAt.startsWith(key)).length; // Simple prefix match for ISO
            days.push({ day: d.toLocaleDateString('en-US', { weekday: 'short' }), value: count });
        }
        return days;
    }, [complaints]);

    const maxVolume = Math.max(...volumeByDay.map(d => d.value), 1); // Avoid div by 0

    if (loading) return <div style={{ padding: 20, color: '#fff' }}>Loading dashboard...</div>;
    if (error) return <div style={{ padding: 20, color: '#f87171' }}>{error}</div>;

    return (
        <div className="analytics-section fade-in">
            {/* Header */}
            <header className="analytics-header">
                <div>
                    <h2 className="analytics-title">Community Harmony</h2>
                    <p className="analytics-subtitle">Overview of neighbor complaints and resolution status.</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {/* Reset System Button */}
                    {metrics.harmonyStatus.text !== "All Systems Normal" && (
                        <button
                            onClick={() => setShowResetConfirm(true)}
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
                        >
                            <span>↺</span> Reset System
                        </button>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <div className="analytics-header-pill">
                            <span className="analytics-header-dot" style={{ background: metrics.harmonyStatus.color, boxShadow: `0 0 12px ${metrics.harmonyStatus.glow}` }} />
                            <span className="analytics-header-text" style={{ color: metrics.harmonyStatus.color === "#ef4444" ? "var(--danger)" : metrics.harmonyStatus.color === "#eab308" ? "#eab308" : "var(--success)" }}>
                                {metrics.harmonyStatus.text} ({metrics.hourlyRate}/hr)
                            </span>
                        </div>
                        {lastResetTime && (
                            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginRight: 4 }}>
                                Last reset: {new Date(lastResetTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        )}
                    </div>
                </div>
            </header>

            {/* Metrics Grid */}
            <section className="analytics-grid analytics-grid-metrics">
                <div className="analytics-metric-card">
                    <div className="analytics-metric-inner">
                        <p className="analytics-metric-label">Active Cases</p>
                        <p className="analytics-metric-value">{metrics.active}</p>
                        <p className="analytics-metric-meta">Open complaints</p>
                    </div>
                </div>
                <div className="analytics-metric-card">
                    <div className="analytics-metric-inner">
                        <p className="analytics-metric-label">New Today</p>
                        <p className="analytics-metric-value">{metrics.newToday}</p>
                        <p className="analytics-metric-meta">Requires triage</p>
                    </div>
                </div>
                <div className="analytics-metric-card">
                    <div className="analytics-metric-inner">
                        <p className="analytics-metric-label">Avg. Severity</p>
                        <p className="analytics-metric-value" style={{ fontSize: 24 }}>{metrics.avgSeverity}</p>
                        <p className="analytics-metric-meta">Based on user reports</p>
                    </div>
                </div>
                <div className="analytics-metric-card">
                    <div className="analytics-metric-inner">
                        <p className="analytics-metric-label">Total Resolved</p>
                        <p className="analytics-metric-value">{metrics.resolved}</p>
                        <p className="analytics-metric-meta">This month</p>
                    </div>
                </div>
            </section>

            {/* Charts Grid */}
            <section className="analytics-grid analytics-grid-main">
                {/* Left: Issues by Type */}
                <div className="analytics-card analytics-card-tall">
                    <div className="analytics-card-inner">
                        <div className="analytics-card-header">
                            <h3 className="analytics-card-title">Issues by Type</h3>
                            <span className="analytics-pill analytics-pill-soft">Top Causes</span>
                        </div>
                        <ul className="analytics-status-list" style={{ marginTop: 10 }}>
                            {issuesByType.map((item, idx) => (
                                <li key={item.label} className="analytics-status-item">
                                    <div className="analytics-status-label-row">
                                        <span className="analytics-status-label">{item.label}</span>
                                        <span className="analytics-status-value">{item.value} ({item.pct}%)</span>
                                    </div>
                                    <div className="analytics-status-bar-outer">
                                        <div
                                            className="analytics-status-bar-inner"
                                            style={{
                                                width: `${item.pct}%`,
                                                background: idx === 0 ? 'linear-gradient(90deg, #f97316, #fb923c)' :
                                                    idx === 1 ? 'linear-gradient(90deg, #eab308, #facc15)' :
                                                        'linear-gradient(90deg, #3b82f6, #60a5fa)'
                                            }}
                                        />
                                    </div>
                                </li>
                            ))}
                            {issuesByType.length === 0 && <div style={{ color: '#64748b', fontSize: 13, textAlign: 'center' }}>No data available</div>}
                        </ul>
                    </div>
                </div>

                {/* Right: Activity Volume */}
                <div className="analytics-card analytics-card-tall">
                    <div className="analytics-card-inner">
                        <div className="analytics-card-header">
                            <h3 className="analytics-card-title">Activity (7 Days)</h3>
                            <span className="analytics-pill analytics-pill-outline">Volume</span>
                        </div>
                        <div className="analytics-volume-chart" style={{ marginTop: 'auto' }}>
                            {volumeByDay.map((d) => {
                                const heightPercent = Math.round((d.value / maxVolume) * 100);
                                return (
                                    <div key={d.day} className="analytics-volume-column">
                                        <div className="analytics-volume-bar-wrapper">
                                            <div
                                                className="analytics-volume-bar"
                                                style={{ height: `${heightPercent}%`, minHeight: '4px' }}
                                            />
                                        </div>
                                        <span className="analytics-volume-label">{d.day}</span>
                                    </div>
                                );
                            })}
                        </div>
                        <p className="analytics-volume-meta" style={{ textAlign: 'center' }}>
                            Latest activity trends from tenants.
                        </p>
                    </div>
                </div>
            </section>

            {/* Recent Table */}
            <div className="analytics-card" style={{ overflow: 'hidden' }}>
                <div className="analytics-card-inner">
                    <div className="analytics-card-header">
                        <h3 className="analytics-card-title">Complaint Feed</h3>

                        {/* TABS */}
                        <div className="analytics-tab-container">
                            {(['current', 'progress', 'completed', 'declined'] as const).map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`analytics-tab ${activeTab === tab ? 'analytics-tab-active' : ''}`}
                                >
                                    {tab === 'current' ? 'Current Feed' : tab === 'progress' ? 'In Progress' : tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="table-responsive" style={{ margin: '0 -16px', width: 'calc(100% + 32px)' }}>
                        <table className="table" style={{ margin: 0 }}>
                            <thead className="analytics-table-header">
                                <tr>
                                    <th style={{ paddingLeft: 24 }}>Type</th>
                                    <th>Location (Floor • Unit)</th>
                                    <th>Time</th>
                                    <th>Description</th>
                                    <th>Severity</th>
                                    <th style={{ width: 80, textAlign: 'center' }}>Evidence</th>
                                    <th style={{ width: 140 }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredComplaints.slice(0, 15).map((c) => (
                                    <tr key={c.id} className="analytics-table-row" style={{ cursor: 'pointer' }} onClick={() => {
                                        if (c.status === 'Active' || c.status === 'Pending') {
                                            const now = new Date().toISOString();
                                            const optimisticUpdate = {
                                                ...c,
                                                status: 'In Progress',
                                                updatedAt: now,
                                                inProgressAt: now
                                            };
                                            setSelectedComplaint(optimisticUpdate);
                                            handleStatusChange(c.id, 'In Progress');
                                        } else {
                                            setSelectedComplaint(c);
                                        }
                                    }}>
                                        <td className="analytics-table-cell" style={{ paddingLeft: 24 }}>
                                            <span style={{ fontWeight: 600 }}>{c.issueType}</span>
                                        </td>
                                        <td className="analytics-table-cell analytics-table-cell-sub">{c.locationFloor} • {c.locationUnit}</td>
                                        <td className="analytics-table-cell analytics-table-cell-sub">
                                            {new Date(c.dateTimeOccurred).toLocaleDateString()}
                                            <br />
                                            {new Date(c.dateTimeOccurred).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="analytics-table-cell" style={{ maxWidth: 260 }}>
                                            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-muted)' }}>
                                                {c.description}
                                            </div>
                                        </td>
                                        <td className="analytics-table-cell">
                                            <span className={`maintenance-list-tag ${['serious', 'major', 'critical', 'emergency'].includes(c.severity.toLowerCase()) ? 'maintenance-list-tag-red' :
                                                ['ongoing', 'high', 'medium'].includes(c.severity.toLowerCase()) ? 'maintenance-list-tag-amber' :
                                                    'maintenance-list-tag-blue'
                                                }`} style={{
                                                    background: ['serious', 'major', 'critical', 'emergency'].includes(c.severity.toLowerCase()) ? 'rgba(239, 68, 68, 0.2)' : undefined,
                                                    color: ['serious', 'major', 'critical', 'emergency'].includes(c.severity.toLowerCase()) ? '#fca5a5' : undefined
                                                }}>
                                                {c.severity}
                                            </span>
                                        </td>

                                        {/* Evidence Column */}
                                        <td className="analytics-table-cell" style={{ textAlign: 'center' }}>
                                            {c.evidenceAttached || (c.evidence && c.evidence.length > 0) ? (
                                                <span title="Evidence Attached" style={{ color: 'var(--success)', fontSize: 18, fontWeight: 'bold' }}>✓</span>
                                            ) : (
                                                <span style={{ opacity: 0.1, fontSize: 16 }}>—</span>
                                            )}
                                        </td>

                                        {/* Status Dropdown */}
                                        <td className="analytics-table-cell" onClick={(e) => e.stopPropagation()}>
                                            <div style={{ position: 'relative' }}>
                                                <select
                                                    className="analytics-select"
                                                    value={c.status || 'Active'}
                                                    onChange={(e) => handleStatusChange(c.id, e.target.value)}
                                                    disabled={updatingId === c.id}
                                                    style={{
                                                        color: c.status === 'Resolved' || c.status === 'Completed' ? 'var(--success)' :
                                                            c.status === 'Declined' ? 'var(--danger)' :
                                                                c.status === 'In Progress' ? '#eab308' : 'var(--text-main)',
                                                        borderColor: 'var(--border-subtle)'
                                                    }}
                                                >
                                                    <option value="Active">Active</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Resolved">Completed</option>
                                                    <option value="Declined">Declined</option>
                                                </select>
                                                {updatingId === c.id && <span style={{ position: 'absolute', right: -16, top: 6, fontSize: 10 }}>⏳</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredComplaints.length === 0 && (
                                    <tr>
                                        <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                                            No {activeTab} complaints found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* RESET CONFIRMATION MODAL */}
            {/* RESET CONFIRMATION MODAL */}
            {showResetConfirm && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 10000,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="analytics-modal-content" style={{
                        padding: 24, width: 400, maxWidth: '90%', borderRadius: 16
                    }}>
                        <h3 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-main)', marginBottom: 12 }}>Reset Harmony Status?</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
                            This will forcefully reset the Community Harmony status to
                            <span style={{ color: 'var(--success)', fontWeight: 500 }}> All Systems Normal</span>.
                            Active complaints will remain in the database, but they will trigger new <i>Community Harmony</i> alerts only if reported <i>after</i> this reset.
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            <button
                                onClick={() => setShowResetConfirm(false)}
                                className="btn btn-outline-secondary"
                                style={{ padding: '8px 16px', borderRadius: 8, fontWeight: 500 }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleResetSystem}
                                className="btn btn-success"
                                style={{ padding: '8px 16px', borderRadius: 8, fontWeight: 500 }}
                            >
                                Confirm Reset
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* COMPLAINT DETAIL MODAL */}
            {selectedComplaint && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 99999,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                    paddingTop: 80,
                    paddingBottom: 40
                }} onClick={() => setSelectedComplaint(null)}>
                    <div
                        className="analytics-modal-content"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: 900, maxWidth: '95%', maxHeight: '85vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', borderRadius: 16
                        }}
                    >
                        {/* Modal Header */}
                        <div style={{ padding: 24, borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                                    <h3 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-main)', margin: 0 }}>{selectedComplaint.issueType}</h3>
                                    <span style={{
                                        padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600, textTransform: 'uppercase',
                                        background: ['serious', 'major', 'critical'].includes(selectedComplaint.severity.toLowerCase()) ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                                        color: ['serious', 'major', 'critical'].includes(selectedComplaint.severity.toLowerCase()) ? '#fca5a5' : '#93c5fd',
                                        border: ['serious', 'major', 'critical'].includes(selectedComplaint.severity.toLowerCase()) ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(59,130,246,0.3)'
                                    }}>
                                        {selectedComplaint.severity}
                                    </span>
                                </div>
                                <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>
                                    Reported in Floor {selectedComplaint.locationFloor}, Unit {selectedComplaint.locationUnit}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedComplaint(null)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 24, lineHeight: 1 }}
                            >
                                &times;
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div style={{ padding: 24, flex: 1 }}>

                            {/* HORIZONTAL TIMELINE SECTION */}
                            <div style={{ marginBottom: 32 }}>
                                <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status History</h4>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
                                    {/* Line Background */}
                                    <div style={{ position: 'absolute', top: 14, left: 20, right: 20, height: 2, background: 'var(--border-subtle)', zIndex: 0 }} />

                                    {/* STEP 1: FILED */}
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: 8 }}>
                                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#3b82f6', border: '4px solid var(--modal-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span style={{ fontSize: 12 }}>📝</span>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <span style={{ display: 'block', color: 'var(--text-main)', fontSize: 13, fontWeight: 600 }}>Filed</span>
                                            <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>{new Date(selectedComplaint.createdAt).toLocaleDateString()}</span>
                                            <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>{new Date(selectedComplaint.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>

                                    {/* STEP 2: IN PROGRESS */}
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: 8 }}>
                                        <div style={{
                                            width: 30, height: 30, borderRadius: '50%',
                                            background: selectedComplaint.inProgressAt ? '#facc15' : 'var(--bg-elevated)',
                                            border: `4px solid ${selectedComplaint.inProgressAt ? 'var(--modal-bg)' : 'var(--border-subtle)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            {selectedComplaint.inProgressAt && <span style={{ fontSize: 12 }}>⚙️</span>}
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <span style={{ display: 'block', color: selectedComplaint.inProgressAt ? 'var(--text-main)' : 'var(--text-muted)', fontSize: 13, fontWeight: 600 }}>In Review</span>
                                            {selectedComplaint.inProgressAt ? (
                                                <>
                                                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>{new Date(selectedComplaint.inProgressAt).toLocaleDateString()}</span>
                                                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>{new Date(selectedComplaint.inProgressAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </>
                                            ) : <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>Pending</span>}
                                        </div>
                                    </div>

                                    {/* STEP 3: RESULT (Resolved or Declined) */}
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, gap: 8 }}>
                                        <div style={{
                                            width: 30, height: 30, borderRadius: '50%',
                                            background: selectedComplaint.resolvedAt ? '#22c55e' : selectedComplaint.declinedAt ? '#ef4444' : 'var(--bg-elevated)',
                                            border: `4px solid ${selectedComplaint.resolvedAt || selectedComplaint.declinedAt ? 'var(--modal-bg)' : 'var(--border-subtle)'}`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            {selectedComplaint.resolvedAt ? <span style={{ fontSize: 12 }}>✅</span> : selectedComplaint.declinedAt ? <span style={{ fontSize: 12 }}>❌</span> : null}
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <span style={{
                                                display: 'block',
                                                color: selectedComplaint.resolvedAt ? '#22c55e' : selectedComplaint.declinedAt ? '#ef4444' : 'var(--text-muted)',
                                                fontSize: 13, fontWeight: 600
                                            }}>
                                                {selectedComplaint.declinedAt ? 'Declined' : 'Result'}
                                            </span>
                                            {(selectedComplaint.resolvedAt || selectedComplaint.declinedAt) ? (
                                                <>
                                                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>
                                                        {new Date(selectedComplaint.resolvedAt || selectedComplaint.declinedAt!).toLocaleDateString()}
                                                    </span>
                                                    <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>
                                                        {new Date(selectedComplaint.resolvedAt || selectedComplaint.declinedAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </>
                                            ) : <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: 11 }}>Pending</span>}
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <hr style={{ borderColor: 'var(--border-subtle)', opacity: 0.5, margin: '0 0 24px 0' }} />

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                                    <span style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>Time Occurred</span>
                                    <span style={{ color: 'var(--text-main)' }}>{new Date(selectedComplaint.dateTimeOccurred).toLocaleString()}</span>
                                </div>
                                <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                                    <span style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>Frequency</span>
                                    <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{selectedComplaint.frequency || 'Not specified'}</span>
                                </div>
                            </div>

                            <div style={{ marginBottom: 24 }}>
                                <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</h4>
                                <div style={{ background: 'var(--card-bg-soft)', padding: 16, borderRadius: 8, color: 'var(--text-main)', lineHeight: 1.6, border: '1px solid var(--border-subtle)' }}>
                                    {selectedComplaint.description}
                                </div>
                            </div>

                            {selectedComplaint.desiredOutcome && (
                                <div style={{ marginBottom: 24 }}>
                                    <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Desired Outcome</h4>
                                    <div style={{ background: 'var(--card-bg-soft)', padding: 16, borderRadius: 8, color: 'var(--text-main)', fontStyle: 'italic', border: '1px solid var(--border-subtle)' }}>
                                        "{selectedComplaint.desiredOutcome}"
                                    </div>
                                </div>
                            )}

                            <div>
                                <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Evidence</h4>
                                {selectedComplaint.evidence && selectedComplaint.evidence.length > 0 ? (
                                    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
                                        {selectedComplaint.evidence.map((item, idx) => (
                                            <div key={idx} style={{ position: 'relative', flexShrink: 0 }}>
                                                {item.type === 'image' ? (
                                                    <img
                                                        src={getEvidenceUrl(item.uri)}
                                                        alt="Evidence"
                                                        style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
                                                        onClick={() => window.open(getEvidenceUrl(item.uri), '_blank')}
                                                    />
                                                ) : item.type === 'video' ? (
                                                    <div
                                                        style={{ width: 100, height: 100, background: '#000', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                                        onClick={() => window.open(getEvidenceUrl(item.uri), '_blank')}
                                                    >
                                                        <span style={{ color: '#fff', fontSize: 24 }}>▶️</span>
                                                    </div>
                                                ) : (
                                                    <div
                                                        style={{ width: 100, height: 100, background: 'var(--bg-elevated)', borderRadius: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
                                                        onClick={() => window.open(getEvidenceUrl(item.uri), '_blank')}
                                                    >
                                                        <span style={{ fontSize: 24 }}>📄</span>
                                                        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, maxWidth: 80, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                                                            {item.name || 'File'}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : selectedComplaint.evidenceAttached ? (
                                    <div style={{
                                        aspectRatio: '16/9', background: 'var(--bg-elevated)', borderRadius: 8, border: '2px dashed var(--border-subtle)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: 'var(--text-muted)'
                                    }}>
                                        <span style={{ fontSize: 32 }}>📎</span>
                                        <span>Evidence file attached (Legacy/External)</span>
                                    </div>
                                ) : (
                                    <div style={{ padding: 16, border: '1px solid var(--border-subtle)', borderRadius: 8, color: 'var(--text-muted)', fontStyle: 'italic', background: 'var(--card-bg-soft)' }}>
                                        No evidence attached to this report.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div style={{ padding: 16, borderTop: '1px solid var(--border-subtle)', background: 'var(--card-bg-soft)', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            <button
                                onClick={() => handleStatusChange(selectedComplaint.id, "Declined")}
                                style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #ef4444', color: '#ef4444', background: 'transparent', cursor: 'pointer', fontWeight: 500 }}
                            >
                                Decline
                            </button>
                            <button
                                onClick={() => handleStatusChange(selectedComplaint.id, "In Progress")}
                                style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #eab308', color: '#eab308', background: 'transparent', cursor: 'pointer', fontWeight: 500 }}
                            >
                                Mark In Progress
                            </button>
                            <button
                                onClick={() => handleStatusChange(selectedComplaint.id, "Resolved")}
                                style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: '#22c55e', color: '#fff', cursor: 'pointer', fontWeight: 500, boxShadow: '0 4px 6px -1px rgba(34, 197, 94, 0.4)' }}
                            >
                                Mark Completed
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* HARMONY STATUS ALERT (Persistent) */}
            {harmonyAlert && (
                <div className="toast-alert" style={{
                    position: 'fixed',
                    bottom: newAlert ? 120 : 24,
                    right: 24,
                    zIndex: 9999,
                    background: 'var(--card-bg)', // Adapted
                    border: `1px solid ${harmonyAlert.color}`,
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                    borderRadius: 12,
                    padding: 16,
                    minWidth: 320,
                    animation: 'slideInRight 0.3s ease-out',
                    color: 'var(--text-main)'
                }}>
                    <div className="toast-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 18 }}>⚠️</span>
                            <span style={{ fontWeight: 600, color: harmonyAlert.color }}>{harmonyAlert.title}</span>
                        </div>
                        <button onClick={() => {
                            setHarmonyAlert(null);
                            localStorage.setItem("kefiat_dismissed_alert", metrics.harmonyStatus.text);
                        }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }}>&times;</button>
                    </div>
                    <div className="toast-body" style={{ color: 'var(--text-main)', fontSize: 14, lineHeight: 1.4 }}>
                        {harmonyAlert.message}
                        <br />
                        <span style={{ fontSize: 12, opacity: 0.7, color: 'var(--text-muted)' }}>Requires manual dismissal.</span>
                    </div>
                </div>
            )}

            {/* NEW COMPLAINT POPUP (Auto-Close) */}
            {newAlert && (
                <div className="toast-alert" style={{
                    position: 'fixed',
                    bottom: 24,
                    right: 24,
                    zIndex: 9999,
                    background: 'var(--card-bg)', // Adapted
                    border: '1px solid var(--primary)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                    borderRadius: 12,
                    padding: 16,
                    minWidth: 300,
                    animation: 'slideInRight 0.3s ease-out'
                }}>
                    <div className="toast-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontWeight: 600, color: 'var(--primary)' }}>New Complaint Alert</span>
                        <button onClick={() => setNewAlert(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 18 }}>&times;</button>
                    </div>
                    <div className="toast-body" style={{ color: 'var(--text-main)', fontSize: 14 }}>
                        New <b>{newAlert.type}</b> complaint reported just now.
                    </div>
                    <div className="toast-progress-bar" style={{ height: 3, width: '100%', background: 'var(--bg-elevated)', marginTop: 12, borderRadius: 2 }}>
                        <div style={{ height: '100%', width: '100%', background: 'var(--primary)', animation: 'progress 5s linear forwards' }} />
                    </div>
                </div>
            )}
            <style>{`
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes progress {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </div>
    );
};

export default ManagerComplaintsSection;
