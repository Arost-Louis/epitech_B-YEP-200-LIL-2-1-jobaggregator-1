import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css"

import Login from './login.tsx';
import Register from './register.tsx';
import Home from './HomePage.tsx';
import Account from "./account.tsx";
import Landing from "./LandingPage.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
  <Route path="/" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/login" element={<Login />} />
  <Route path="/homepage" element={<Home />} />
  <Route path="/landing" element={<Landing />} />
  <Route path="/account" element={<Account />} />

</Routes>

    </BrowserRouter>
  </StrictMode>
);