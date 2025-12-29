import React, { useEffect, useState } from "react";
import { VendorModal } from "./VendorModal";

interface Vendor {
    id: number;
    name: string;
    phone: string;
    email: string;
    city: string;
}

export const ManagerVendorsSection: React.FC = () => {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const fetchVendors = async () => {
        try {
            const res = await fetch("http://localhost:4000/vendors");
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    setVendors(data);
                } else {
                    console.error("Fetched vendors data is not an array:", data);
                    setVendors([]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch vendors", error);
            setVendors([]);
        }
    };

    useEffect(() => {
        fetchVendors();
    }, []);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Header Bar */}
            <div style={{ background: 'var(--card-bg)', padding: '16px 24px', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Vendors</h2>
                    <div style={{ position: 'relative' }}>
                        <input
                            placeholder="Search vendors"
                            style={{
                                background: 'var(--bg-subtle)',
                                border: 'none',
                                borderRadius: 8,
                                padding: '10px 16px 10px 40px',
                                fontSize: 14,
                                width: 300,
                                color: 'var(--text-main)'
                            }}
                        />
                        <svg width="18" height="18" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>
                <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    Add Vendor
                </button>
            </div>

            {/* Vendors Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                {vendors.map((vendor) => (
                    <div
                        key={vendor.id}
                        onClick={() => window.open(`/manager/vendors/${vendor.id}`, '_blank')}
                        style={{
                            background: 'var(--card-bg)',
                            borderRadius: 12,
                            border: '1px solid var(--border-subtle)',
                            overflow: 'hidden',
                            transition: 'all 0.2s',
                            cursor: 'pointer'
                        }}
                    >
                        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

                            {/* Vendor Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 4px 0' }}>{vendor.name}</h3>
                                    <div style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                </div>
                                <div style={{ width: 60, height: 60, background: 'linear-gradient(135deg, var(--bg-subtle) 0%, var(--bg-elevated) 100%)', borderRadius: '50%', opacity: 0.5, position: 'absolute', right: 20, top: 20, zIndex: 0 }}></div>
                            </div>

                            {/* Vendor Info List */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', zIndex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                    </div>
                                    <span style={{ fontSize: 13, color: vendor.phone ? 'var(--text-main)' : 'var(--text-muted)' }}>{vendor.phone || "--"}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    </div>
                                    <span style={{ fontSize: 13, color: vendor.email ? 'var(--text-main)' : 'var(--text-muted)' }}>{vendor.email || "--"}</span>
                                </div>
                            </div>

                            {/* Footer / Action */}
                            <button
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    borderRadius: 8,
                                    border: '1px solid var(--primary)',
                                    background: 'var(--bg-soft)',
                                    color: 'var(--primary)',
                                    fontWeight: 600,
                                    fontSize: 13,
                                    cursor: 'pointer',
                                    marginTop: 8
                                }}
                            >
                                View details
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <VendorModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={() => {
                    fetchVendors();
                }}
            />
        </div>
    );
};

export default ManagerVendorsSection;
