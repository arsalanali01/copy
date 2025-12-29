import React from "react";

export const ManagerViolationsSection: React.FC = () => {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
                <h2 className="mb-2 text-xl font-bold text-main">Violations & Incidents</h2>
                <p className="text-muted">Track lease violations, noise complaints, and issued fines.</p>
            </div>

            <div className="card-grid">
                <div className="card">
                    <p className="card-title">Open Violations</p>
                    <p className="card-value">4</p>
                </div>
                <div className="card">
                    <p className="card-title">Pending Fines</p>
                    <p className="card-value">$350.00</p>
                </div>
                <div className="card">
                    <p className="card-title">Resolved (YTD)</p>
                    <p className="card-value">12</p>
                </div>
            </div>

            <div className="card">
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Unit</th>
                                <th>Type</th>
                                <th>Description</th>
                                <th>Fine</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>2024-12-05</td>
                                <td>Sunset - 204</td>
                                <td>Noise Complaint</td>
                                <td>Loud music after 11 PM</td>
                                <td>$50.00</td>
                                <td><span className="chip chip-warning">Unpaid</span></td>
                            </tr>
                            <tr>
                                <td>2024-12-02</td>
                                <td>Downtown - 4B</td>
                                <td>Trash Disposal</td>
                                <td>Improper disposal in hallway</td>
                                <td>$25.00</td>
                                <td><span className="chip chip-warning">Warning Sent</span></td>
                            </tr>
                            <tr>
                                <td>2024-11-20</td>
                                <td>Maples - 101</td>
                                <td>Unauthorized Pet</td>
                                <td>Dog found in no-pet unit</td>
                                <td>$0.00</td>
                                <td><span className="chip chip-success">Resolved</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManagerViolationsSection;
