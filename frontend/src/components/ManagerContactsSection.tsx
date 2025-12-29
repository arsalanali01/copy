import React from "react";

type Contact = {
  id: number;
  name: string;
  role: string;
  phone: string;
  email: string;
  unit: string; // Apt # / Location
  createdAt: string; // ISO string
};

type ContactFormState = {
  name: string;
  role: string;
  phone: string;
  email: string;
  unit: string;
};

type ManagerContactsSectionProps = {
  contacts: Contact[];
  contactForm: ContactFormState;
  setContactForm: React.Dispatch<React.SetStateAction<ContactFormState>>;
  contactError: string | null;
  handleAddContact: (e: React.FormEvent) => void;
  formatDateOnly: (value: string) => string;
  // 🔹 NEW: optional delete handler
  onRemoveContact?: (id: number) => void;
};

const ManagerContactsSection: React.FC<ManagerContactsSectionProps> = ({
  contacts,
  contactForm,
  setContactForm,
  contactError,
  handleAddContact,
  formatDateOnly,
  onRemoveContact,
}) => {
  return (
    <section className="card">
      <h2
        style={{
          fontSize: 18,
          marginTop: 0,
          marginBottom: 12,
          fontWeight: 600,
        }}
      >
        Contacts
      </h2>

      {/* Add Contact Form */}
      <form
        onSubmit={handleAddContact}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "flex-end",
          marginBottom: 12,
        }}
      >
        <div style={{ minWidth: 160, flex: "1 1 160px" }}>
          <label className="field-label">Name</label>
          <input
            className="input"
            type="text"
            value={contactForm.name}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
            placeholder="Contact name"
          />
        </div>

        <div style={{ minWidth: 160, flex: "1 1 160px" }}>
          <label className="field-label">Role / Company</label>
          <input
            className="input"
            type="text"
            value={contactForm.role}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                role: e.target.value,
              }))
            }
            placeholder="e.g. Maintenance Tech, Vendor"
          />
        </div>

        <div style={{ minWidth: 140, flex: "1 1 140px" }}>
          <label className="field-label">Phone</label>
          <input
            className="input"
            type="text"
            value={contactForm.phone}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                phone: e.target.value,
              }))
            }
            placeholder="(555) 000-0000"
          />
        </div>

        <div style={{ minWidth: 200, flex: "1 1 200px" }}>
          <label className="field-label">Email</label>
          <input
            className="input"
            type="email"
            value={contactForm.email}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                email: e.target.value,
              }))
            }
            placeholder="name@example.com"
          />
        </div>

        <div style={{ minWidth: 120, flex: "0 0 120px" }}>
          <label className="field-label">Apt # / Location</label>
          <input
            className="input"
            type="text"
            value={contactForm.unit}
            onChange={(e) =>
              setContactForm((prev) => ({
                ...prev,
                unit: e.target.value,
              }))
            }
            placeholder="e.g. 304, Office"
          />
        </div>

        <div style={{ flex: "0 0 auto" }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ fontSize: 13, paddingInline: 14, marginTop: 4 }}
          >
            Add Contact
          </button>
        </div>
      </form>

      {contactError && (
        <p className="text-error" style={{ marginBottom: 12 }}>
          {contactError}
        </p>
      )}

      {/* Contacts Table */}
      {contacts.length === 0 ? (
        <p className="text-muted" style={{ fontSize: 13 }}>
          No contacts yet. Add your first contact above.
        </p>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Role / Company</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Apt # / Location</th>
                <th>Date Created</th>
                {/* 🔹 Extra column for delete icon */}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="table-row">
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.role}</td>
                  <td>{c.phone}</td>
                  <td>{c.email}</td>
                  <td>{c.unit}</td>
                  <td>{formatDateOnly(c.createdAt)}</td>
                  <td>
                    {onRemoveContact && (
                      <button
                        type="button"
                        onClick={() => onRemoveContact(c.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#ef4444", // standard red-500
                          cursor: "pointer",
                          fontSize: 16,
                          fontWeight: "bold",
                          lineHeight: 1,
                          padding: "4px 8px",
                        }}
                        aria-label="Remove contact"
                        title="Delete Contact"
                      >
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default ManagerContactsSection;
