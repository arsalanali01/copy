import React, { useState } from "react";

export const ManagerPropertiesSection: React.FC = () => {
    // Dummy Data
    const [properties] = useState([
        { id: 1, name: "Sunset Apartments", address: "123 Sunset Blvd", units: 24, occupancy: "96%" },
        { id: 2, name: "Downtown Lofts", address: "404 Main St", units: 12, occupancy: "100%" },
        { id: 3, name: "Maples Garden", address: "777 Maple Ave", units: 18, occupancy: "88%" },
    ]);

    return (
        <div className="card-grid" style={{ display: "block" }}>
            <div className="mb-6 card">
                <h2 className="mb-4 text-xl font-bold text-main">Properties Overview</h2>
                <p className="mb-4 text-muted">Manage buildings, units, and occupancy rates.</p>

                <section className="card-grid">
                    <div className="card">
                        <p className="card-title">Total Properties</p>
                        <p className="card-value">{properties.length}</p>
                    </div>
                    <div className="card">
                        <p className="card-title">Total Units</p>
                        <p className="card-value">{properties.reduce((acc, p) => acc + p.units, 0)}</p>
                    </div>
                    <div className="card">
                        <p className="card-title">Avg Occupancy</p>
                        <p className="card-value">94%</p>
                    </div>
                </section>
            </div>

            <div className="card">
                <h3 className="mb-4 text-lg font-semibold text-main">Property List</h3>
                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Address</th>
                                <th>Units</th>
                                <th>Occupancy</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {properties.map(p => (
                                <tr key={p.id}>
                                    <td>{p.name}</td>
                                    <td>{p.address}</td>
                                    <td>{p.units}</td>
                                    <td>
                                        <span className={`chip ${parseInt(p.occupancy) > 90 ? 'chip-success' : 'chip-warning'}`}>
                                            {p.occupancy}
                                        </span>
                                    </td>
                                    <td><button className="btn btn-secondary" style={{ padding: "4px 8px", fontSize: 12 }}>Manage</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManagerPropertiesSection;
