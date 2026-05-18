import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css"

import Login from './login.tsx'
import Register from './register.tsx'
import Landing from './LandingPage.tsx'
import ForgotPassword from './ForgotPassword.tsx'
import ResetPassword from './ResetPassword.tsx'
import OfferPage from "./OfferPage.tsx";
import Home from "./HomePage.tsx";
import Account from "./Account.tsx";
import Admin from "./AdminPage.tsx";
import Footer from "./components/Footer.tsx";

window.addEventListener("beforeunload", () => {
  const token = sessionStorage.getItem("token");
  if (token) {
    navigator.sendBeacon(
      `${import.meta.env.VITE_BACKEND_URL}/logout`,
      new Blob([JSON.stringify({ token })], { type: "application/json" })
    );
    sessionStorage.removeItem("token");
  }
});

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = sessionStorage.getItem("token");
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-[#0d1117]">
        <div className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/landing" element={<Landing />} />
            <Route path="/homepage" element={<Home />} />
            <Route path="/account" element={<Account />} />
            <Route path="/offer" element={<OfferPage />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Routes>
          <Footer />
        </div>
      </div>
    </BrowserRouter>
  </StrictMode>
);