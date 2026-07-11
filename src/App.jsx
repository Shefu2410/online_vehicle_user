import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import axios from "axios";
import checkSession from "./auth/authService";
import Home from "./pages/Home";
import Vehicles from "./pages/Vehicles";
import VehicleDetail from "./pages/VehicleDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";

axios.defaults.withCredentials = true;

function Loader() {
  return (
    <div className="ev-loader">
      <div className="ev-spinner" />
      <p style={{ color: "rgba(255,255,255,.6)", marginTop: 16, fontSize: 15 }}>
        Loading EVDriveX...
      </p>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession()
      .then((r) => setIsAuthenticated(r.isAuth || false))
      .catch(() => setIsAuthenticated(false))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const sharedProps = { isAuthenticated, setIsAuthenticated };
  const Protected = ({ children }) =>
    isAuthenticated ? children : <Navigate to="/login" replace />;
  const GuestOnly = ({ children }) =>
    !isAuthenticated ? children : <Navigate to="/" replace />;

  return (
    <>
      <ToastContainer stacked autoClose={2500} position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home {...sharedProps} />} />
          <Route path="/vehicles" element={<Vehicles {...sharedProps} />} />
          <Route
            path="/vehicle/:id"
            element={<VehicleDetail {...sharedProps} />}
          />
          <Route
            path="/login"
            element={
              <GuestOnly>
                <Login setIsAuthenticated={setIsAuthenticated} />
              </GuestOnly>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnly>
                <Register />
              </GuestOnly>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <GuestOnly>
                <ForgotPassword />
              </GuestOnly>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <Protected>
                <MyBookings {...sharedProps} />
              </Protected>
            }
          />
          <Route
            path="/profile"
            element={
              <Protected>
                <Profile {...sharedProps} />
              </Protected>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}
