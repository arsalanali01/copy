import React, { useState } from "react";

export const ManagerLeasesSection: React.FC = () => {
    // Dummy Data
    const [leases] = useState([
        { id: "L-101", tenant: "Alice Johnson", unit: "Sunset - 101", start: "2024-01-01", end: "2024-12-31", status: "Active" },
        { id: "L-102", tenant: "Bob Smith", unit: "Sunset - 102", start: "2024-03-15", end: "2025-03-15", status: "Active" },
        { id: "L-201", tenant: "Charlie Brown", unit: "Downtown - 2A", start: "2023-06-01", end: "2024-06-01", status: "Expiring Soon" },
        { id: "L-305", tenant: "David Wilson", unit: "Maples - 305", start: "2022-01-01", end: "2022-12-31", status: "Expired" },
    ]);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <section className="card-grid">
                <div className="card">
                    <p className="card-title">Active Leases</p>
                    <p className="card-value">22</p>
                </div>
                <div className="card">
                    <p className="card-title">Expiring (30d)</p>
                    <p className="card-value" style={{ color: "var(--warning)" }}>3</p>
                </div>
                <div className="card">
                    <p className="card-title">Vacancies</p>
                    <p className="card-value" style={{ color: "var(--danger)" }}>2</p>
                </div>
            </section>

            <div className="card">
                <h3 className="mb-4 text-lg font-semibold text-main">Lease Registry</h3>
                <div className="filters-bar" style={{ marginBottom: 15 }}>
                    <input type="text" className="input" placeholder="Search leases..." style={{ maxWidth: 300 }} />
                    <button className="btn btn-primary">New Lease</button>
                </div>
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Lease ID</th>
                                <th>Tenant</th>
                                <th>Unit</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leases.map(l => (
                                <tr key={l.id}>
                                    <td>{l.id}</td>
                                    <td>{l.tenant}</td>
                                    <td>{l.unit}</td>
                                    <td>{l.start}</td>
                                    <td>{l.end}</td>
                                    <td>
                                        <span
                                            className="chip"
                                            style={{
                                                backgroundColor: l.status === "Active" ? "rgba(16, 185, 129, 0.2)" : l.status === "Expiring Soon" ? "rgba(245, 158, 11, 0.2)" : "rgba(239, 68, 68, 0.2)",
                                                color: l.status === "Active" ? "#10b981" : l.status === "Expiring Soon" ? "#f59e0b" : "#ef4444"
                                            }}
                                        >
                                            {l.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManagerLeasesSection;
