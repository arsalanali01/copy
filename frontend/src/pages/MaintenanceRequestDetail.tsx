// frontend/src/pages/MaintenanceRequestDetail.tsx

import React from "react";
import { useParams } from "react-router-dom";

/**
 * Escalation detail view for a single maintenance request.
 * Uses the same collapsed sidebar style as the ManagerDashboard.
 */

const MaintenanceRequestDetail: React.FC = () => {
  const { requestId } = useParams<{ requestId: string }>();

  const idLabel = requestId ?? "—";

  // 🔧 Send user back to the Manager Dashboard in THIS window
  const goToDashboard = () => {
    // If your manager dashboard path is different, e.g. "/app/manager",
    // just change this string.
    window.location.href = "/manager";
  };

  return (
    <div className="page-shell page-shell--sidebar">
      {/* Collapsed emoji sidebar – same visual language as ManagerDashboard */}
      <aside className="side-nav">
        <button type="button" className="side-nav-item" onClick={goToDashboard}>
          <span className="side-nav-icon">📋</span>
          <span className="side-nav-label">Requests</span>
        </button>

        <button type="button" className="side-nav-item" onClick={goToDashboard}>
          <span className="side-nav-icon">📅</span>
          <span className="side-nav-label">Calendar</span>
        </button>

        <button type="button" className="side-nav-item" onClick={goToDashboard}>
          <span className="side-nav-icon">👥</span>
          <span className="side-nav-label">Contacts</span>
        </button>

        <button type="button" className="side-nav-item" onClick={goToDashboard}>
          <span className="side-nav-icon">📊</span>
          <span className="side-nav-label">Analytics</span>
        </button>

        <button type="button" className="side-nav-item" onClick={goToDashboard}>
          <span className="side-nav-icon">🛠</span>
          <span className="side-nav-label">Maintenance</span>
        </button>

        <button type="button" className="side-nav-item" onClick={goToDashboard}>
          <span className="side-nav-icon">⚙️</span>
          <span className="side-nav-label">Settings</span>
        </button>
      </aside>

      {/* Main escalation page content */}
      <div className="page">
        <header className="page-header">
          <div className="page-header-main">
            <div>
              <h1 className="page-title">Escalate Maintenance Request</h1>
              <p className="page-subtitle">
                Dedicated workspace for Request #{idLabel}. Escalation actions
                and workflow controls will live here.
              </p>
            </div>
          </div>
        </header>

        <main className="page-content">
          <div className="card">
            <h2 style={{ marginBottom: 8 }}>Request #{idLabel}</h2>
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
              This is the escalation view for this maintenance request. We’ll
              later plug in:
            </p>
            <ul
              style={{
                marginTop: 8,
                marginBottom: 16,
                paddingLeft: 20,
                fontSize: 13,
              }}
            >
              <li>
                Full request details (unit, tenant, description, priority)
              </li>
              <li>Escalation actions (reassign tech, bump priority, notify)</li>
              <li>Internal notes and SLA timers</li>
              <li>Links to related work orders or bug reports</li>
            </ul>

            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                marginTop: 12,
              }}
            >
              <button
                type="button"
                className="btn btn-primary"
                disabled
                style={{ opacity: 0.75, cursor: "default" }}
              >
                Escalation actions coming soon
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={goToDashboard}
              >
                ⬅ Back to Manager Dashboard
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MaintenanceRequestDetail;
