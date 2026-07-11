import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { signup } from "../services/api";

export default function Register() {
  const [data, setData] = useState({ name: "", email: "", mobile_no: "", address: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signup(data);
      if (res.data.success) {
        toast.success("Account created! Welcome to EVDriveX 🎉");
        navigate("/login");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed!");
    } finally { setLoading(false); }
  };

  return (
    <div className="ev-auth-page">
      <div className="ev-auth-card" style={{ maxWidth: "520px" }}>
        <div className="ev-auth-logo">
          <img src="/images/ev-logo-04.png" alt="EVDriveX" onError={(e) => { e.target.style.display = "none"; }} />
        </div>
        <h2 className="text-center mb-1">Create Account ⚡</h2>
        <p className="text-center mb-4" style={{ color: "var(--grey)" }}>Join thousands of EV riders today</p>

        <form onSubmit={handleSubmit}>
          {[
            { field: "name", label: "Full Name", type: "text", icon: "fa-user", placeholder: "John Doe" },
            { field: "email", label: "Email Address", type: "email", icon: "fa-envelope-o", placeholder: "you@example.com" },
            { field: "mobile_no", label: "Mobile Number", type: "tel", icon: "fa-phone", placeholder: "9876543210" },
            { field: "address", label: "Address", type: "text", icon: "fa-map-marker", placeholder: "Your city, area" },
            { field: "password", label: "Password", type: "password", icon: "fa-lock", placeholder: "Min 6 characters" },
          ].map((f) => (
            <div className="ev-form-group" key={f.field}>
              <label><i className={`fa ${f.icon} me-1`} />{f.label}</label>
              <input className="ev-input" type={f.type} placeholder={f.placeholder}
                value={data[f.field]} onChange={(e) => setData({ ...data, [f.field]: e.target.value })} required />
            </div>
          ))}

          <button type="submit" className="btn-ev w-100 mt-2" disabled={loading}
            style={{ justifyContent: "center", display: "flex", alignItems: "center", gap: 8 }}>
            {loading ? <><i className="fa fa-spinner fa-spin" />Creating...</> : <><i className="fa fa-user-plus" />Create Account</>}
          </button>
        </form>

        <div className="text-center mt-4">
          <p style={{ color: "var(--grey)", fontSize: "14px" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--green)", fontWeight: 700 }}>Sign In</Link>
          </p>
          <Link to="/" style={{ fontSize: "13px", color: "var(--grey)" }}>
            <i className="fa fa-arrow-left me-1" />Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
