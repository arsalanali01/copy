
import React, { useMemo, useState } from "react";

// --- TYPES (Mirrored from parent) ---
type RequestStatus =
  | "in_queue"
  | "viewed"
  | "maintenance_requested"
  | "implementing_actions"
  | "completed";

type RequestPriority = "low" | "normal" | "high" | "emergency";

type ManagerRequest = {
  id: number;
  unit: string;
  category: string;
  description: string;
  status: RequestStatus;
  priority: RequestPriority;
  createdAt: string; // ISO
};

type MaintenanceJob = {
  id: number;
  title: string;
  unit: string;
  date: string; // ISO
  priority: "low" | "normal" | "high" | "emergency";
  status: "assigned" | "scheduled" | "completed" | "follow-up" | "planned" | "vendor";
  techs?: string[];
  vendor?: string;
};

type ManagerCalendarSectionProps = {
  calendarMonth: Date;
  setCalendarMonth: (date: Date) => void;
  requestsByDate: Record<string, ManagerRequest[]>;
  maintenanceJobs: MaintenanceJob[];
  selectedDateKey: string | null;
  setSelectedDateKey: (key: string | null) => void;
  openRequestDetails: (req: any) => void;
};

// --- HELPERS ---
const statusColor: Record<RequestStatus, string> = {
  in_queue: "#4b5563",
  viewed: "#0ea5e9",
  maintenance_requested: "#f97316",
  implementing_actions: "#eab308",
  completed: "#16a34a",
};

const REQUEST_COLOR = "#0ea5e9"; // Blue
const JOB_COLOR = "#f59e0b"; // Amber/Orange
const GOLD_TODAY = "#ffd700"; // Gold for "Today" highlight

// Timezone Helper: Get YYYY-MM-DD in CST
const toCSTDateKey = (isoString: string) => {
  return new Date(isoString).toLocaleDateString("en-CA", {
    timeZone: "America/Chicago",
  });
};

const formatTimeCST = (isoString: string) => {
  return new Date(isoString).toLocaleTimeString("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const ManagerCalendarSection: React.FC<ManagerCalendarSectionProps> = ({
  calendarMonth,
  setCalendarMonth,
  requestsByDate,
  maintenanceJobs,
  selectedDateKey,
  setSelectedDateKey,
  openRequestDetails,
}) => {
  // --- STATE ---
  const [view, setView] = useState<"month" | "week" | "list">("month");
  const [showRequests, setShowRequests] = useState(true);
  const [showJobs, setShowJobs] = useState(true);

  // --- DATA PROCESSING ---
  const jobsByDate = useMemo(() => {
    const map: Record<string, MaintenanceJob[]> = {};
    maintenanceJobs.forEach((job) => {
      const key = toCSTDateKey(job.date);
      if (!map[key]) map[key] = [];
      map[key].push(job);
    });
    return map;
  }, [maintenanceJobs]);

  const getItemsForDate = (dateKey: string) => {
    const reqs = showRequests ? (requestsByDate[dateKey] || []) : [];
    const jobs = showJobs ? (jobsByDate[dateKey] || []) : [];
    return { reqs, jobs };
  };

  // --- RENDERING HELPERS ---
  const renderMonthGrid = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay(); // 0-6
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7 !== 0) cells.push(null);

    return (
      <div className="calendar-grid-month">
        <div className="calendar-weekdays">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
            <div key={d} className="calendar-weekday-cell">{d}</div>
          ))}
        </div>
        <div className="calendar-days-grid">
          {cells.map((date, idx) => {
            if (!date) return <div key={idx} className="calendar-day empty" />;

            // To properly identify "Today" in CST
            // We use the same strategy: get YYYY-MM-DD in CST for 'now' and for 'date'
            // However, 'date' is constructed from local year/month/day.
            // If we assume the dashboard usage is consistent (user local time), we can just match ISO string prefix.
            // But user asked for CST.
            // Let's stick to local key for selection to match requestsByDate keys which are YYYY-MM-DD
            const localKey = date.toISOString().slice(0, 10);
            const isToday = localKey === new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
            // Better: use today's date in CST vs the cell date
            // actually 'new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" })' returns YYYY-MM-DD of Chicago.

            const isSelected = localKey === selectedDateKey;

            const { reqs, jobs } = getItemsForDate(localKey);

            return (
              <button
                key={localKey}
                className={`calendar-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                onClick={() => setSelectedDateKey(localKey)}
              >
                <div className="calendar-day-header">
                  <span className="day-number">{date.getDate()}</span>
                </div>

                <div className="calendar-day-content">
                  {reqs.map(req => (
                    <div key={req.id} className="calendar-event-pill request-pill">
                      Req #{req.id}
                    </div>
                  ))}
                  {jobs.map(job => (
                    <div key={job.id} className="calendar-event-pill job-pill">
                      Job #{job.id}
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderWeekGrid = () => {
    // Week view should focus on the 'calendarMonth' date as the anchor (e.g. current day being viewed)
    // If selectedDateKey is present, maybe use that, otherwise use calendarMonth.
    // Let's stick to calendarMonth for navigation consistency.
    let refDate = selectedDateKey ? new Date(selectedDateKey) : new Date(calendarMonth);
    if (isNaN(refDate.getTime())) refDate = new Date();

    const dayOfWeek = refDate.getDay();
    const startOfWeek = new Date(refDate);
    startOfWeek.setDate(refDate.getDate() - dayOfWeek);

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      weekDays.push(d);
    }

    return (
      <div className="calendar-grid-week">
        {weekDays.map(date => {
          const key = date.toISOString().slice(0, 10);
          const { reqs, jobs } = getItemsForDate(key);
          const isSelected = key === selectedDateKey;

          return (
            <div key={key} className={`week-column ${isSelected ? 'selected' : ''}`} onClick={() => setSelectedDateKey(key)}>
              <div className="week-header">
                <div className="week-day-name">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className="week-day-num">{date.getDate()}</div>
              </div>
              <div className="week-body">
                {reqs.map(r => (
                  <div key={r.id} className="week-event request">#{r.id}</div>
                ))}
                {jobs.map(j => (
                  <div key={j.id} className="week-event job">{j.title}</div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    )
  };

  const renderListView = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const daysWithEvents = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const key = date.toISOString().slice(0, 10);
      const { reqs, jobs } = getItemsForDate(key);
      if (reqs.length > 0 || jobs.length > 0) {
        daysWithEvents.push({ date, key, reqs, jobs });
      }
    }

    return (
      <div className="calendar-list-view">
        {daysWithEvents.map(({ date, key, reqs, jobs }) => (
          <div key={key} className="list-view-row" onClick={() => setSelectedDateKey(key)}>
            <div className="list-date-col">
              <span className="list-day-num">{date.getDate()}</span>
              <span className="list-day-name">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
            </div>
            <div className="list-events-col">
              {reqs.map(r => (
                <div key={r.id} className="list-event request">
                  <span className="list-dot request-dot" /> Request #{r.id} - {r.category}
                </div>
              ))}
              {jobs.map(j => (
                <div key={j.id} className="list-event job">
                  <span className="list-dot job-dot" /> {j.title} ({formatTimeCST(j.date)})
                </div>
              ))}
            </div>
          </div>
        ))}
        {daysWithEvents.length === 0 && <div className="p-4 text-muted">No events this month.</div>}
      </div>
    );
  };

  // --- ACTIONS ---
  const handleEscalateRequest = (reqId: number) => {
    // Open request page in new tab
    window.open(`/manager/requests/${reqId}`, '_blank');
  }

  // --- NAVIGATION ---
  const handleNavigate = (offset: number) => {
    const nextDate = new Date(calendarMonth);
    if (view === 'week') {
      // Shift by 7 days
      nextDate.setDate(calendarMonth.getDate() + (offset * 7));
    } else {
      // Shift by 1 month
      nextDate.setMonth(calendarMonth.getMonth() + offset);
    }
    setCalendarMonth(nextDate);
  };

  // --- MAIN RENDER ---
  return (
    <div className="calendar-section-new">
      {/* HEADER TOOLBAR */}
      <div className="calendar-toolbar">
        <div className="calendar-nav">
          <button onClick={() => handleNavigate(-1)} className="btn-nav">‹</button>
          <span className="calendar-current-month">
            {/* Show Week Range if in Week view? Optional enhancement. For now strict Month is OK but might be confusing. 
                Let's show full date range context or at least Month Year. */}
            {view === 'week'
              ? `Week of ${calendarMonth.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
              : calendarMonth.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "America/Chicago" })
            }
          </span>
          <button onClick={() => handleNavigate(1)} className="btn-nav">›</button>
        </div>

        <div className="calendar-controls">
          <div className="view-toggles">
            <button className={`toggle-btn ${view === 'month' ? 'active' : ''}`} onClick={() => setView('month')}>Month</button>
            <button className={`toggle-btn ${view === 'week' ? 'active' : ''}`} onClick={() => setView('week')}>Week</button>
            <button className={`toggle-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>List</button>
          </div>

          <div className="filter-toggles">
            <button className={`filter-btn ${showRequests ? 'active-req' : ''}`} onClick={() => setShowRequests(!showRequests)}>
              Requests
            </button>
            <button className={`filter-btn ${showJobs ? 'active-job' : ''}`} onClick={() => setShowJobs(!showJobs)}>
              Jobs
            </button>
          </div>
        </div>
      </div>

      {/* GRID AREA */}
      <div className="calendar-content-area">
        {view === 'month' && renderMonthGrid()}
        {view === 'week' && renderWeekGrid()}
        {view === 'list' && renderListView()}
      </div>

      {/* SELECTED DAY DRAWER */}
      {selectedDateKey && (
        <div className="calendar-detail-overlay" onClick={() => setSelectedDateKey(null)}>
          <div className="calendar-detail-panel" onClick={e => e.stopPropagation()}>
            <div className="detail-header">
              <h3>{new Date(selectedDateKey).toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
              <button onClick={() => setSelectedDateKey(null)} className="close-btn">×</button>
            </div>

            <div className="detail-body">
              {/* Requests */}
              <div className="detail-section">
                <h4 style={{ color: REQUEST_COLOR }}>Requests ({getItemsForDate(selectedDateKey).reqs.length})</h4>
                <div className="detail-list">
                  {getItemsForDate(selectedDateKey).reqs.map(req => (
                    <div key={req.id} className="detail-card request-card" onClick={() => openRequestDetails(req)}>
                      <div className="detail-row">
                        <strong>#{req.id}</strong>
                        <span className="status-badge" style={{ background: statusColor[req.status] }}>{req.status.replace('_', ' ')}</span>
                      </div>
                      <div className="detail-desc">{req.description}</div>

                      {/* ADDED: Escalate Button for REQUESTS */}
                      <button
                        className="escalate-btn"
                        style={{ marginTop: 8 }}
                        onClick={(e) => {
                          e.stopPropagation(); // prevent card click
                          handleEscalateRequest(req.id);
                        }}
                      >
                        Escalate (Open Page)
                      </button>
                    </div>
                  ))}
                  {getItemsForDate(selectedDateKey).reqs.length === 0 && <div className="empty-text">No requests.</div>}
                </div>
              </div>

              {/* Maintenance Jobs */}
              <div className="detail-section">
                <h4 style={{ color: JOB_COLOR }}>Maintenance Jobs ({getItemsForDate(selectedDateKey).jobs.length})</h4>
                {getItemsForDate(selectedDateKey).jobs.length > 0 ? (
                  <div className="detail-list">
                    {getItemsForDate(selectedDateKey).jobs.map(job => (
                      <div key={job.id} className="detail-card job-card">
                        <div className="detail-row">
                          <strong>{job.title}</strong>
                          <span className="time-badge">{formatTimeCST(job.date)}</span>
                        </div>
                        <div className="detail-unit">Unit {job.unit} • {job.priority}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-text">No scheduled jobs.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .calendar-section-new {
            display: flex;
            flex-direction: column;
            width: 100%;
            height: 100%; /* Fill the parent container managed by dashboard */
            background: var(--bg);
            color: var(--text-main);
            overflow: hidden;
        }
        .calendar-toolbar {
            padding: 16px 24px;
            border-bottom: 1px solid var(--border-subtle);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(--bg-elevated);
        }
        .calendar-nav { display: flex; align-items: center; gap: 12px; }
        .btn-nav { background: transparent; border: 1px solid var(--border-subtle); color: var(--text-main); border-radius: 4px; padding: 4px 10px; cursor: pointer; }
        .calendar-controls { display: flex; gap: 20px; align-items: center; }
        
        .view-toggles, .filter-toggles { display: flex; background: var(--bg); border: 1px solid var(--border-subtle); border-radius: 6px; overflow: hidden; }
        .toggle-btn, .filter-btn { background: transparent; border: none; padding: 6px 16px; color: var(--text-muted); cursor: pointer; font-size: 13px; font-weight: 500; }
        .toggle-btn.active { background: var(--text-main); color: var(--bg); }
        
        .filter-btn.active-req { background: ${REQUEST_COLOR}; color: white; }
        .filter-btn.active-job { background: ${JOB_COLOR}; color: white; }

        .calendar-content-area { flex: 1; overflow-y: auto; padding: 0; display: flex; flex-direction: column; }
        
        /* Month Grid */
        .calendar-grid-month { display: flex; flex-direction: column; height: 100%; padding: 20px; }
        .calendar-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; margin-bottom: 0; border: 1px solid var(--border-subtle); border-bottom: none; background: var(--bg-elevated); }
        .calendar-weekday-cell { font-size: 13px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        
        .calendar-days-grid { 
            display: grid; 
            grid-template-columns: repeat(7, 1fr); 
            gap: 1px; 
            background: var(--border-subtle); /* grid line effect */
            border: 1px solid var(--border-subtle);
            flex: 1; /* Grow to fill height */
            grid-auto-rows: 1fr; /* Equal height rows */
            border-radius: 0;
        }
        
        .calendar-day { 
            background: var(--card-bg); 
            min-height: 120px; /* Force big squares */
            padding: 12px; display: flex; flex-direction: column; gap: 8px;
            cursor: pointer; text-align: left; transition: all 0.2s;
            outline: none; border: none; /* Let gap handle borders via background */
            border-radius: 0 !important;
        }
        .calendar-day:hover { background: var(--bg-elevated); }
        .calendar-day.selected { background: rgba(59, 130, 246, 0.1); box-shadow: inset 0 0 0 2px var(--primary); z-index: 1; }
        
        /* TODAY - GOLD SHADE */
        .calendar-day.today { 
            background: rgba(255, 215, 0, 0.1); 
            box-shadow: inset 0 0 0 1px ${GOLD_TODAY};
        }
        .calendar-day.today .day-number { color: ${GOLD_TODAY} !important; font-weight: 800; }

        .calendar-day.empty { background: var(--bg); cursor: default; }

        .day-number { font-weight: 600; font-size: 16px; color: var(--text-main); }
        
        .calendar-event-pill { 
            font-size: 11px; padding: 3px 8px; border-radius: 4px; color: white; margin-bottom: 2px; 
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis; 
            box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        .request-pill { background: ${REQUEST_COLOR}; }
        .job-pill { background: ${JOB_COLOR}; }

        /* Week Grid */
        .calendar-grid-week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0; height: 100%; border-top: 1px solid var(--border-subtle); }
        .week-column { border-right: 1px solid var(--border-subtle); display: flex; flex-direction: column; background: var(--card-bg); }
        .week-column:last-child { border-right: none; }
        .week-header { padding: 16px; text-align: center; border-bottom: 1px solid var(--border-subtle); background: var(--bg-elevated); }
        .week-day-name { font-size: 13px; color: var(--text-muted); text-transform: uppercase; }
        .week-day-num { font-size: 24px; font-weight: bold; margin-top: 4px; }
        .week-body { flex: 1; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
        .week-event { padding: 8px 10px; border-radius: 6px; font-size: 12px; color: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .week-event.request { background: ${REQUEST_COLOR}; }
        .week-event.job { background: ${JOB_COLOR}; }

        /* List View */
        .list-view-row { display: flex; padding: 16px 24px; border-bottom: 1px solid var(--border-subtle); align-items: flex-start; cursor: pointer; }
        .list-view-row:hover { background: var(--bg-elevated); }
        .list-date-col { width: 80px; text-align: center; margin-right: 32px; }
        .list-day-num { font-size: 24px; font-weight: bold; display: block; }
        .list-day-name { font-size: 12px; color: var(--text-muted); text-transform: uppercase; }
        .list-events-col { flex: 1; display: flex; flex-direction: column; gap: 10px; }
        .list-event { display: flex; align-items: center; gap: 10px; font-size: 14px; }
        .list-dot { width: 10px; height: 10px; border-radius: 50%; }
        .request-dot { background: ${REQUEST_COLOR}; }
        .job-dot { background: ${JOB_COLOR}; }

        /* Detail Drawer - taller and cleaner */
        .calendar-detail-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 999; display: flex; justify-content: flex-end; }
        .calendar-detail-panel { width: 400px; background: var(--bg); height: 100%; box-shadow: -4px 0 20px rgba(0,0,0,0.2); display: flex; flex-direction: column; }
        .detail-header { padding: 20px 24px; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; background: var(--bg-elevated); }
        .close-btn { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-muted); line-height: 1; }
        .detail-body { padding: 24px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 32px; }
        
        .detail-section h4 { font-size: 12px; text-transform: uppercase; margin-bottom: 16px; letter-spacing: 0.5px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 8px; color: var(--text-muted); }
        .detail-list { display: flex; flex-direction: column; gap: 16px; }
        .detail-card { background: var(--card-bg); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 16px; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
        .detail-card:hover { transform: translateY(-2px); border-color: var(--text-muted); box-shadow: 0 10px 15px rgba(0,0,0,0.1); }
        .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
        .status-badge { font-size: 11px; padding: 3px 8px; border-radius: 99px; color: white; text-transform: capitalize; font-weight: 500; }
        .time-badge { font-family: monospace; font-size: 12px; color: var(--text-main); background: var(--bg-elevated); padding: 4px 8px; border-radius: 6px; }
        .detail-unit { font-size: 12px; color: var(--text-muted); margin-bottom: 12px; font-weight: 500; }
        .detail-desc { font-size: 13px; color: var(--text-main); line-height: 1.5; }
        
        .escalate-btn { width: 100%; background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 8px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; margin-top: 12px; }
        .escalate-btn:hover { background: #ef4444; color: white; }
        .empty-text { font-size: 13px; color: var(--text-muted); font-style: italic; text-align: center; padding: 20px; }
      `}</style>
    </div>
  );
};

export default ManagerCalendarSection;
