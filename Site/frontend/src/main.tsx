import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = sessionStorage.getItem("token");
  return token ? <>{children}</> : <Navigate to="/" replace />;
}


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-[#0d1117]">
        <div className="flex-1 flex flex-col">
          <main>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/landing" element={<Landing />} />
              <Route path="/homepage" element={<PrivateRoute><Home /></PrivateRoute>} />
              <Route path="/account" element={<PrivateRoute><Account /></PrivateRoute>} />
              <Route path="/offer/:id" element={<PrivateRoute><OfferPage /></PrivateRoute>} />
              <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </div>
    </BrowserRouter>
  </StrictMode>
);