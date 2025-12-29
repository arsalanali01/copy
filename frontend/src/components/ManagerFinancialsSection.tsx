import React, { useState } from "react";

export const ManagerFinancialsSection: React.FC = () => {
    const [activeTab, setActiveTab] = useState("rentroll");

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <h2 className="text-xl font-bold text-main">Financial Overview</h2>
                    <div className="mp-tabs" style={{ margin: 0 }}>
                        <button className={`mp-tab-btn ${activeTab === 'rentroll' ? 'mp-tab-btn-active' : ''}`} onClick={() => setActiveTab('rentroll')}>Rent Roll</button>
                        <button className={`mp-tab-btn ${activeTab === 'expenses' ? 'mp-tab-btn-active' : ''}`} onClick={() => setActiveTab('expenses')}>Expenses</button>
                        <button className={`mp-tab-btn ${activeTab === 'reports' ? 'mp-tab-btn-active' : ''}`} onClick={() => setActiveTab('reports')}>Reports</button>
                    </div>
                </div>

                {activeTab === 'rentroll' && (
                    <>
                        <div className="card-grid mb-4">
                            <div className="card" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}>
                                <p className="text-sm text-muted">Total Collectible</p>
                                <p className="text-2xl font-bold text-main">$42,500</p>
                            </div>
                            <div className="card" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}>
                                <p className="text-sm text-muted">Collected (Dec)</p>
                                <p className="text-2xl font-bold text-success">$38,200</p>
                            </div>
                            <div className="card" style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}>
                                <p className="text-sm text-muted">Arrears</p>
                                <p className="text-2xl font-bold text-danger">$4,300</p>
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Unit</th>
                                        <th>Tenant</th>
                                        <th>Rent Amount</th>
                                        <th>Balance</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <tr key={i}>
                                            <td>Unit 10{i}</td>
                                            <td>Tenant {i}</td>
                                            <td>$1,200.00</td>
                                            <td style={{ color: i === 2 ? "var(--danger)" : "var(--text-main)" }}>{i === 2 ? "$1,200.00" : "$0.00"}</td>
                                            <td><span className={`chip ${i === 2 ? 'chip-danger' : 'chip-success'}`}>{i === 2 ? 'Late' : 'Paid'}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeTab === 'expenses' && (
                    <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                        Expense tracking interface goes here.
                    </div>
                )}
                {activeTab === 'reports' && (
                    <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
                        Financial reports (P&L, Balance Sheet) go here.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManagerFinancialsSection;
