import React from "react";

const ManagerAnalyticsSection: React.FC = () => {
  // Static/filler data for now – later we can hook real API data
  const last7Days = [
    { day: "Mon", value: 8 },
    { day: "Tue", value: 12 },
    { day: "Wed", value: 6 },
    { day: "Thu", value: 10 },
    { day: "Fri", value: 14 },
    { day: "Sat", value: 4 },
    { day: "Sun", value: 7 },
  ];

  const maxVal = Math.max(...last7Days.map((d) => d.value));

  const statusBreakdown = [
    { label: "In Queue", value: 18, className: "analytics-status-inqueue" },
    { label: "Viewed", value: 22, className: "analytics-status-viewed" },
    {
      label: "Maintenance Requested",
      value: 15,
      className: "analytics-status-maintreq",
    },
    {
      label: "Implementing Actions",
      value: 9,
      className: "analytics-status-implementing",
    },
    { label: "Completed", value: 36, className: "analytics-status-completed" },
  ];

  const totalStatus = statusBreakdown.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className="analytics-section">
      {/* Header */}
      <header className="analytics-header">
        <div>
          <h2 className="analytics-title">Analytics</h2>
          <p className="analytics-subtitle">
            Snapshot of how your maintenance team is performing this week.
          </p>
        </div>

        <div className="analytics-header-pill">
          <span className="analytics-header-dot" />
          <span className="analytics-header-text">
            Performance trending stable
          </span>
        </div>
      </header>

      {/* Top metrics row */}
      <section className="analytics-grid analytics-grid-metrics">
        <div className="analytics-metric-card">
          <div className="analytics-metric-inner">
            <p className="analytics-metric-label">Avg. First Response Time</p>
            <p className="analytics-metric-value">1.4 hrs</p>
            <p className="analytics-metric-meta">↓ 18% vs. last week</p>
          </div>
        </div>

        <div className="analytics-metric-card">
          <div className="analytics-metric-inner">
            <p className="analytics-metric-label">Avg. Completion Time</p>
            <p className="analytics-metric-value">1.9 days</p>
            <p className="analytics-metric-meta">Most delays: plumbing</p>
          </div>
        </div>

        <div className="analytics-metric-card">
          <div className="analytics-metric-inner">
            <p className="analytics-metric-label">On-Time SLA</p>
            <p className="analytics-metric-value">92%</p>
            <p className="analytics-metric-meta">Goal: 95%</p>
          </div>
        </div>

        <div className="analytics-metric-card">
          <div className="analytics-metric-inner">
            <p className="analytics-metric-label">Tenant Satisfaction</p>
            <p className="analytics-metric-value">4.6 / 5</p>
            <p className="analytics-metric-meta">Based on recent feedback</p>
          </div>
        </div>
      </section>

      {/* Middle charts row */}
      <section className="analytics-grid analytics-grid-main">
        {/* Left: Request Volume */}
        <div className="analytics-card analytics-card-tall">
          <div className="analytics-card-inner">
            <div className="analytics-card-header">
              <h3 className="analytics-card-title">
                Request Volume (Last 7 Days)
              </h3>
              <span className="analytics-pill">Filler data</span>
            </div>

            <div className="analytics-volume-chart">
              {last7Days.map((d) => {
                const heightPercent =
                  maxVal === 0 ? 0 : Math.round((d.value / maxVal) * 100);

                return (
                  <div key={d.day} className="analytics-volume-column">
                    <div className="analytics-volume-bar-wrapper">
                      <div
                        className="analytics-volume-bar"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="analytics-volume-label">{d.day}</span>
                  </div>
                );
              })}
            </div>

            <p className="analytics-volume-meta">
              Peak activity on <strong>Friday</strong>. Consider more coverage
              for late-week requests.
            </p>
          </div>
        </div>

        {/* Right: Status Breakdown */}
        <div className="analytics-card analytics-card-tall">
          <div className="analytics-card-inner">
            <div className="analytics-card-header">
              <h3 className="analytics-card-title">Status Breakdown</h3>
              <span className="analytics-pill analytics-pill-soft">
                Pipeline load
              </span>
            </div>

            <ul className="analytics-status-list">
              {statusBreakdown.map((s) => {
                const pct =
                  totalStatus === 0
                    ? 0
                    : Math.round((s.value / totalStatus) * 100);
                return (
                  <li key={s.label} className="analytics-status-item">
                    <div className="analytics-status-label-row">
                      <span className="analytics-status-label">{s.label}</span>
                      <span className="analytics-status-value">
                        {s.value} ({pct}%)
                      </span>
                    </div>
                    <div className="analytics-status-bar-outer">
                      <div
                        className={"analytics-status-bar-inner " + s.className}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="analytics-status-meta">
              Healthy ratio of{" "}
              <span className="analytics-highlight">completed</span> to{" "}
              <span className="analytics-highlight">in-progress</span> tasks.
            </p>
          </div>
        </div>

        {/* Bottom: Insights */}
        <div className="analytics-card analytics-card-wide">
          <div className="analytics-card-inner">
            <div className="analytics-card-header">
              <h3 className="analytics-card-title">Auto Insights</h3>
              <span className="analytics-pill analytics-pill-outline">
                Generated from sample data
              </span>
            </div>

            <ul className="analytics-insights-list">
              <li className="analytics-insight-item">
                <span className="analytics-insight-dot analytics-insight-good" />
                <div>
                  <p className="analytics-insight-text">
                    First response time has improved this week. Tenants are
                    hearing back faster.
                  </p>
                  <p className="analytics-insight-meta">
                    Tip: keep triaging new requests within the first hour.
                  </p>
                </div>
              </li>

              <li className="analytics-insight-item">
                <span className="analytics-insight-dot analytics-insight-warn" />
                <div>
                  <p className="analytics-insight-text">
                    Most overdue items are related to plumbing and water leaks.
                  </p>
                  <p className="analytics-insight-meta">
                    Consider dedicated vendor coverage or preset time blocks for
                    repeat issues.
                  </p>
                </div>
              </li>

              <li className="analytics-insight-item">
                <span className="analytics-insight-dot analytics-insight-neutral" />
                <div>
                  <p className="analytics-insight-text">
                    Weekend volume is lower but still present. A small on-call
                    rotation may be enough.
                  </p>
                  <p className="analytics-insight-meta">
                    Good candidate for “light coverage, escalations only.”
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ManagerAnalyticsSection;
