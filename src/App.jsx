import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Vendors from "./pages/Vendors";
import Payment from "./pages/Payment";
import VendorDashboard from "./pages/VendorDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/vendor-dashboard" element={<VendorDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;