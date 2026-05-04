import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

const GREEN = "#0F6E56";
const GREEN_HOVER = "#085041";
const GREEN_LIGHT = "#E1F5EE";

export default function Payment() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // If someone navigates here directly without cart state
  if (!state || !state.vendor || !state.cart) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h3>No order details found.</h3>
          <button style={styles.btn} onClick={() => navigate("/")}>Go Home</button>
        </div>
      </div>
    );
  }

  const { vendor, cart, totalPrice } = state;
  const pnr = localStorage.getItem("userPnr");
  const journeyDataRaw = localStorage.getItem("journeyData");
  let arrivalTime = "Unknown";
  if (journeyDataRaw) {
    try {
      const journey = JSON.parse(journeyDataRaw).data;
      const station = journey.journeyStations.find(s => s.code === vendor.stationCode);
      if (station && station.arrivalTime) {
        arrivalTime = station.arrivalTime;
      } else if (station && station.departureTime) {
        arrivalTime = station.departureTime; // fallback if origin
      }
    } catch (err) {}
  }

  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'success' | 'error' | null
  const [message, setMessage] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("upi");

  // Transform cart object into items array for API
  const itemsArray = Object.keys(cart).map((itemId) => {
    const menuItem = vendor.menu.find(m => m.id === itemId);
    return {
      name: menuItem.name,
      price: menuItem.price,
      qty: cart[itemId]
    };
  });

  const handlePayment = async () => {
    setLoading(true);
    setPaymentStatus(null);
    setMessage("");

    try {
      // 1. Create Order
      const orderRes = await API.post("/api/orders", {
        vendorId: vendor.id,
        vendorName: vendor.name,
        stationCode: vendor.stationCode,
        stationName: vendor.stationName,
        items: itemsArray,
        totalAmount: totalPrice,
        pnr: pnr || "UNKNOWN",
        arrivalTime: arrivalTime
      });

      const orderId = orderRes.data.data.id;

      // 2. Simulate small delay before payment API hits
      await new Promise(r => setTimeout(r, 1500));

      // 3. Process Payment
      const payRes = await API.post("/api/orders/pay", {
        orderId,
        amount: totalPrice
      });

      if (payRes.data.success) {
        setPaymentStatus("success");
        setMessage(`Payment successful! Order ID: ${orderId}. Track it on your journey page.`);
        // Optional: clear cart logic could go here if we used global state
      } else {
        setPaymentStatus("error");
        setMessage(payRes.data.message || "Payment failed.");
      }
    } catch (err) {
      setPaymentStatus("error");
      setMessage(err?.response?.data?.error || "An error occurred during payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; background: #f8fafc; font-family: 'Inter', sans-serif; }
        
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.8s linear infinite; }
        
        .method-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 12px; cursor: pointer; transition: all 0.2s; }
        .method-card.selected { border-color: ${GREEN}; background: ${GREEN_LIGHT}; }
      `}</style>

      <div style={styles.page}>
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
          <h2 style={styles.headerTitle}>Checkout</h2>
          <div style={{ width: 32 }} /> {/* balance flex */}
        </div>

        <div style={styles.container}>
          {/* Order Summary */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Order Summary</h3>
            <div style={styles.card}>
              <p style={{ fontWeight: 600, marginBottom: 12 }}>{vendor.name} ({vendor.stationCode})</p>
              
              {itemsArray.map((item, i) => (
                <div key={i} style={styles.itemRow}>
                  <span style={{ fontSize: 14 }}>{item.qty}x {item.name}</span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>₹{item.price * item.qty}</span>
                </div>
              ))}
              
              <div style={styles.totalRow}>
                <span>Total to Pay</span>
                <span style={{ fontSize: 18 }}>₹{totalPrice}</span>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Payment Method</h3>
            
            <div 
              className={`method-card ${selectedMethod === 'upi' ? 'selected' : ''}`}
              onClick={() => setSelectedMethod('upi')}
            >
              <div style={styles.methodHeader}>
                <span style={styles.methodTitle}>UPI</span>
                {selectedMethod === 'upi' && <span style={styles.radioDot} />}
              </div>
              <p style={styles.methodSub}>Pay via Google Pay, PhonePe, Paytm</p>
            </div>

            <div 
              className={`method-card ${selectedMethod === 'card' ? 'selected' : ''}`}
              onClick={() => setSelectedMethod('card')}
            >
              <div style={styles.methodHeader}>
                <span style={styles.methodTitle}>Credit / Debit Card</span>
                {selectedMethod === 'card' && <span style={styles.radioDot} />}
              </div>
              <p style={styles.methodSub}>Visa, MasterCard, RuPay</p>
            </div>
            
            {/* Fake inputs just for UI if card is selected */}
            {selectedMethod === 'card' && (
              <div style={{ marginTop: -4, marginBottom: 16, padding: "0 12px" }}>
                <input style={styles.fakeInput} placeholder="Card Number" readOnly />
                <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                  <input style={styles.fakeInput} placeholder="MM/YY" readOnly />
                  <input style={styles.fakeInput} placeholder="CVV" readOnly />
                </div>
              </div>
            )}
          </div>

          {/* Status Messages */}
          {paymentStatus === "success" && (
            <div style={styles.successBox}>
              {message}
              <button style={{...styles.btn, marginTop: 12}} onClick={() => navigate("/")}>Go Home</button>
            </div>
          )}

          {paymentStatus === "error" && (
            <div style={styles.errorBox}>
              {message}
            </div>
          )}

          {/* Pay Button */}
          {paymentStatus !== "success" && (
            <button 
              style={{ ...styles.btn, ...(loading ? { opacity: 0.7 } : {}) }}
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <span style={styles.spinner} className="spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                `Pay ₹${totalPrice}`
              )}
            </button>
          )}

        </div>
      </div>
    </>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center" },
  header: {
    width: "100%", padding: "16px 24px", background: "#fff", 
    borderBottom: "1px solid #e2e8f0", display: "flex", 
    alignItems: "center", justifyContent: "space-between",
    position: "sticky", top: 0, zIndex: 10,
  },
  backBtn: {
    background: "none", border: "1px solid #e2e8f0", borderRadius: 8,
    padding: "6px 12px", cursor: "pointer", fontSize: 13, color: "#555",
  },
  headerTitle: { fontSize: 18, fontWeight: 600, color: "#111" },
  
  container: { width: "100%", maxWidth: 600, padding: "24px", flex: 1 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: 600, color: "#111", marginBottom: 12 },
  
  card: { background: "#fff", padding: "20px", borderRadius: 12, border: "1px solid #e2e8f0" },
  itemRow: { display: "flex", justifyContent: "space-between", marginBottom: 8, color: "#444" },
  totalRow: { 
    display: "flex", justifyContent: "space-between", 
    marginTop: 16, paddingTop: 16, borderTop: "1px dashed #cbd5e1",
    fontWeight: 700, color: "#111"
  },

  methodHeader: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  methodTitle: { fontSize: 15, fontWeight: 600, color: "#111" },
  methodSub: { fontSize: 12, color: "#888", marginTop: 4 },
  radioDot: { width: 12, height: 12, borderRadius: "50%", background: GREEN, border: "2px solid #fff", boxShadow: "0 0 0 1px #0F6E56" },
  
  fakeInput: {
    width: "100%", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 6,
    fontSize: 14, background: "#f8fafc", color: "#aaa"
  },

  btn: {
    width: "100%", padding: "14px", background: GREEN, color: "#fff",
    border: "none", borderRadius: 8, fontSize: 16, fontWeight: 600,
    cursor: "pointer", transition: "background 0.2s"
  },
  spinner: {
    width: 18, height: 18, border: "2px solid rgba(255,255,255,0.4)",
    borderTopColor: "#fff", borderRadius: "50%", display: "inline-block"
  },

  successBox: { background: "#dcfce7", color: "#166534", padding: "16px", borderRadius: 8, marginBottom: 20, border: "1px solid #bbf7d0" },
  errorBox: { background: "#fee2e2", color: "#991b1b", padding: "16px", borderRadius: 8, marginBottom: 20, border: "1px solid #fecaca" },
};
