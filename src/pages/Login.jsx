import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { login } from "../services/api";

export default function Login({ setIsAuthenticated }) {
  const [data, setData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(data);
      if (res.data.success) {
        if (res.data.userData?.session?.role === "Admin") {
          toast.error("Admin accounts must use the Admin Panel.");
          return;
        }
        setIsAuthenticated(true);
        toast.success("Welcome back! Let's ride! 🚗");
        navigate("/");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed!");
    } finally {
      setLoading(false); }
  };

  return (
    <div className="ev-auth-page">
      <div className="ev-auth-card">
        <div className="ev-auth-logo">
          <img src="/images/ev-logo-04.png" alt="EVDriveX" onError={(e) => { e.target.style.display = "none"; }} />
        </div>
        <h2 className="text-center mb-1">Welcome Back! 👋</h2>
        <p className="text-center mb-4" style={{ color: "var(--grey)" }}>
          Sign in to your EVDriveX account
        </p>

        <form onSubmit={handleSubmit}>
          <div className="ev-form-group">
            <label><i className="fa fa-envelope-o me-1" />Email Address</label>
            <input className="ev-input" type="email" placeholder="you@example.com"
              value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} required />
          </div>
          <div className="ev-form-group">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label style={{ marginBottom: 0 }}><i className="fa fa-lock me-1" />Password</label>
              <Link to="/forgot-password" style={{ fontSize: "12px", color: "var(--green)", fontWeight: 600 }}>Forgot?</Link>
            </div>
            <div style={{ position: "relative" }}>
              <input className="ev-input" type={showPass ? "text" : "password"} placeholder="••••••••"
                value={data.password} onChange={(e) => setData({ ...data, password: e.target.value })}
                required style={{ paddingRight: "44px" }} />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--grey)", cursor: "pointer", fontSize: "16px" }}>
                <i className={`fa ${showPass ? "fa-eye-slash" : "fa-eye"}`} />
              </button>
            </div>
          </div>

          <button type="submit" className="btn-ev w-100 mt-2" disabled={loading}
            style={{ justifyContent: "center", display: "flex", alignItems: "center", gap: 8 }}>
            {loading ? <><i className="fa fa-spinner fa-spin" />Signing in...</> : <><i className="fa fa-sign-in" />Sign In</>}
          </button>
        </form>

        <div className="text-center mt-4">
          <p style={{ color: "var(--grey)", fontSize: "14px" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "var(--green)", fontWeight: 700 }}>Create Account</Link>
          </p>
          <Link to="/" style={{ fontSize: "13px", color: "var(--grey)" }}>
            <i className="fa fa-arrow-left me-1" />Back to Home
          </Link>
        </div>

        {/* Features reminder */}
        <div style={{ background: "var(--light-green)", borderRadius: "10px", padding: "14px", marginTop: "20px" }}>
          {["Browse 200+ electric vehicles", "Instant booking & secure payment", "Real-time availability tracking"].map((t, i) => (
            <p key={i} style={{ fontSize: "12px", color: "var(--green-dark)", marginBottom: i < 2 ? "4px" : 0 }}>
              <i className="fa fa-check me-2" />{t}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
