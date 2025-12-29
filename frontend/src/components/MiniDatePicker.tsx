import React, { useState, useEffect, useRef } from "react";

// Helper to get days in a month
const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
};

// Helper to get day of week for the 1st of the month (0=Sun, 6=Sat)
const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
};

type MiniDatePickerProps = {
    value: string | null; // ISO date string YYYY-MM-DDT... or YYYY-MM-DD
    onChange: (date: string | null) => void;
    onClose: () => void;
    position: { top: number; left: number };
    minDate?: Date; // 🔹 Added minDate prop
};

const MiniDatePicker: React.FC<MiniDatePickerProps> = ({
    value,
    onChange,
    onClose,
    position,
    minDate,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // Parse initial date or default to today
    const initialDate = value ? new Date(value) : new Date();
    const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
    const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear((prev) => prev - 1);
        } else {
            setCurrentMonth((prev) => prev - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear((prev) => prev + 1);
        } else {
            setCurrentMonth((prev) => prev + 1);
        }
    };

    const handleDateClick = (day: number) => {
        // Construct ISO string (local time YYYY-MM-DD is fine for this app context)
        // We want to force it to be YYYY-MM-DD or full ISO. Let's use full ISO to be safe with existing logic.
        const date = new Date(currentYear, currentMonth, day, 12, 0, 0); // Noon to avoid timezone shifts
        onChange(date.toISOString());
        onClose();
    };

    const handleClear = () => {
        onChange(null);
        onClose();
    };

    const renderDays = () => {
        const daysInMonth = getDaysInMonth(currentYear, currentMonth);
        const startDay = getFirstDayOfMonth(currentYear, currentMonth);
        const days = [];

        // Empty slots for start of month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="mdp-day empty" />);
        }

        // Days
        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(currentYear, currentMonth, d);
            const isSelected =
                value &&
                new Date(value).toDateString() === date.toDateString();
            const isToday =
                new Date().toDateString() === date.toDateString();

            // Check if disabled by minDate
            let isDisabled = false;
            if (minDate) {
                // reset time parts for comparison so we compare dates only
                const checkDate = new Date(currentYear, currentMonth, d);
                checkDate.setHours(23, 59, 59, 999); // allow "today" if minDate is today (since today is partly passed)

                // If minDate is "today at 10am", and checkDate is "today at 11:59pm", it passes.
                // But wait, user said "can't choose the 7th he has to choose the 8th".
                // So strict comparison.

                // Easier: set both to midnight
                const m = new Date(minDate);
                m.setHours(0, 0, 0, 0);

                const c = new Date(currentYear, currentMonth, d);
                c.setHours(0, 0, 0, 0);

                if (c < m) isDisabled = true;
            }

            days.push(
                <button
                    key={d}
                    type="button"
                    disabled={isDisabled}
                    className={`mdp-day ${isSelected ? "selected" : ""} ${isToday ? "today" : ""} ${isDisabled ? "disabled" : ""
                        }`}
                    onClick={() => !isDisabled && handleDateClick(d)}
                >
                    {d}
                </button>
            );
        }

        return days;
    };

    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];

    return (
        <div
            ref={containerRef}
            className="mini-date-picker"
            style={{
                top: position.top,
                left: position.left,
            }}
            onClick={(e) => e.stopPropagation()}
        >
            <div className="mdp-header">
                <button type="button" onClick={handlePrevMonth} className="mdp-nav">
                    &lt;
                </button>
                <span className="mdp-title">
                    {monthNames[currentMonth]} {currentYear}
                </span>
                <button type="button" onClick={handleNextMonth} className="mdp-nav">
                    &gt;
                </button>
            </div>

            <div className="mdp-weekdays">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                    <div key={d} className="mdp-weekday">
                        {d}
                    </div>
                ))}
            </div>

            <div className="mdp-grid">{renderDays()}</div>

            <div className="mdp-footer">
                <button type="button" onClick={handleClear} className="mdp-clear-btn">
                    Clear Date
                </button>
            </div>

            <style>{`
        .mini-date-picker {
          position: fixed;
          z-index: 1000;
          background: var(--card-bg);
          border: 1px solid var(--border-subtle);
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
          padding: 12px;
          width: 240px;
          color: var(--text-main);
          animation: mdp-fade-in 0.15s ease-out;
        }
        @keyframes mdp-fade-in {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .mdp-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .mdp-title {
          font-size: 13px;
          font-weight: 600;
        }
        .mdp-nav {
          background: transparent;
          border: 1px solid var(--border-subtle);
          border-radius: 6px;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 12px;
          padding: 2px 8px;
        }
        .mdp-nav:hover {
          background: var(--bg-elevated);
          color: var(--text-main);
        }
        .mdp-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          text-align: center;
          margin-bottom: 4px;
        }
        .mdp-weekday {
          font-size: 10px;
          color: var(--text-muted);
          font-weight: 600;
          text-transform: uppercase;
        }
        .mdp-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
        }
        .mdp-day {
          aspect-ratio: 1;
          background: transparent;
          border: none;
          border-radius: 6px;
          font-size: 12px;
          color: var(--text-main);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mdp-day:hover {
          background: var(--bg-elevated);
        }
        .mdp-day.today {
          color: var(--primary);
          font-weight: 700;
          box-shadow: inset 0 0 0 1px var(--primary);
        }
        .mdp-day.selected {
          background: var(--primary);
          color: white;
        }
        .mdp-footer {
          margin-top: 10px;
          text-align: center;
          border-top: 1px solid var(--border-subtle);
          padding-top: 8px;
        }
        .mdp-clear-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 11px;
          cursor: pointer;
        }
        .mdp-clear-btn:hover {
          color: var(--danger);
        }
        .mdp-day.disabled {
          color: var(--text-muted);
          cursor: not-allowed;
          opacity: 0.5;
        }
        .mdp-day.disabled:hover {
          background: transparent;
        }
      `}</style>
        </div>
    );
};

export default MiniDatePicker;
