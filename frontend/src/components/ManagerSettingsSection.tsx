import React from "react";

type ManagerSettingsSectionProps = {
  theme: "dark" | "light";
  onChangeTheme: (theme: "dark" | "light") => void;
};

const ManagerSettingsSection: React.FC<ManagerSettingsSectionProps> = ({
  theme,
  onChangeTheme,
}) => {
  return (
    <div className="settings-section">
      {/* Header */}
      <header className="settings-header">
        <div>
          <h2 className="settings-title">Settings</h2>
          <p className="settings-subtitle">
            Fine-tune how Kefiat runs for this property, your team, and your
            notifications.
          </p>
        </div>

        <div className="settings-header-pill">
          <span className="settings-header-dot" />
          <span className="settings-header-text">
            Changes are saved instantly
          </span>
        </div>
      </header>

      {/* Main grid */}
      <section className="settings-grid">
        {/* Property settings */}
        <div className="settings-card">
          <div className="settings-card-inner">
            <h3 className="settings-card-title">Property Defaults</h3>
            <p className="settings-card-desc">
              Configure how maintenance requests behave by default.
            </p>

            <div className="settings-field-group">
              <label className="settings-field-label">
                Default request priority
              </label>
              <div className="settings-chip-row">
                <button
                  type="button"
                  className="settings-chip settings-chip-active"
                >
                  Normal
                </button>
                <button type="button" className="settings-chip">
                  High
                </button>
                <button type="button" className="settings-chip">
                  Low
                </button>
              </div>
              <p className="settings-help-text">
                New tenant requests will start with this priority unless
                changed.
              </p>
            </div>

            <div className="settings-field-group">
              <label className="settings-field-label">
                Working hours (display only)
              </label>
              <div className="settings-inline-inputs">
                <div className="settings-inline-input">
                  <span className="settings-inline-label">Start</span>
                  <input
                    className="input settings-input-compact"
                    type="text"
                    defaultValue="8:00 AM"
                    readOnly
                  />
                </div>
                <div className="settings-inline-input">
                  <span className="settings-inline-label">End</span>
                  <input
                    className="input settings-input-compact"
                    type="text"
                    defaultValue="5:00 PM"
                    readOnly
                  />
                </div>
              </div>
              <p className="settings-help-text">
                Used as a reference when tenants select preferred visit windows.
              </p>
            </div>

            <div className="settings-field-group">
              <label className="settings-field-label">
                Allow tenants to submit after-hours
              </label>
              <div className="settings-toggle-row">
                <button
                  type="button"
                  className="settings-toggle settings-toggle-active"
                >
                  Enabled
                </button>
                <button type="button" className="settings-toggle">
                  Disabled
                </button>
              </div>
              <p className="settings-help-text">
                Requests can still be sent 24/7 – your team will see them in the
                queue next business day.
              </p>
            </div>
          </div>
        </div>

        {/* Notifications / escalations */}
        <div className="settings-card">
          <div className="settings-card-inner">
            <h3 className="settings-card-title">
              Notifications &amp; Escalation
            </h3>
            <p className="settings-card-desc">
              Control how your team is notified about important activity.
            </p>

            <div className="settings-switch-group">
              <div className="settings-switch-row">
                <label className="settings-switch-label">
                  <span>New emergency request</span>
                  <span className="settings-switch-sub">
                    Notify manager + on-call tech immediately
                  </span>
                </label>
                <div className="settings-pill-toggle settings-pill-toggle-on">
                  <span className="settings-pill-knob" />
                  <span className="settings-pill-text">On</span>
                </div>
              </div>

              <div className="settings-switch-row">
                <label className="settings-switch-label">
                  <span>Request goes overdue</span>
                  <span className="settings-switch-sub">
                    Trigger escalation if not completed within SLA
                  </span>
                </label>
                <div className="settings-pill-toggle settings-pill-toggle-on">
                  <span className="settings-pill-knob" />
                  <span className="settings-pill-text">On</span>
                </div>
              </div>

              <div className="settings-switch-row">
                <label className="settings-switch-label">
                  <span>Daily digest</span>
                  <span className="settings-switch-sub">
                    Email summary of open &amp; completed requests
                  </span>
                </label>
                <div className="settings-pill-toggle settings-pill-toggle-off">
                  <span className="settings-pill-knob" />
                  <span className="settings-pill-text">Off</span>
                </div>
              </div>
            </div>

            <div className="settings-field-group">
              <label className="settings-field-label">
                SLA target (emergency)
              </label>
              <div className="settings-inline-inputs">
                <div className="settings-inline-input">
                  <input
                    className="input settings-input-compact"
                    type="text"
                    defaultValue="2"
                    readOnly
                  />
                  <span className="settings-inline-suffix">hours</span>
                </div>
              </div>
              <p className="settings-help-text">
                Used for internal analytics and &quot;overdue&quot; flagging.
              </p>
            </div>
          </div>
        </div>

        {/* Account / appearance */}
        <div className="settings-card settings-card-wide">
          <div className="settings-card-inner">
            <h3 className="settings-card-title">Account &amp; Appearance</h3>
            <p className="settings-card-desc">
              Manage theme, branding, and manager-facing preferences.
            </p>

            <div className="settings-two-column">
              <div className="settings-column">
                <div className="settings-field-group">
                  <label className="settings-field-label">Theme</label>
                  <div className="settings-chip-row">
                    <button
                      type="button"
                      className={`settings-chip ${
                        theme === "dark" ? "settings-chip-active" : ""
                      }`}
                      onClick={() => onChangeTheme("dark")}
                    >
                      <svg
                        width="14"
                        height="14"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                        />
                      </svg>
                      <span>Dark</span>
                    </button>
                    <button
                      type="button"
                      className={`settings-chip ${
                        theme === "light" ? "settings-chip-active" : ""
                      }`}
                      onClick={() => onChangeTheme("light")}
                    >
                      <svg
                        width="14"
                        height="14"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                      </svg>
                      <span>Light</span>
                    </button>
                  </div>
                  <p className="settings-help-text">
                    Kefiat is optimized for dark mode, but you can switch to a
                    lighter version for daytime use.
                  </p>
                </div>

                <div className="settings-field-group">
                  <label className="settings-field-label">Property name</label>
                  <input
                    className="input"
                    type="text"
                    defaultValue="Skyline Apartments"
                    readOnly
                  />
                  <p className="settings-help-text">
                    This name is shown to tenants in their dashboard.
                  </p>
                </div>
              </div>

              <div className="settings-column">
                <div className="settings-field-group">
                  <label className="settings-field-label">
                    Manager contact
                  </label>
                  <input
                    className="input"
                    type="email"
                    defaultValue="manager@skyline-apts.com"
                    readOnly
                  />
                  <p className="settings-help-text">
                    Tenants may see this in automated emails or notifications.
                  </p>
                </div>

                <div className="settings-field-group">
                  <label className="settings-field-label">Security</label>
                  <div className="settings-button-row">
                    <button
                      type="button"
                      className="btn btn-secondary settings-btn-inline"
                    >
                      Reset password
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary settings-btn-inline"
                    >
                      Manage 2FA
                    </button>
                  </div>
                  <p className="settings-help-text">
                    Security settings are managed through your main account
                    portal.
                  </p>
                </div>
              </div>
            </div>

            <div className="settings-footer-note">
              <span className="settings-footer-dot" />
              <span>
                Need something custom? You can always update these later when
                Kefiat settings become fully editable.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ManagerSettingsSection;
