import React, { useState } from "react";

interface VendorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

type Tab =
    | "vendor-info"
    | "contacts"
    | "payment-info"
    | "insurance"
    | "payment-settings";

export const VendorModal: React.FC<VendorModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
}) => {
    const [activeTab, setActiveTab] = useState<Tab>("vendor-info");
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        language: "English",
        memo: "",
        defaultCheckMemo: "",
        phone: "",
        email: "",
        website: "",
        address: "",
        unit: "",
        city: "",
        state: "",
        zip: "",
        country: "United States",
        taxIdentityType: "",
        taxId: "",
        useDifferentNameForTax: false,
        useDifferentAddressForTax: false,
        insuranceProvider: "",
        policyNumber: "",
        insuranceExpiration: "",
        onePaymentPerBill: "No",
    });

    // State for errors
    const [errors, setErrors] = useState<Record<string, string>>({});

    if (!isOpen) return null;

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData((prev) => ({ ...prev, [name]: checked }));
    };

    const handleSubmit = async () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = "Please enter company name";
        // Check text inputs that might be required
        if (!formData.phone.trim() && activeTab === "contacts") newErrors.phone = "Please enter phone";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        setLoading(true);
        try {
            // Sanitize payload: remove empty strings for optional fields
            const payload = {
                ...formData,
                onePaymentPerBill: formData.onePaymentPerBill === "Yes",
                // Convert empty strings to null or undefined for optional fields
                language: formData.language || undefined,
                memo: formData.memo || undefined,
                defaultCheckMemo: formData.defaultCheckMemo || undefined,
                phone: formData.phone || undefined,
                email: formData.email || undefined,
                website: formData.website || undefined,
                address: formData.address || undefined,
                unit: formData.unit || undefined,
                city: formData.city || undefined,
                state: formData.state || undefined,
                zip: formData.zip || undefined,
                taxIdentityType: formData.taxIdentityType || undefined,
                taxId: formData.taxId || undefined,
                insuranceProvider: formData.insuranceProvider || undefined,
                policyNumber: formData.policyNumber || undefined,
                insuranceExpiration: formData.insuranceExpiration ? new Date(formData.insuranceExpiration).toISOString() : undefined,
            };

            const res = await fetch("http://localhost:4000/vendors", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                onSuccess();
                onClose();
            } else {
                const errorData = await res.json().catch(() => ({}));
                console.error("Vendor creation failed:", res.status, errorData);
                setErrors({ submit: `Failed to create vendor (${res.status}): ${errorData.error || 'Unknown error'}` });
            }
        } catch (e) {
            console.error(e);
            setErrors({ submit: "Error creating vendor. Check your connection." });
        } finally {
            setLoading(false);
        }
    };

    const renderNavTab = (tab: Tab, label: string) => {
        const isActive = activeTab === tab;
        return (
            <div
                onClick={() => setActiveTab(tab)}
                style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    marginBottom: 4,
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    background: isActive ? 'var(--bg-elevated)' : 'transparent',
                    color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: isActive ? 600 : 400,
                    border: isActive ? '1px solid var(--border-subtle)' : '1px solid transparent',
                }}
            >
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: isActive ? 'var(--primary)' : 'transparent', border: isActive ? 'none' : '2px solid var(--border-subtle)', marginRight: 10 }}></div>
                {label}
            </div>
        )
    };

    return (
        <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 9999 }}>
            <div
                className="manager-modal"
                onClick={(e) => e.stopPropagation()}
                style={{ width: '900px', height: '650px', padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Add Vendor</h2>
                    <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: 24, cursor: 'pointer' }}>&times;</button>
                </div>

                {/* Body */}
                <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

                    {/* Sidebar */}
                    <div style={{ width: 240, padding: 20, borderRight: '1px solid var(--border-subtle)', background: 'var(--card-bg-soft)' }}>
                        <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 10, letterSpacing: '0.05em' }}>Required</div>
                        {renderNavTab("vendor-info", "Vendor Info")}

                        <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginTop: 20, marginBottom: 10, letterSpacing: '0.05em' }}>Optional</div>
                        {renderNavTab("contacts", "Contacts")}
                        {renderNavTab("payment-info", "Payment Info")}
                        {renderNavTab("insurance", "Insurance")}
                        {renderNavTab("payment-settings", "Settings")}
                    </div>

                    {/* Form Content */}
                    <div style={{ flex: 1, padding: 30, overflowY: 'auto' }}>

                        {activeTab === "vendor-info" && (
                            <div className="fade-in">
                                <h3 className="text-lg font-bold mb-6">Vendor Information</h3>

                                <div className="field-group">
                                    <label className="field-label">Company Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                                    <input className="input" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Acme Plumbing Co." autoFocus style={{ borderColor: errors.name ? 'var(--danger)' : '' }} />
                                    {errors.name && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 4 }}>{errors.name}</div>}
                                </div>

                                <div className="grid grid-cols-2 gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    <div className="field-group">
                                        <label className="field-label">Language</label>
                                        <select className="select" name="language" value={formData.language} onChange={handleChange}>
                                            <option>English</option>
                                            <option>Spanish</option>
                                        </select>
                                    </div>
                                    <div className="field-group">
                                        <label className="field-label">Memo</label>
                                        <input className="input" name="memo" value={formData.memo} onChange={handleChange} placeholder="Internal notes" />
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label className="field-label">Default Check Memo</label>
                                    <input className="input" name="defaultCheckMemo" value={formData.defaultCheckMemo} onChange={handleChange} placeholder="Appears on payments" />
                                </div>
                            </div>
                        )}

                        {activeTab === "contacts" && (
                            <div className="fade-in">
                                <h3 className="text-lg font-bold mb-6">Contact Details</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    <div className="field-group">
                                        <label className="field-label">Phone</label>
                                        <input className="input" name="phone" value={formData.phone} onChange={handleChange} style={{ borderColor: errors.phone ? 'var(--danger)' : '' }} />
                                        {errors.phone && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 4 }}>{errors.phone}</div>}
                                    </div>
                                    <div className="field-group">
                                        <label className="field-label">Email</label>
                                        <input className="input" name="email" value={formData.email} onChange={handleChange} />
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label className="field-label">Address</label>
                                    <input className="input" name="address" value={formData.address} onChange={handleChange} placeholder="Street address" />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                    <div className="field-group">
                                        <label className="field-label">City</label>
                                        <input className="input" name="city" value={formData.city} onChange={handleChange} />
                                    </div>
                                    <div className="field-group">
                                        <label className="field-label">State</label>
                                        <input className="input" name="state" value={formData.state} onChange={handleChange} />
                                    </div>
                                    <div className="field-group">
                                        <label className="field-label">Zip</label>
                                        <input className="input" name="zip" value={formData.zip} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "payment-info" && (
                            <div className="fade-in">
                                <h3 className="text-lg font-bold mb-6">Tax & Payment</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    <div className="field-group">
                                        <label className="field-label">Tax Identity</label>
                                        <select className="select" name="taxIdentityType" value={formData.taxIdentityType} onChange={handleChange}>
                                            <option value="">Select Type</option>
                                            <option value="EIN">EIN</option>
                                            <option value="SSN">SSN</option>
                                        </select>
                                    </div>
                                    <div className="field-group">
                                        <label className="field-label">Tax ID Number</label>
                                        <input className="input" name="taxId" value={formData.taxId} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "insurance" && (
                            <div className="fade-in">
                                <h3 className="text-lg font-bold mb-6">Insurance Policy</h3>
                                <div className="field-group">
                                    <label className="field-label">Insurance Provider</label>
                                    <input className="input" name="insuranceProvider" value={formData.insuranceProvider} onChange={handleChange} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    <div className="field-group">
                                        <label className="field-label">Policy Number</label>
                                        <input className="input" name="policyNumber" value={formData.policyNumber} onChange={handleChange} />
                                    </div>
                                    <div className="field-group">
                                        <label className="field-label">Expiration</label>
                                        <input type="date" className="input" name="insuranceExpiration" value={formData.insuranceExpiration} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "payment-settings" && (
                            <div className="fade-in">
                                <h3 className="text-lg font-bold mb-6">Payment Preference</h3>
                                <div className="field-group">
                                    <label className="field-label">One payment per bill?</label>
                                    <select className="select" name="onePaymentPerBill" value={formData.onePaymentPerBill} onChange={handleChange}>
                                        <option>No</option>
                                        <option>Yes</option>
                                    </select>
                                </div>
                            </div>
                        )}

                    </div>
                </div>

                {/* Footer */}
                <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', background: 'var(--card-bg)' }}>
                    {errors.submit && <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 10 }}>{errors.submit}</div>}
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                            {loading ? 'Saving...' : 'Create Vendor'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
