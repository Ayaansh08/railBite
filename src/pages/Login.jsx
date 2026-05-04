import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const GREEN = "#0F6E56";
const GREEN_HOVER = "#085041";
const GREEN_MID = "#1D9E75";
const GREEN_LIGHT = "#E1F5EE";

// SVG rail icon — replaces emoji
function RailIcon({ size = 22, color = "#fff" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="3" width="16" height="13" rx="2.5" stroke={color} strokeWidth="1.6" />
      <path d="M4 10h16" stroke={color} strokeWidth="1.4" />
      <path d="M9 10V16" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M15 10V16" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M6 19l2.5-3h7L18 19" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7.5" cy="19.5" r="1" fill={color} />
      <circle cx="16.5" cy="19.5" r="1" fill={color} />
      <path d="M4 7h16" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

export default function Login() {
  const [activeTab, setActiveTab] = useState("customer"); // "customer" | "vendor"

  // Customer State
  const [pnr, setPnr] = useState("");
  const [cError, setCError] = useState("");
  const [cLoading, setCLoading] = useState(false);
  const [cSuccess, setCSuccess] = useState(false);

  // Vendor State
  const [vEmail, setVEmail] = useState("");
  const [vPassword, setVPassword] = useState("");
  const [vError, setVError] = useState("");
  const [vLoading, setVLoading] = useState(false);

  const navigate = useNavigate();

  const RECENT_PNR = "4152637890";

  // --- Customer Handlers ---
  const handlePnrInput = (e) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPnr(val);
    setCError("");
  };

  const handleCustomerSubmit = async () => {
    if (!/^\d{10}$/.test(pnr)) {
      setCError("Please enter a valid 10-digit PNR number.");
      return;
    }
    setCLoading(true);
    setCError("");
    try {
      const res = await API.post("/api/v1/pnr/validate", { pnr });
      localStorage.setItem("userPnr", pnr);
      localStorage.setItem("journeyData", JSON.stringify(res.data));
      setCSuccess(true);
      setTimeout(() => navigate("/vendors"), 1000);
    } catch (err) {
      setCError(
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Could not verify PNR. Please try again."
      );
    } finally {
      setCLoading(false);
    }
  };

  const fillRecent = () => {
    setPnr(RECENT_PNR);
    setCError("");
  };

  const formatPnrDisplay = (raw) => {
    if (!raw) return "";
    return raw.replace(/(\d{4})(\d{0,4})(\d{0,2})/, (_, a, b, c) =>
      [a, b, c].filter(Boolean).join(" ")
    );
  };

  // --- Vendor Handlers ---
  const handleVendorSubmit = async () => {
    if (!vEmail || !vPassword) {
      setVError("Please enter email and password.");
      return;
    }
    setVLoading(true);
    setVError("");
    try {
      const res = await API.post("/api/vendors/login", { email: vEmail, password: vPassword });
      localStorage.setItem("vendorData", JSON.stringify(res.data.data));
      setTimeout(() => navigate("/vendor-dashboard"), 1000);
    } catch (err) {
      setVError(
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Invalid credentials. Please try again."
      );
    } finally {
      setVLoading(false);
    }
  };

  const fillDemoVendor = () => {
    setVEmail("v-ndls-1@railbite.com");
    setVPassword("password123");
  };

  const STATIONS = ["NDLS", "AGC", "KURJ", "LKO"];

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; overflow: hidden; }

        @keyframes railPulse {
          0% { left: -80px; }
          100% { left: 100%; }
        }
        .rail-pulse { animation: railPulse 2.8s ease-in-out infinite; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .rail-spinner { animation: spin 0.8s linear infinite; }

        .submit-btn:not(:disabled):hover { background: ${GREEN_HOVER} !important; }
        .submit-btn:not(:disabled):active { transform: scale(0.98); }
        .recent-card:hover { border-color: ${GREEN_MID} !important; }
        .pnr-input:focus { border-color: ${GREEN_MID} !important; box-shadow: 0 0 0 3px rgba(29,158,117,0.12) !important; }
        
        .tab-btn {
          flex: 1; padding: 12px 0; text-align: center; font-size: 14px; font-weight: 600; cursor: pointer;
          border-bottom: 2px solid transparent; color: #888; transition: all 0.2s;
        }
        .tab-btn.active {
          color: ${GREEN}; border-bottom-color: ${GREEN};
        }
      `}</style>

      <div style={styles.page}>

        {/* ── LEFT PANEL ── */}
        <div style={styles.left}>
          <div style={styles.bgCircle1} />
          <div style={styles.bgCircle2} />

          {/* Logo */}
          <div style={styles.logoMark}>
            <div style={styles.logoIconBox}>
              <RailIcon size={20} color="#fff" />
            </div>
            <span style={styles.logoText}>RailBite</span>
          </div>

          {/* Hero */}
          <div style={styles.heroBlock}>
            <h1 style={styles.heroTitle}>Food, delivered<br />at your seat</h1>
            <p style={styles.heroSub}>
              Hot meals from the best station vendors,<br />
              timed perfectly to your train's arrival.
            </p>
          </div>

          {/* Track */}
          <div style={styles.trackSection}>
            <div style={styles.stationRow}>
              {STATIONS.map((s, i) => (
                <div key={s} style={styles.stationGroup}>
                  <div style={styles.stationItem}>
                    <div style={{ ...styles.stationDot, ...(i < 2 ? styles.stationDotActive : {}) }} />
                    <span style={{ ...styles.stationLabel, ...(i < 2 ? styles.stationLabelActive : {}) }}>{s}</span>
                  </div>
                  {i < STATIONS.length - 1 && (
                    <div style={styles.trackConnector} />
                  )}
                </div>
              ))}
            </div>
            <div style={styles.trackBar}>
              <div className="rail-pulse" style={styles.trackPulse} />
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={styles.right}>
          <div style={styles.formCard}>
            
            <div style={{ display: "flex", marginBottom: "24px", borderBottom: "1px solid #e2e8f0" }}>
              <button 
                className={`tab-btn ${activeTab === 'customer' ? 'active' : ''}`}
                onClick={() => setActiveTab('customer')}
                style={{ background: 'none', border: 'none', borderBottom: activeTab === 'customer' ? `2px solid ${GREEN}` : '2px solid transparent', color: activeTab === 'customer' ? GREEN : '#888', cursor: 'pointer' }}
              >
                Customer
              </button>
              <button 
                className={`tab-btn ${activeTab === 'vendor' ? 'active' : ''}`}
                onClick={() => setActiveTab('vendor')}
                style={{ background: 'none', border: 'none', borderBottom: activeTab === 'vendor' ? `2px solid ${GREEN}` : '2px solid transparent', color: activeTab === 'vendor' ? GREEN : '#888', cursor: 'pointer' }}
              >
                Restaurant Partner
              </button>
            </div>

            {activeTab === 'customer' ? (
              <>
                <div style={styles.formHeader}>
                  <h2 style={styles.formTitle}>Enter your PNR</h2>
                  <p style={styles.formSub}>
                    We'll fetch your train details and show vendors at your upcoming stations.
                  </p>
                </div>

                {cSuccess && (
                  <div style={styles.successBadge}>
                    <div style={styles.successDot} />
                    <span style={styles.successText}>PNR verified — loading your journey...</span>
                  </div>
                )}

                <div style={styles.formGroup}>
                  <label style={styles.label}>PNR Number</label>
                  <div style={styles.inputWrap}>
                    <svg style={styles.inputIcon} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="1" y="3" width="14" height="10" rx="1.5" stroke="#aaa" strokeWidth="1.2" />
                      <path d="M4 8h2M7 8h2M10 8h2" stroke="#aaa" strokeWidth="1.2" strokeLinecap="round" />
                      <path d="M4 10.5h3" stroke="#aaa" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <input
                      className="pnr-input"
                      type="text"
                      value={formatPnrDisplay(pnr)}
                      onChange={handlePnrInput}
                      placeholder="e.g. 4152 6378 90"
                      maxLength={12}
                      style={{ ...styles.input, ...(cError ? styles.inputError : {}) }}
                      onKeyDown={(e) => e.key === "Enter" && handleCustomerSubmit()}
                    />
                  </div>
                  {cError
                    ? <p style={styles.errorText}>{cError}</p>
                    : <p style={styles.hintText}>Your 10-digit PNR from your IRCTC booking confirmation.</p>
                  }
                </div>

                <button
                  className="submit-btn"
                  style={{ ...styles.btn, ...(cLoading || pnr.length < 10 ? styles.btnDisabled : {}) }}
                  onClick={handleCustomerSubmit}
                  disabled={cLoading || pnr.length < 10}
                >
                  {cLoading ? (
                    <>
                      <span className="rail-spinner" style={styles.spinner} />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <span>Find my train</span>
                      <span>→</span>
                    </>
                  )}
                </button>

                <div style={styles.divider}>
                  <div style={styles.dividerLine} />
                  <span style={styles.dividerText}>or use a recent booking</span>
                  <div style={styles.dividerLine} />
                </div>

                <div className="recent-card" style={styles.recentCard} onClick={fillRecent}>
                  <div>
                    <div style={styles.recentLabel}>Last used</div>
                    <div style={styles.recentValue}>{formatPnrDisplay(RECENT_PNR)}</div>
                  </div>
                  <span style={styles.recentArrow}>↗</span>
                </div>
              </>
            ) : (
              <>
                <div style={styles.formHeader}>
                  <h2 style={styles.formTitle}>Vendor Login</h2>
                  <p style={styles.formSub}>
                    Manage your incoming orders and status.
                  </p>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Email Address</label>
                  <div style={styles.inputWrap}>
                    <input
                      className="pnr-input"
                      type="email"
                      value={vEmail}
                      onChange={(e) => { setVEmail(e.target.value); setVError(""); }}
                      placeholder="e.g. v-ndls-1@railbite.com"
                      style={{ ...styles.input, ...(vError ? styles.inputError : {}), paddingLeft: 14 }}
                      onKeyDown={(e) => e.key === "Enter" && handleVendorSubmit()}
                    />
                  </div>
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Password</label>
                  <div style={styles.inputWrap}>
                    <input
                      className="pnr-input"
                      type="password"
                      value={vPassword}
                      onChange={(e) => { setVPassword(e.target.value); setVError(""); }}
                      placeholder="••••••••"
                      style={{ ...styles.input, ...(vError ? styles.inputError : {}), paddingLeft: 14 }}
                      onKeyDown={(e) => e.key === "Enter" && handleVendorSubmit()}
                    />
                  </div>
                  {vError && <p style={styles.errorText}>{vError}</p>}
                </div>

                <button
                  className="submit-btn"
                  style={{ ...styles.btn, ...(vLoading || !vEmail || !vPassword ? styles.btnDisabled : {}) }}
                  onClick={handleVendorSubmit}
                  disabled={vLoading || !vEmail || !vPassword}
                >
                  {vLoading ? (
                    <>
                      <span className="rail-spinner" style={styles.spinner} />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <span>Login to Dashboard</span>
                  )}
                </button>

                <div style={styles.divider}>
                  <div style={styles.dividerLine} />
                  <span style={styles.dividerText}>demo account</span>
                  <div style={styles.dividerLine} />
                </div>

                <div className="recent-card" style={styles.recentCard} onClick={fillDemoVendor}>
                  <div>
                    <div style={styles.recentLabel}>Moti Mahal Express (NDLS)</div>
                    <div style={styles.recentValue}>v-ndls-1@railbite.com</div>
                  </div>
                  <span style={styles.recentArrow}>↗</span>
                </div>
              </>
            )}

            <p style={styles.footerNote}>
              By continuing, you agree to our{" "}
              <a href="#" style={styles.link}>terms</a> and{" "}
              <a href="#" style={styles.link}>privacy policy</a>.
            </p>
          </div>
        </div>

      </div>
    </>
  );
}

const styles = {
  page: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    overflow: "hidden",
    fontFamily: "'Inter', system-ui, sans-serif",
  },

  // LEFT
  left: {
    width: "45%",
    flexShrink: 0,
    background: GREEN,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "44px 48px",
    position: "relative",
    overflow: "hidden",
  },
  bgCircle1: {
    position: "absolute", top: -100, right: -100,
    width: 340, height: 340, borderRadius: "50%",
    background: "rgba(255,255,255,0.06)", pointerEvents: "none",
  },
  bgCircle2: {
    position: "absolute", bottom: -70, left: -70,
    width: 240, height: 240, borderRadius: "50%",
    background: "rgba(255,255,255,0.05)", pointerEvents: "none",
  },
  logoMark: {
    display: "flex", alignItems: "center", gap: 10, position: "relative", zIndex: 1,
  },
  logoIconBox: {
    width: 36, height: 36,
    background: "rgba(255,255,255,0.15)",
    borderRadius: 10,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  logoText: {
    fontSize: 19, fontWeight: 600, color: "#fff", letterSpacing: "-0.3px",
  },
  heroBlock: { position: "relative", zIndex: 1 },
  heroTitle: {
    fontSize: 30, fontWeight: 500, color: "#fff",
    lineHeight: 1.3, marginBottom: 14, letterSpacing: "-0.6px",
  },
  heroSub: {
    fontSize: 14, color: "rgba(255,255,255,0.58)", lineHeight: 1.7,
  },

  // Track
  trackSection: { position: "relative", zIndex: 1 },
  stationRow: {
    display: "flex", alignItems: "flex-end", marginBottom: 8,
  },
  stationGroup: {
    display: "flex", alignItems: "flex-end", flex: 1,
  },
  stationItem: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 5, flexShrink: 0,
  },
  stationDot: {
    width: 8, height: 8, borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    border: "1.5px solid rgba(255,255,255,0.35)",
  },
  stationDotActive: { background: "#fff", borderColor: "#fff" },
  stationLabel: {
    fontSize: 10, color: "rgba(255,255,255,0.4)",
    fontWeight: 500, letterSpacing: "0.5px",
  },
  stationLabelActive: { color: "rgba(255,255,255,0.85)" },
  trackConnector: {
    flex: 1, height: 1, background: "rgba(255,255,255,0.15)", marginBottom: 13,
  },
  trackBar: {
    height: 2, background: "rgba(255,255,255,0.1)",
    borderRadius: 1, position: "relative", overflow: "hidden",
  },
  trackPulse: {
    position: "absolute", height: "100%", width: 80,
    background: "rgba(255,255,255,0.45)", borderRadius: 1, top: 0,
  },

  // RIGHT
  right: {
    flex: 1,
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "44px 48px",
    background: "#fff", overflowY: "auto",
  },
  formCard: { width: "100%", maxWidth: 360 },
  formHeader: { marginBottom: 28 },
  formTitle: {
    fontSize: 22, fontWeight: 600, color: "#111",
    marginBottom: 6, letterSpacing: "-0.4px",
  },
  formSub: { fontSize: 14, color: "#666", lineHeight: 1.6 },

  successBadge: {
    display: "flex", alignItems: "center", gap: 8,
    background: GREEN_LIGHT, borderRadius: 8,
    padding: "10px 14px", marginBottom: 20,
  },
  successDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: GREEN_MID, flexShrink: 0,
  },
  successText: { fontSize: 13, color: GREEN_HOVER },

  formGroup: { marginBottom: 20 },
  label: {
    display: "block", fontSize: 11, fontWeight: 600,
    color: "#888", marginBottom: 6,
    letterSpacing: "0.5px", textTransform: "uppercase",
  },
  inputWrap: { position: "relative" },
  inputIcon: {
    position: "absolute", left: 13, top: "50%",
    transform: "translateY(-50%)",
    width: 16, height: 16, pointerEvents: "none",
  },
  input: {
    width: "100%", height: 44,
    border: "1px solid #e2e8f0", borderRadius: 8,
    padding: "0 14px 0 42px",
    fontSize: 15, color: "#111", background: "#fff",
    outline: "none", letterSpacing: "1.5px",
    fontFamily: "monospace",
    transition: "border-color 0.15s, box-shadow 0.15s",
    boxSizing: "border-box",
  },
  inputError: {
    borderColor: "#f87171",
    boxShadow: "0 0 0 3px rgba(248,113,113,0.12)",
  },
  errorText: { fontSize: 12, color: "#ef4444", marginTop: 6 },
  hintText: { fontSize: 11, color: "#aaa", marginTop: 6 },

  btn: {
    width: "100%", height: 44,
    background: GREEN, border: "none", borderRadius: 8,
    color: "#fff", fontSize: 15, fontWeight: 500,
    cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    transition: "background 0.15s, transform 0.1s",
    fontFamily: "inherit",
  },
  btnDisabled: { background: "#9FE1CB", cursor: "not-allowed" },
  spinner: {
    width: 16, height: 16,
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    borderRadius: "50%", display: "inline-block",
  },

  divider: {
    display: "flex", alignItems: "center", gap: 12, margin: "22px 0",
  },
  dividerLine: { flex: 1, height: "0.5px", background: "#e2e8f0" },
  dividerText: { fontSize: 12, color: "#aaa", whiteSpace: "nowrap" },

  recentCard: {
    background: "#f8fafc", borderRadius: 8,
    padding: "12px 14px", cursor: "pointer",
    border: "1px solid #e2e8f0",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    transition: "border-color 0.15s",
  },
  recentLabel: { fontSize: 11, color: "#aaa", marginBottom: 2 },
  recentValue: {
    fontSize: 14, fontWeight: 500, color: "#111",
    letterSpacing: "1.5px", fontFamily: "monospace",
  },
  recentArrow: { fontSize: 13, color: "#aaa" },

  footerNote: {
    marginTop: 22, fontSize: 12, color: "#aaa",
    textAlign: "center", lineHeight: 1.7,
  },
  link: { color: GREEN_MID, textDecoration: "none" },
};