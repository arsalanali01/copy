import React from "react";

const ManagerMaintenanceSection: React.FC = () => {
  return (
    <div className="maintenance-section">
      {/* Header */}
      <header className="maintenance-header">
        <div>
          <h2 className="maintenance-title">Maintenance</h2>
          <p className="maintenance-subtitle">
            Live snapshot of maintenance workload, schedules, and upcoming
            tasks.
          </p>
        </div>

        <div className="maintenance-header-right">
          <div className="maintenance-header-badge">
            <span className="maintenance-header-dot" />
            <span className="maintenance-header-text">All systems normal</span>
          </div>
        </div>
      </header>

      {/* Quick Stats */}
      <section className="maintenance-grid maintenance-grid-stats">
        <div className="maintenance-card">
          <div className="maintenance-card-inner">
            <p className="maintenance-card-label">Active Requests</p>
            <p className="maintenance-card-value">12</p>
            <p className="maintenance-card-meta">4 new in the last 24 hours</p>
          </div>
        </div>

        <div className="maintenance-card">
          <div className="maintenance-card-inner">
            <p className="maintenance-card-label">High Priority</p>
            <p className="maintenance-card-value">3</p>
            <p className="maintenance-card-meta">1 marked as emergency</p>
          </div>
        </div>

        <div className="maintenance-card">
          <div className="maintenance-card-inner">
            <p className="maintenance-card-label">In Progress</p>
            <p className="maintenance-card-value">5</p>
            <p className="maintenance-card-meta">Avg. handle time: 1.8 days</p>
          </div>
        </div>

        <div className="maintenance-card">
          <div className="maintenance-card-inner">
            <p className="maintenance-card-label">Completed (This Week)</p>
            <p className="maintenance-card-value">18</p>
            <p className="maintenance-card-meta">92% on-time completion</p>
          </div>
        </div>
      </section>

      {/* Lower layout: Upcoming Visits + Alerts + Preventive Maintenance */}
      <section className="maintenance-grid maintenance-grid-main">
        {/* Upcoming Visits */}
        <div className="maintenance-card maintenance-card-tall">
          <div className="maintenance-card-inner">
            <div className="maintenance-card-header">
              <h3 className="maintenance-card-title">Upcoming Visits</h3>
              <span className="maintenance-pill">Today &amp; Tomorrow</span>
            </div>

            <ul className="maintenance-list">
              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Today, 2:00 PM — Unit 204
                  </p>
                  <p className="maintenance-list-secondary">
                    AC not cooling &bull; Priority: High
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-blue">
                  Assigned
                </span>
              </li>

              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Today, 4:30 PM — Unit 118
                  </p>
                  <p className="maintenance-list-secondary">
                    Leak under kitchen sink &bull; Priority: Normal
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-amber">
                  Follow-up
                </span>
              </li>

              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Tomorrow, 10:00 AM — Unit 307
                  </p>
                  <p className="maintenance-list-secondary">
                    Outlet not working &bull; Priority: Normal
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-blue">
                  Scheduled
                </span>
              </li>

              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Tomorrow, 1:30 PM — Unit 512
                  </p>
                  <p className="maintenance-list-secondary">
                    Dryer making loud noise &bull; Priority: High
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-blue">
                  Scheduled
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Alerts & SLA */}
        <div className="maintenance-card maintenance-card-tall">
          <div className="maintenance-card-inner">
            <div className="maintenance-card-header">
              <h3 className="maintenance-card-title">Alerts &amp; SLA Watch</h3>
              <span className="maintenance-pill">3 at risk</span>
            </div>

            <div className="maintenance-alerts">
              <div className="maintenance-alert-item">
                <span className="maintenance-alert-icon">!</span>
                <div className="maintenance-alert-text">
                  <p>
                    2 emergency requests have been open for more than 1 hour.
                  </p>
                  <p className="maintenance-alert-meta">
                    Recommend escalating technician schedule.
                  </p>
                </div>
              </div>

              <div className="maintenance-alert-item">
                <span className="maintenance-alert-icon">!</span>
                <div className="maintenance-alert-text">
                  <p>1 high-priority request is close to breaching SLA.</p>
                  <p className="maintenance-alert-meta">
                    Consider reassigning to available technician.
                  </p>
                </div>
              </div>

              <div className="maintenance-alert-item">
                <span className="maintenance-alert-icon">!</span>
                <div className="maintenance-alert-text">
                  <p>3 requests have missing preferred time windows.</p>
                  <p className="maintenance-alert-meta">
                    Ask tenants to confirm access windows before dispatch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preventive Maintenance */}
        <div className="maintenance-card maintenance-card-tall">
          <div className="maintenance-card-inner">
            <div className="maintenance-card-header">
              <h3 className="maintenance-card-title">Preventive Maintenance</h3>
              <span className="maintenance-pill">This Week</span>
            </div>

            <ul className="maintenance-list maintenance-list-compact">
              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    HVAC Filter Replacement — Building A
                  </p>
                  <p className="maintenance-list-secondary">
                    Due: Friday &bull; 4 hours &bull; 2 techs
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-green">
                  Planned
                </span>
              </li>

              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Fire Extinguisher Inspection — All Floors
                  </p>
                  <p className="maintenance-list-secondary">
                    Due: Thursday &bull; Vendor: SafeGuard Fire Services
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-purple">
                  Vendor
                </span>
              </li>

              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Roof Drain Cleaning — Building B
                  </p>
                  <p className="maintenance-list-secondary">
                    Due: Next Monday &bull; Before forecasted rainfall
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-amber">
                  Weather sensitive
                </span>
              </li>

              <li className="maintenance-list-item">
                <div>
                  <p className="maintenance-list-primary">
                    Gym Equipment Lubrication &amp; Inspection
                  </p>
                  <p className="maintenance-list-secondary">
                    Due: Wednesday &bull; After 9 PM &bull; 2 hours
                  </p>
                </div>
                <span className="maintenance-list-tag maintenance-list-tag-blue">
                  Scheduled
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ManagerMaintenanceSection;
