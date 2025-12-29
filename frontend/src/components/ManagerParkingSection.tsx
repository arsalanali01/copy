import React, { useState, useEffect } from "react";
import axios from "axios";

// Types
type ViolationStatus = 'new' | 'towing_ordered' | 'resolved';
type SeverityLevel = 'Low' | 'Medium' | 'High';

interface ParkingViolation {
    id: number;
    unit: string;
    vehicle: string;
    plate: string;
    issueType: string;
    location: string;
    status: ViolationStatus;
    frequency: string;
    severity: SeverityLevel;
    reportedAt: string;
    imageUrl?: string;
}

interface Vehicle {
    id: number;
    unit: string;
    make: string;
    model: string;
    color: string;
    plate: string;
    tenantName: string;
}

export const ManagerParkingSection: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'violations' | 'registry'>('violations');
    const [violations, setViolations] = useState<ParkingViolation[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Modal State
    const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
    const [newVehicle, setNewVehicle] = useState({ unit: '', make: '', model: '', color: '', plate: '', tenantName: '' });

    // Fetch Data
    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            // Fetch Violations
            const complaintsRes = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/complaints/neighbor`, { withCredentials: true });

            // Map Backend Complaint -> ParkingViolation
            // Assuming we filter for parking-related issues or show all for now. User said "Connected from the app".
            const mappedViolations: ParkingViolation[] = complaintsRes.data
                .map((c: any) => ({
                    id: c.id,
                    unit: c.locationUnit || 'Unknown',
                    vehicle: c.otherIssueDetails || 'Unknown Vehicle', // Using this field for now as temporary holder or description parsing
                    plate: '---', // Needs schema update to support plate explicitly or parse from description
                    issueType: c.issueType,
                    location: `${c.locationBuilding} - ${c.locationUnit}`,
                    status: mapBackendStatus(c.status),
                    frequency: c.frequency || '1st Offense',
                    severity: c.severity || 'Medium',
                    reportedAt: c.dateTimeOccurred
                }))
                .filter((v: ParkingViolation) =>
                    v.issueType.toLowerCase().includes('parking') ||
                    v.issueType.toLowerCase().includes('vehicle') ||
                    v.issueType.toLowerCase().includes('spot')
                );

            setViolations(mappedViolations);

            // Fetch Vehicles
            const vehiclesRes = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/vehicles`, { withCredentials: true });
            setVehicles(vehiclesRes.data);

        } catch (err) {
            console.error("Error fetching parking data:", err);
        }
    };

    const mapBackendStatus = (status: string): ViolationStatus => {
        if (status === 'Resolved' || status === 'Completed') return 'resolved';
        if (status === 'Towing Ordered') return 'towing_ordered';
        return 'new';
    };

    const handleStatusUpdate = async (id: number, newStatus: ViolationStatus) => {
        // Optimistic update
        setViolations(prev => prev.map(v => v.id === id ? { ...v, status: newStatus } : v));

        // Map frontend status back to backend status string
        let backendStatus = 'Active';
        if (newStatus === 'resolved') backendStatus = 'Resolved';
        if (newStatus === 'towing_ordered') backendStatus = 'In Progress'; // Or custom status if supported

        try {
            await axios.patch(`${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/complaints/${id}/status`, { status: backendStatus }, { withCredentials: true });
        } catch (err) {
            console.error("Failed to update status:", err);
            fetchData(); // Revert on error
        }
    };

    const handleAddVehicle = async () => {
        try {
            await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/vehicles`, newVehicle, { withCredentials: true });
            setShowAddVehicleModal(false);
            setNewVehicle({ unit: '', make: '', model: '', color: '', plate: '', tenantName: '' });
            fetchData();
        } catch (err) {
            console.error("Error adding vehicle:", err);
            alert("Failed to add vehicle");
        }
    };

    const getSeverityBadge = (level: SeverityLevel) => {
        switch (level) {
            case 'High': return <span className="status-pill" style={{ background: 'rgba(220, 38, 38, 0.15)', color: '#ef4444', minWidth: 60 }}>High</span>;
            case 'Medium': return <span className="status-pill" style={{ background: 'rgba(249, 115, 22, 0.15)', color: '#f97316', minWidth: 60 }}>Medium</span>;
            case 'Low': return <span className="status-pill" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', minWidth: 60 }}>Low</span>;
            default: return <span className="status-pill" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{level}</span>;
        }
    };

    return (
        <div className="fade-in">
            {/* Header */}
            <div className="page-header" style={{ padding: '0 0 24px 0' }}>
                <div className="page-header-main">
                    <h2 className="page-title">Parking Management</h2>
                    <p className="page-subtitle">Track violations, manage towing, and view vehicle registry.</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span>+</span> Log Violation
                    </button>
                </div>
            </div>

            {/* Metrics */}
            <div className="card-grid">
                <div className="card">
                    <div className="card-title">Active Violations</div>
                    <div className="card-value">{violations.filter(v => v.status !== 'resolved').length}</div>
                    <div style={{ fontSize: 12, marginTop: 4, color: '#f97316' }}>Attention needed</div>
                </div>
                <div className="card">
                    <div className="card-title">Towing Requests</div>
                    <div className="card-value">{violations.filter(v => v.status === 'towing_ordered').length}</div>
                    <div style={{ fontSize: 12, marginTop: 4, color: 'var(--text-muted)' }}>Last 24 hours</div>
                </div>
                <div className="card">
                    <div className="card-title">Registered Vehicles</div>
                    <div className="card-value">{vehicles.length}</div>
                    <div style={{ fontSize: 12, marginTop: 4, color: '#22c55e' }}>Occupancy Metrics</div>
                </div>
            </div>

            {/* Content Card */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            className={`top-nav-tab ${activeTab === 'violations' ? 'top-nav-tab-active' : ''}`}
                            onClick={() => setActiveTab('violations')}
                        >
                            Violations Feed
                        </button>
                        <button
                            className={`top-nav-tab ${activeTab === 'registry' ? 'top-nav-tab-active' : ''}`}
                            onClick={() => setActiveTab('registry')}
                        >
                            Vehicle Registry
                        </button>
                    </div>

                    {activeTab === 'registry' && (
                        <button
                            className="btn btn-secondary"
                            style={{ fontSize: 13, padding: '6px 12px' }}
                            onClick={() => setShowAddVehicleModal(true)}
                        >
                            + Add Vehicle
                        </button>
                    )}
                </div>

                <div className="table-responsive">
                    {activeTab === 'violations' ? (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Internal Status</th>
                                    <th>Severity</th>
                                    <th>Frequency</th>
                                    <th>Vehicle Detail</th>
                                    <th>Issue Type</th>
                                    <th>Location</th>
                                    <th>Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {violations.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                                            No parking violations found.
                                        </td>
                                    </tr>
                                ) : (
                                    violations.map(v => (
                                        <tr key={v.id} className="table-row">
                                            <td><span style={{ fontFamily: 'monospace', opacity: 0.7 }}>#{v.id}</span></td>
                                            <td style={{ minWidth: 160 }}>
                                                <select
                                                    className="select"
                                                    value={v.status}
                                                    onChange={(e) => handleStatusUpdate(v.id, e.target.value as ViolationStatus)}
                                                    style={{
                                                        padding: '6px 10px',
                                                        fontSize: 13,
                                                        width: '100%',
                                                        borderColor: v.status === 'towing_ordered' ? 'var(--danger)' : 'var(--border-subtle)',
                                                        color: v.status === 'towing_ordered' ? 'var(--danger)' : 'var(--text-main)'
                                                    }}
                                                >
                                                    <option value="new">Action Needed</option>
                                                    <option value="towing_ordered">Towing Ordered</option>
                                                    <option value="resolved">Resolved</option>
                                                </select>
                                            </td>
                                            <td>{getSeverityBadge(v.severity)}</td>
                                            <td><span className="status-pill" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontSize: 11, minWidth: 'auto', padding: '2px 8px' }}>{v.frequency}</span></td>
                                            <td>
                                                <div style={{ fontWeight: 600 }}>{v.vehicle}</div>
                                                <div style={{ fontSize: 11, opacity: 0.7 }}>Plate: <span style={{ fontFamily: 'monospace' }}>{v.plate}</span></div>
                                            </td>
                                            <td style={{ color: 'var(--danger)', fontWeight: 500 }}>{v.issueType}</td>
                                            <td>{v.location}</td>
                                            <td>{new Date(v.reportedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Unit</th>
                                    <th>Tenant</th>
                                    <th>Vehicle</th>
                                    <th>Color</th>
                                    <th>Plate</th>
                                </tr>
                            </thead>
                            <tbody>
                                {vehicles.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                                            No vehicles registered.
                                        </td>
                                    </tr>
                                ) : (
                                    vehicles.map(veh => (
                                        <tr key={veh.id} className="table-row">
                                            <td style={{ fontWeight: 600 }}>Unit {veh.unit}</td>
                                            <td>{veh.tenantName}</td>
                                            <td>{veh.make} {veh.model}</td>
                                            <td>{veh.color}</td>
                                            <td><span style={{ fontFamily: 'monospace', background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>{veh.plate}</span></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Add Vehicle Modal */}
            {showAddVehicleModal && (
                <div className="modal-backdrop" onClick={() => setShowAddVehicleModal(false)}>
                    <div className="manager-modal" onClick={e => e.stopPropagation()} style={{ width: 500 }}>
                        <h3 className="modal-title">Add Vehicle</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <div className="field-group">
                                <label className="field-label">Unit Number</label>
                                <input className="input" placeholder="e.g. 101" value={newVehicle.unit} onChange={e => setNewVehicle({ ...newVehicle, unit: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Tenant Name</label>
                                <input className="input" placeholder="Name" value={newVehicle.tenantName} onChange={e => setNewVehicle({ ...newVehicle, tenantName: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Make</label>
                                <input className="input" placeholder="e.g. Toyota" value={newVehicle.make} onChange={e => setNewVehicle({ ...newVehicle, make: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Model</label>
                                <input className="input" placeholder="e.g. Camry" value={newVehicle.model} onChange={e => setNewVehicle({ ...newVehicle, model: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label className="field-label">Color</label>
                                <input className="input" placeholder="e.g. Silver" value={newVehicle.color} onChange={e => setNewVehicle({ ...newVehicle, color: e.target.value })} />
                            </div>
                            <div className="field-group">
                                <label className="field-label">License Plate</label>
                                <input className="input" placeholder="ABC-1234" value={newVehicle.plate} onChange={e => setNewVehicle({ ...newVehicle, plate: e.target.value })} />
                            </div>
                        </div>
                        <div className="modal-actions" style={{ marginTop: 24 }}>
                            <button className="btn btn-secondary" onClick={() => setShowAddVehicleModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleAddVehicle}>Register Vehicle</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagerParkingSection;
