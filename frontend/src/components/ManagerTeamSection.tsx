import React from "react";

export const ManagerTeamSection: React.FC = () => {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <h2 className="text-xl font-bold text-main">Staff Directory</h2>
                    <button className="btn btn-primary">Add Staff Member</button>
                </div>

                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Last Active</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Urban Admin</td>
                                <td>Manager (Admin)</td>
                                <td>manager@example.com</td>
                                <td><span className="chip chip-success">Active</span></td>
                                <td>Now</td>
                            </tr>
                            <tr>
                                <td>John Doe</td>
                                <td>Technician Lead</td>
                                <td>john@example.com</td>
                                <td><span className="chip chip-success">Active</span></td>
                                <td>2 hours ago</td>
                            </tr>
                            <tr>
                                <td>Jane Smith</td>
                                <td>Leasing Agent</td>
                                <td>jane@example.com</td>
                                <td><span className="chip chip-warning">On Leave</span></td>
                                <td>Dec 1</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManagerTeamSection;
