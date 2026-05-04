import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const GREEN = "#0F6E56";

export default function VendorDashboard() {
  const navigate = useNavigate();
  const [vendorData, setVendorData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Auth check
    const stored = localStorage.getItem("vendorData");
    if (!stored) {
      navigate("/");
      return;
    }
    const data = JSON.parse(stored);
    setVendorData(data);
    fetchOrders(data.id);
  }, [navigate]);

  const fetchOrders = async (vendorId) => {
    try {
      const res = await API.get(`/api/orders/vendor/${vendorId}`);
      setOrders(res.data.data.reverse()); // latest first
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await API.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      alert(err?.response?.data?.error || "Failed to update status");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("vendorData");
    navigate("/");
  };

  if (!vendorData) return null;

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; background: #f1f5f9; font-family: 'Inter', sans-serif; text-align: left; }
        
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
        .badge-Paid { background: #dbeafe; color: #1e40af; }
        .badge-Accepted { background: #fef3c7; color: #92400e; }
        .badge-Preparing { background: #ffedd5; color: #c2410c; }
        .badge-Out { background: #e0e7ff; color: #3730a3; }
        .badge-Delivered { background: #dcfce7; color: #166534; }
        .badge-Rejected, .badge-Failed { background: #fee2e2; color: #991b1b; }
        
        .action-btn { padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; transition: opacity 0.2s; }
        .action-btn:hover { opacity: 0.9; }
      `}</style>

      <div style={styles.page}>
        
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>{vendorData.name} Dashboard</h1>
            <p style={styles.subtitle}>{vendorData.stationName} ({vendorData.stationCode})</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button style={styles.refreshBtn} onClick={() => fetchOrders(vendorData.id)}>↻ Refresh</button>
            <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* Content */}
        <div style={styles.content}>
          {loading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No orders yet.</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {orders.map(order => (
                <div key={order.id} style={styles.card}>
                  
                  <div style={styles.cardHeader}>
                    <div>
                      <h3 style={styles.orderId}>{order.id}</h3>
                      <p style={styles.pnrText}>PNR: {order.pnr}</p>
                      {order.arrivalTime && order.arrivalTime !== "Unknown" && (
                        <p style={{ fontSize: 12, color: "#16a34a", fontWeight: 600, marginTop: 4 }}>
                          Train arriving at: {order.arrivalTime}
                        </p>
                      )}
                    </div>
                    <span className={`badge badge-${order.status.split(' ')[0]}`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div style={styles.itemsList}>
                    {order.items.map((item, i) => (
                      <div key={i} style={styles.itemRow}>
                        <span>{item.qty}x {item.name}</span>
                      </div>
                    ))}
                  </div>

                  <div style={styles.totalRow}>
                    <span>Total Amount</span>
                    <span style={{ fontWeight: 700 }}>₹{order.totalAmount}</span>
                  </div>

                  {/* Vendor Actions */}
                  <div style={styles.actionsBox}>
                    {order.status === "Paid" && (
                      <>
                        <button className="action-btn" style={{ background: GREEN, color: '#fff' }} onClick={() => updateOrderStatus(order.id, "Accepted")}>Accept Order</button>
                        <button className="action-btn" style={{ background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }} onClick={() => updateOrderStatus(order.id, "Rejected")}>Reject</button>
                      </>
                    )}
                    {order.status === "Accepted" && (
                      <button className="action-btn" style={{ background: '#f59e0b', color: '#fff' }} onClick={() => updateOrderStatus(order.id, "Preparing")}>Start Preparing</button>
                    )}
                    {order.status === "Preparing" && (
                      <button className="action-btn" style={{ background: '#3b82f6', color: '#fff' }} onClick={() => updateOrderStatus(order.id, "Out for Delivery")}>Mark Out for Delivery</button>
                    )}
                    {order.status === "Out for Delivery" && (
                      <button className="action-btn" style={{ background: '#10b981', color: '#fff' }} onClick={() => updateOrderStatus(order.id, "Delivered")}>Mark Delivered</button>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column" },
  header: {
    background: "#fff", padding: "20px 40px", borderBottom: "1px solid #e2e8f0",
    display: "flex", justifyContent: "space-between", alignItems: "center",
    position: "sticky", top: 0, zIndex: 10,
  },
  title: { fontSize: 20, fontWeight: 700, color: "#111" },
  subtitle: { fontSize: 13, color: "#666", marginTop: 4 },
  
  refreshBtn: { background: "#f8fafc", border: "1px solid #cbd5e1", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500, color: "#333" },
  logoutBtn: { background: "#fee2e2", border: "1px solid #fecaca", padding: "8px 16px", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#991b1b" },
  
  content: { padding: "30px 40px", flex: 1 },
  emptyState: { padding: "40px", textAlign: "center", color: "#888", background: "#fff", borderRadius: 12, border: "1px dashed #cbd5e1" },
  
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 },
  
  card: { background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "20px", display: "flex", flexDirection: "column" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  orderId: { fontSize: 16, fontWeight: 700, color: "#111" },
  pnrText: { fontSize: 12, color: "#666", marginTop: 2, fontFamily: "monospace" },
  
  itemsList: { background: "#f8fafc", padding: "12px", borderRadius: 8, marginBottom: 16, flex: 1 },
  itemRow: { fontSize: 13, color: "#333", marginBottom: 4 },
  
  totalRow: { display: "flex", justifyContent: "space-between", fontSize: 14, color: "#111", borderTop: "1px solid #e2e8f0", paddingTop: 16, marginBottom: 16 },
  
  actionsBox: { display: "flex", gap: 8, borderTop: "1px solid #f1f5f9", paddingTop: 16 }
};
