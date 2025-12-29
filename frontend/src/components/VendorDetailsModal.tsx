import React, { useState } from "react";

interface Vendor {
    id: number;
    name: string;
    phone: string;
    email: string;
    website?: string;
    city: string;
    state?: string;
    address?: string;
    zip?: string;
    // Add other fields as needed based on your Prisma schema
}

interface VendorDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendor: Vendor | null;
}

type Tab = "General" | "Bills" | "Communications" | "Emails" | "Files" | "Payment Accounts";

export const VendorDetailsModal: React.FC<VendorDetailsModalProps> = ({
    isOpen,
    onClose,
    vendor,
}) => {
    const [activeTab, setActiveTab] = useState<Tab>("General");

    if (!isOpen || !vendor) return null;

    const renderStatCard = (title: string, value: string, subtext: string, icon: React.ReactNode) => (
        <div style={{ background: 'var(--card-bg)', borderRadius: 12, padding: 20, flex: 1, border: '1px solid var(--border-subtle)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
            <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12 }}>{title}</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-main)', marginBottom: 4 }}>{value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{subtext}</div>
                </div>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                    {icon}
                </div>
            </div>
        </div>
    );

    return (
        <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 9999 }}>
            <div
                className="manager-modal"
                onClick={(e) => e.stopPropagation()}
                style={{ width: '1200px', height: '85vh', padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', maxWidth: '95vw' }}
            >
                {/* Top Header Section (with Tabs) */}
                <div style={{ background: 'var(--bg-main)', borderBottom: '1px solid var(--border-subtle)' }}>
                    {/* Title Row */}
                    <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <h2 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{vendor.name}</h2>
                            <button style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-subtle)', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--primary)' }}>
                                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            </button>
                        </div>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border-subtle)', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                <span style={{ fontSize: 18 }}>&times;</span>
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div style={{ padding: '0 24px', display: 'flex', gap: 32 }}>
                        {["General", "Bills", "Communications", "Emails", "Files", "Payment Accounts"].map((tab) => (
                            <div
                                key={tab}
                                onClick={() => setActiveTab(tab as Tab)}
                                style={{
                                    padding: '12px 0',
                                    cursor: 'pointer',
                                    color: activeTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                                    fontWeight: activeTab === tab ? 600 : 500,
                                    borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
                                    fontSize: 14
                                }}
                            >
                                {tab}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Body */}
                <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: 'var(--bg-subtle)' }}>

                    {/* Left Sidebar */}
                    <div style={{ width: 300, background: 'var(--card-bg)', borderRight: '1px solid var(--border-subtle)', padding: 24, overflowY: 'auto' }}>

                        <div style={{ marginBottom: 32 }}>
                            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-main)', marginBottom: 16 }}>Contact information</h4>

                            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>PHONE</div>
                                    <div style={{ fontSize: 14, color: 'var(--text-main)' }}>{vendor.phone || "--"}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>EMAIL</div>
                                    <div style={{ fontSize: 14, color: 'var(--text-main)' }}>{vendor.email || "--"}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>WEBSITE</div>
                                    <div style={{ fontSize: 14, color: 'var(--text-main)' }}>{vendor.website || "--"}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>ADDRESS</div>
                                    <div style={{ fontSize: 14, color: 'var(--text-main)', lineHeight: 1.4 }}>
                                        {vendor.address ? (
                                            <>
                                                {vendor.address}<br />
                                                {vendor.city}, {vendor.state} {vendor.zip}
                                            </>
                                        ) : "--"}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                </div>
                                <div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>EXPENSE ACCOUNT</div>
                                    <div style={{ fontSize: 14, color: 'var(--text-main)' }}>Repairs</div>
                                </div>
                            </div>


                        </div>

                        <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '16px 0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-main)' }}>Payment information</h4>
                                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                        <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '16px 0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                                <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-main)' }}>Insurance</h4>
                                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-main)' }}>One payment per bill</div>
                            <div style={{ fontSize: 12, color: 'var(--danger)', background: 'var(--bg-elevated)', padding: '4px 8px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--danger)' }}></div>
                                Off
                            </div>
                        </div>

                    </div>

                    {/* Right Content Area */}
                    <div style={{ flex: 1, padding: 32, overflowY: 'auto' }}>

                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
                            <svg width="14" height="14" style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            Latest updated time: 12/06/2025 6:19 PM CST
                        </div>

                        {/* Stats Row */}
                        <div style={{ display: 'flex', gap: 20, marginBottom: 32 }}>
                            {renderStatCard("Total bill", "$0.00", "0 Bills pending", <span style={{ fontSize: 20 }}>$</span>)}
                            {renderStatCard("Gross transaction", "$0.00", "0 New transactions", <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>)}
                            {renderStatCard("Communications", "0", "0 New record", <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>)}
                        </div>

                        {/* Banner */}
                        <div style={{ background: 'var(--bg-warning-soft)', border: '1px solid var(--border-warning)', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                                <div style={{ color: 'var(--warning)', marginTop: 2 }}>
                                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                </div>
                                <div>
                                    <h4 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-main)', marginBottom: 4 }}>Bank account required to pay vendors</h4>
                                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>A connected bank account is needed to process payments to vendors.</p>
                                </div>
                            </div>
                            <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: 14 }}>Set up now &rarr;</button>
                        </div>

                        {/* Unpaid Bills Section */}
                        <div style={{ background: 'var(--card-bg)', borderRadius: 12, border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
                            <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)' }}>
                                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Unpaid bills</h3>
                                <button style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid var(--primary)', background: 'transparent', color: 'var(--primary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Add a bill</button>
                            </div>

                            {/* Empty State / Table Header */}
                            <div style={{ padding: 24 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 2fr 2fr 1fr', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>
                                    <div></div>
                                    <div>Due</div>
                                    <div>Memo</div>
                                    <div>Property</div>
                                    <div style={{ textAlign: 'right' }}>Amount</div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
                                    <div style={{ width: 80, height: 80, background: 'var(--bg-elevated)', borderRadius: '50%', marginBottom: 16 }}></div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No unpaid bills</div>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
};
