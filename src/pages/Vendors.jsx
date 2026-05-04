import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const GREEN = "#0F6E56";
const GREEN_HOVER = "#085041";
const GREEN_MID = "#1D9E75";
const GREEN_LIGHT = "#E1F5EE";

// ── Small reusable components ─────────────────────────────────────

function VegBadge({ isVeg }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 10, fontWeight: 600, letterSpacing: "0.3px",
      color: isVeg ? "#166534" : "#991b1b",
      background: isVeg ? "#dcfce7" : "#fee2e2",
      padding: "2px 7px", borderRadius: 4,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: isVeg ? "#16a34a" : "#dc2626",
        flexShrink: 0,
      }} />
      {isVeg ? "VEG" : "NON-VEG"}
    </span>
  );
}

function StarRating({ rating }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill={GREEN_MID}>
        <path d="M6 1l1.3 2.6L10 4l-2 1.9.5 2.7L6 7.3 3.5 8.6l.5-2.7L2 4l2.7-.4z" />
      </svg>
      <span style={{ fontSize: 13, fontWeight: 600, color: "#111" }}>{rating}</span>
    </span>
  );
}

function Tag({ label }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 500,
      background: "#f1f5f9", color: "#475569",
      padding: "3px 8px", borderRadius: 20,
      border: "1px solid #e2e8f0",
    }}>{label}</span>
  );
}

// ── Menu Modal ────────────────────────────────────────────────────

function MenuModal({ vendor, onClose }) {
  const [cart, setCart] = useState({});
  const navigate = useNavigate();

  const add = (item) => setCart(c => ({ ...c, [item.id]: (c[item.id] || 0) + 1 }));
  const remove = (item) => setCart(c => {
    const next = { ...c };
    if (next[item.id] > 1) next[item.id]--;
    else delete next[item.id];
    return next;
  });

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = vendor.menu.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);

  return (
    <div style={mStyles.overlay} onClick={onClose}>
      <div style={mStyles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={mStyles.header}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <h3 style={mStyles.vendorName}>{vendor.name}</h3>
              <VegBadge isVeg={vendor.isVeg} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <StarRating rating={vendor.rating} />
              <span style={mStyles.metaText}>·</span>
              <span style={mStyles.metaText}>{vendor.stationName}</span>
              <span style={mStyles.metaText}>·</span>
              <span style={mStyles.metaText}>{vendor.deliveryTime}</span>
            </div>
          </div>
          <button style={mStyles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Menu */}
        <div style={mStyles.menuList}>
          {vendor.menu.map(item => (
            <div key={item.id} style={mStyles.menuItem}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                  <span style={mStyles.itemName}>{item.name}</span>
                  {item.popular && (
                    <span style={mStyles.popularBadge}>Popular</span>
                  )}
                </div>
                <span style={mStyles.itemPrice}>₹{item.price}</span>
              </div>
              <div style={mStyles.qtyControl}>
                {cart[item.id] ? (
                  <>
                    <button style={mStyles.qtyBtn} onClick={() => remove(item)}>−</button>
                    <span style={mStyles.qtyNum}>{cart[item.id]}</span>
                    <button style={{ ...mStyles.qtyBtn, ...mStyles.qtyBtnAdd }} onClick={() => add(item)}>+</button>
                  </>
                ) : (
                  <button style={mStyles.addBtn} onClick={() => add(item)}>ADD</button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Cart footer */}
        {totalItems > 0 && (
          <div style={mStyles.cartBar}>
            <span style={mStyles.cartCount}>{totalItems} item{totalItems > 1 ? "s" : ""}</span>
            <span style={mStyles.cartTotal}>₹{totalPrice}</span>
            <button 
              style={mStyles.cartBtn}
              onClick={() => navigate("/payment", { state: { vendor, cart, totalPrice } })}
            >
              Place Order →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CustomerOrdersModal({ pnr, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/api/orders/customer/${pnr}`)
      .then(res => setOrders(res.data.data.reverse()))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [pnr]);

  return (
    <div style={mStyles.overlay} onClick={onClose}>
      <div style={{...mStyles.modal, minHeight: '50vh', display: 'flex', flexDirection: 'column'}} onClick={e => e.stopPropagation()}>
        <div style={mStyles.header}>
          <h3 style={mStyles.vendorName}>My Orders (PNR: {pnr})</h3>
          <button style={mStyles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div style={{...mStyles.menuList, padding: '20px'}}>
          {loading ? <p style={{color: '#888'}}>Loading orders...</p> : orders.length === 0 ? <p style={{color: '#888'}}>No orders found.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(o => (
                <div key={o.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600 }}>{o.vendorName} ({o.stationCode})</span>
                    <span style={{ fontSize: 12, fontWeight: 600, background: '#f1f5f9', padding: '2px 8px', borderRadius: 12 }}>{o.status}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#555', marginBottom: 8 }}>
                    {o.items.map((item, i) => <div key={i}>{item.qty}x {item.name}</div>)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                    <span style={{ fontSize: 12, color: '#888' }}>Order ID: {o.id}</span>
                    <span style={{ fontWeight: 600 }}>₹{o.totalAmount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const mStyles = {
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex", alignItems: "flex-end", justifyContent: "center",
    zIndex: 1000,
  },
  modal: {
  background: "#fff", borderRadius: "16px 16px 0 0",
  width: "100%",
  maxWidth: 720,   // 👈 better desktop feel
  },
  header: {
    padding: "20px 20px 16px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    flexShrink: 0,
  },
  vendorName: { fontSize: 17, fontWeight: 600, color: "#111" },
  metaText: { fontSize: 12, color: "#888" },
  closeBtn: {
    background: "#f8fafc", border: "1px solid #e2e8f0",
    borderRadius: 8, width: 32, height: 32,
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", fontSize: 14, color: "#666",
    flexShrink: 0,
  },
  menuList: { overflowY: "auto", flex: 1, padding: "4px 0" },
  menuItem: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "14px 20px",
    borderBottom: "1px solid #f8fafc",
  },
  itemName: { fontSize: 14, color: "#111", fontWeight: 500 },
  itemPrice: { fontSize: 13, color: "#555", marginTop: 2, display: "block" },
  popularBadge: {
    fontSize: 9, fontWeight: 600, letterSpacing: "0.3px",
    background: "#fef3c7", color: "#92400e",
    padding: "2px 6px", borderRadius: 4,
  },
  qtyControl: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  qtyBtn: {
    width: 28, height: 28, border: `1px solid ${GREEN_MID}`,
    borderRadius: 6, background: "#fff",
    color: GREEN, fontSize: 16, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 600,
  },
  qtyBtnAdd: { background: GREEN, color: "#fff" },
  qtyNum: { fontSize: 14, fontWeight: 600, color: "#111", minWidth: 18, textAlign: "center" },
  addBtn: {
    padding: "6px 14px", background: "#fff",
    border: `1px solid ${GREEN_MID}`, borderRadius: 6,
    color: GREEN, fontSize: 12, fontWeight: 700,
    cursor: "pointer", letterSpacing: "0.5px",
  },
  cartBar: {
    padding: "14px 20px",
    background: GREEN,
    display: "flex", alignItems: "center", gap: 12,
    flexShrink: 0,
  },
  cartCount: { fontSize: 13, color: "rgba(255,255,255,0.8)", flex: 1 },
  cartTotal: { fontSize: 15, fontWeight: 700, color: "#fff" },
  cartBtn: {
    background: "#fff", color: GREEN,
    border: "none", borderRadius: 8,
    padding: "8px 16px", fontSize: 13, fontWeight: 700,
    cursor: "pointer",
  },
};

// ── Vendor Card ───────────────────────────────────────────────────

function VendorCard({ vendor, onSelect }) {
  return (
    <div style={cStyles.card} onClick={() => onSelect(vendor)}>
      {/* Color band */}
      <div style={{ ...cStyles.band, background: getBandColor(vendor.category) }} />

      <div style={cStyles.body}>
        <div style={cStyles.topRow}>
          <div style={cStyles.iconBox}>
            <span style={{ fontSize: 22 }}>{getCategoryEmoji(vendor.category)}</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
              <h3 style={cStyles.name}>{vendor.name}</h3>
              <VegBadge isVeg={vendor.isVeg} />
            </div>
            <p style={cStyles.category}>{vendor.category}</p>
          </div>
        </div>

        <div style={cStyles.tags}>
          {vendor.tags.map(t => <Tag key={t} label={t} />)}
        </div>

        <div style={cStyles.footer}>
          <StarRating rating={vendor.rating} />
          <span style={cStyles.dot}>·</span>
          <span style={cStyles.metaInfo}>{vendor.deliveryTime}</span>
          <span style={cStyles.dot}>·</span>
          <span style={cStyles.metaInfo}>{vendor.stationName}</span>
          <button style={cStyles.menuBtn}>View Menu</button>
        </div>
      </div>
    </div>
  );
}

const cStyles = {
  card: {
    background: "#fff", borderRadius: 12,
    border: "1px solid #e2e8f0",
    overflow: "hidden", cursor: "pointer",
    transition: "box-shadow 0.15s, transform 0.15s",
    position: "relative",
  },
  band: { height: 4 },
  body: { padding: "16px 16px 14px" },
  topRow: { display: "flex", gap: 12, marginBottom: 10 },
  iconBox: {
    width: 44, height: 44, flexShrink: 0,
    background: "#f8fafc", borderRadius: 10,
    display: "flex", alignItems: "center", justifyContent: "center",
    border: "1px solid #f1f5f9",
  },
  name: { fontSize: 14, fontWeight: 600, color: "#111", lineHeight: 1.3 },
  category: { fontSize: 12, color: "#888", marginTop: 2 },
  tags: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 },
  footer: {
    display: "flex", alignItems: "center", gap: 6,
    borderTop: "1px solid #f8fafc", paddingTop: 10,
  },
  dot: { color: "#ccc", fontSize: 12 },
  metaInfo: { fontSize: 12, color: "#888" },
  menuBtn: {
    marginLeft: "auto",
    padding: "5px 12px",
    background: GREEN_LIGHT, color: GREEN,
    border: `1px solid #9FE1CB`,
    borderRadius: 6, fontSize: 12, fontWeight: 600,
    cursor: "pointer",
  },
};

// helpers
function getBandColor(category) {
  const map = {
    "North Indian": "#f97316",
    "Snacks & Street Food": "#eab308",
    "Thali & Meals": "#22c55e",
    "Awadhi": "#a855f7",
    "Beverages & Snacks": "#06b6d4",
    "Bengali": "#ec4899",
    "Bihari Thali": "#f59e0b",
    "Mumbai Street": "#3b82f6",
    "Gujarati Snacks": "#10b981",
  };
  return map[category] || GREEN;
}
function getCategoryEmoji(category) {
  const map = {
    "North Indian": "🍛", "Snacks & Street Food": "🥙",
    "Thali & Meals": "🍱", "Awadhi": "🍢",
    "Beverages & Snacks": "☕", "Bengali": "🐟",
    "Bihari Thali": "🌽", "Mumbai Street": "🥪",
    "Gujarati Snacks": "🧆",
  };
  return map[category] || "🍽️";
}

// ── Main Page ─────────────────────────────────────────────────────

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStation, setSelectedStation] = useState("ALL");
  const [activeVendor, setActiveVendor] = useState(null);
  const [showOrders, setShowOrders] = useState(false);
  const [filterVeg, setFilterVeg] = useState(false);
  const navigate = useNavigate();

  const journey = (() => {
    try { return JSON.parse(localStorage.getItem("journeyData"))?.data || null; }
    catch { return null; }
  })();

  const pnr = localStorage.getItem("userPnr");

  useEffect(() => {
    if (!pnr || !journey) { navigate("/"); return; }

    const codes = journey.journeyStations.map(s => s.code).join(",");
    API.get(`/api/vendors/by-stations?codes=${codes}`)
      .then(res => setVendors(res.data.data))
      .catch(() => setError("Could not load vendors. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const stations = journey
    ? [{ code: "ALL", name: "All Stations" }, ...journey.journeyStations.map(s => ({ code: s.code, name: s.name }))]
    : [];

  const filtered = vendors.filter(v => {
    const stationMatch = selectedStation === "ALL" || v.stationCode === selectedStation;
    const vegMatch = !filterVeg || v.isVeg;
    return stationMatch && vegMatch;
  });

  const currentStation = journey?.journeyStations?.[0];
  const nextStation = journey?.journeyStations?.[1];

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; max-width: none; border: none; text-align: left; }
        .vendor-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); transform: translateY(-1px); }
        .station-tab:hover { border-color: ${GREEN_MID} !important; color: ${GREEN} !important; }
        .veg-toggle:hover { border-color: #16a34a !important; }
      `}</style>

      <div style={pStyles.page}>

        {/* ── TOP BAR ── */}
        <div style={pStyles.topBar}>
          <div style={pStyles.topBarInner}>
            <div style={pStyles.logoRow}>
              <button style={pStyles.backBtn} onClick={() => navigate("/")}>←</button>
              <span style={pStyles.logoText}>RailBite</span>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              {journey && (
                <div style={pStyles.journeyChip}>
                  <span style={pStyles.trainName}>{journey.trainName}</span>
                  <span style={pStyles.chipDot}>·</span>
                  <span style={pStyles.pnrText}>PNR {pnr}</span>
                  <span style={pStyles.chipDot}>·</span>
                  <span style={pStyles.routeText}>{journey.from.code} → {journey.to.code}</span>
                </div>
              )}
              <button 
                style={{ background: "#fff", border: `1px solid ${GREEN}`, borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13, fontWeight: 600, color: GREEN }}
                onClick={() => setShowOrders(true)}
              >
                My Orders
              </button>
            </div>
          </div>
        </div>

        {/* ── TRACKING BANNER ── */}
        {journey && currentStation && nextStation && (
          <div style={{ background: "#e0f2fe", borderBottom: "1px solid #bae6fd", padding: "10px clamp(16px, 4vw, 40px)", display: "flex", gap: "24px", fontSize: "13px", color: "#0369a1", alignItems: "center" }}>
             <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
               <span style={{ width: 8, height: 8, background: "#0284c7", borderRadius: "50%" }}></span>
               <strong>Current:</strong> {currentStation.name} (Dep: {currentStation.departureTime})
             </div>
             <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
               <span style={{ width: 8, height: 8, border: "2px solid #0284c7", borderRadius: "50%" }}></span>
               <strong>Next:</strong> {nextStation.name} (Arr: {nextStation.arrivalTime})
             </div>
          </div>
        )}

        {/* ── STATION TABS ── */}
        <div style={pStyles.stationBar}>
          <div style={pStyles.stationScroll}>
            {stations.map(s => (
              <button
                key={s.code}
                className="station-tab"
                style={{
                  ...pStyles.stationTab,
                  ...(selectedStation === s.code ? pStyles.stationTabActive : {}),
                }}
                onClick={() => setSelectedStation(s.code)}
              >
                {s.name}
              </button>
            ))}

            <button
              className="veg-toggle"
              style={{
                ...pStyles.vegToggle,
                ...(filterVeg ? pStyles.vegToggleActive : {}),
              }}
              onClick={() => setFilterVeg(v => !v)}
            >
              <span style={{
                width: 8, height: 8, borderRadius: "50%",
                background: filterVeg ? "#16a34a" : "#ccc", flexShrink: 0,
              }} />
              Veg only
            </button>
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div style={pStyles.content}>
          {loading ? (
            <div style={pStyles.centered}>
              <div style={pStyles.spinner} className="spin" />
              <p style={pStyles.loadingText}>Finding vendors on your route...</p>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } } .spin { animation: spin 0.9s linear infinite; }`}</style>
            </div>
          ) : error ? (
            <div style={pStyles.centered}>
              <p style={{ color: "#ef4444", fontSize: 14 }}>{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={pStyles.centered}>
              <p style={pStyles.emptyText}>No vendors found for this station.</p>
            </div>
          ) : (
            <>
              <p style={pStyles.resultCount}>
                {filtered.length} vendor{filtered.length !== 1 ? "s" : ""} available
                {selectedStation !== "ALL" ? ` at ${selectedStation}` : " on your route"}
              </p>
              <div style={pStyles.grid}>
                {filtered.map(v => (
                  <div key={v.id} className="vendor-card">
                    <VendorCard vendor={v} onSelect={setActiveVendor} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {activeVendor && (
        <MenuModal vendor={activeVendor} onClose={() => setActiveVendor(null)} />
      )}
      
      {showOrders && (
        <CustomerOrdersModal pnr={pnr} onClose={() => setShowOrders(false)} />
      )}
    </>
  );
}

const pStyles = {
  page: {
    minHeight: "100vh", background: "#f8fafc",
    fontFamily: "'Inter', system-ui, sans-serif",
    display: "flex", flexDirection: "column",
  },

  topBar: {
    background: "#fff", borderBottom: "1px solid #e2e8f0",
    position: "sticky", top: 0, zIndex: 100,
  },

  // ✅ FULL WIDTH
  topBarInner: {
    width: "100%",
    padding: "12px clamp(16px, 4vw, 40px)",
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16,
  },

  logoRow: { display: "flex", alignItems: "center", gap: 10 },

  backBtn: {
    background: "none", border: "1px solid #e2e8f0",
    borderRadius: 8, width: 32, height: 32,
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", color: "#555", fontSize: 16,
  },

  logoText: { fontSize: 17, fontWeight: 700, color: GREEN, letterSpacing: "-0.3px" },

  journeyChip: {
    display: "flex", alignItems: "center", gap: 6,
    background: GREEN_LIGHT, padding: "6px 12px",
    borderRadius: 20, border: `1px solid #9FE1CB`,
  },

  trainName: { fontSize: 12, fontWeight: 600, color: GREEN_HOVER },
  chipDot: { color: "#9FE1CB", fontSize: 12 },
  pnrText: { fontSize: 11, color: "#555", fontFamily: "monospace" },
  routeText: { fontSize: 12, fontWeight: 500, color: "#555" },

  stationBar: {
    background: "#fff", borderBottom: "1px solid #f1f5f9",
    position: "sticky", top: 57, zIndex: 99,
  },

  // ✅ FULL WIDTH
  stationScroll: {
    width: "100%",
    padding: "10px clamp(16px, 4vw, 40px)",
    display: "flex", gap: 8, overflowX: "auto",
    scrollbarWidth: "none",
  },

  stationTab: {
    padding: "6px 14px", borderRadius: 20,
    border: "1px solid #e2e8f0",
    background: "#fff", color: "#555",
    fontSize: 12, fontWeight: 500,
    cursor: "pointer", whiteSpace: "nowrap",
    transition: "all 0.15s",
  },

  stationTabActive: {
    background: GREEN, color: "#fff",
    borderColor: GREEN,
  },

  vegToggle: {
    padding: "6px 14px", borderRadius: 20,
    border: "1px solid #e2e8f0",
    background: "#fff", color: "#555",
    fontSize: 12, fontWeight: 500,
    cursor: "pointer", whiteSpace: "nowrap",
    display: "flex", alignItems: "center", gap: 6,
    transition: "all 0.15s", marginLeft: "auto",
  },

  vegToggleActive: {
    background: "#dcfce7", color: "#166534",
    borderColor: "#86efac",
  },

  // ✅ FULL WIDTH CONTENT
  content: {
    width: "100%",
    padding: "20px clamp(16px, 4vw, 40px) 40px",
    flex: 1,
  },

  resultCount: {
    fontSize: 12, color: "#888", marginBottom: 16,
  },

  // ✅ BETTER GRID
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: 20,
  },

  centered: {
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    minHeight: 300, gap: 12,
  },

  spinner: {
    width: 32, height: 32,
    border: "3px solid #e2e8f0",
    borderTopColor: GREEN,
    borderRadius: "50%",
  },

  loadingText: { fontSize: 14, color: "#888" },
  emptyText: { fontSize: 14, color: "#aaa" },
};