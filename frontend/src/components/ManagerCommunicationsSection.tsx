import React from "react";

export const ManagerCommunicationsSection: React.FC = () => {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card-grid">
                <div className="card">
                    <h2 className="mb-4 text-xl font-bold text-main">Communications</h2>
                    <button className="btn btn-primary" style={{ width: "100%" }}>New Announcement</button>
                    <div style={{ marginTop: 20 }}>
                        <p className="text-sm text-muted mb-2 font-bold uppercase">Folders</p>
                        <div style={{ padding: "8px 12px", background: "var(--bg-elevated)", borderRadius: 6, marginBottom: 4, cursor: "pointer", fontWeight: "bold", borderLeft: "3px solid var(--primary)" }}>Inbox (3)</div>
                        <div style={{ padding: "8px 12px", cursor: "pointer" }}>Sent</div>
                        <div style={{ padding: "8px 12px", cursor: "pointer" }}>Drafts</div>
                        <div style={{ padding: "8px 12px", cursor: "pointer" }}>Announcements</div>
                    </div>
                </div>

                <div className="card" style={{ gridColumn: "span 2" }}>
                    <h3 className="mb-4 text-lg font-semibold text-main">Inbox</h3>
                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Sender</th>
                                    <th>Subject</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style={{ fontWeight: "bold", background: "var(--bg-elevated)" }}>
                                    <td>Alice Johnson (101)</td>
                                    <td>Re: Renewal Question</td>
                                    <td>10:30 AM</td>
                                </tr>
                                <tr style={{ fontWeight: "bold", background: "var(--bg-elevated)" }}>
                                    <td>Bob Smith (102)</td>
                                    <td>Parking Spot Issue</td>
                                    <td>Yesterday</td>
                                </tr>
                                <tr>
                                    <td>Charlie Brown (2A)</td>
                                    <td>Thanks for the fix</td>
                                    <td>Dec 2</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManagerCommunicationsSection;
