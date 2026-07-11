import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { changePassword } from "../services/api";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!email) return toast.error("Please enter your email");
    setStep(2);
    toast.info("Enter your new password below");
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPass !== confirmPass) return toast.error("Passwords do not match!");
    if (newPass.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      const res = await changePassword({ email, newPassword: newPass });
      if (res.data.success) {
        toast.success("Password updated! Please login.");
        navigate("/login");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed!");
    } finally { setLoading(false); }
  };

  return (
    <div className="ev-auth-page">
      <div className="ev-auth-card">
        <div className="ev-auth-logo">
          <img src="/images/ev-logo-04.png" alt="EVDriveX" onError={(e) => { e.target.style.display = "none"; }} />
        </div>
        <h2 className="text-center mb-1">
          {step === 1 ? "Forgot Password? 🔑" : "Set New Password 🔒"}
        </h2>
        <p className="text-center mb-4" style={{ color: "var(--grey)" }}>
          {step === 1 ? "Enter your registered email address" : `Resetting password for: ${email}`}
        </p>

        {/* Step indicator */}
        <div className="d-flex gap-2 mb-4">
          {[1, 2].map((s) => (
            <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: s <= step ? "var(--green)" : "#e0e0e0", transition: "background .3s" }} />
          ))}
        </div>

        {step === 1 ? (
          <form onSubmit={handleEmailSubmit}>
            <div className="ev-form-group">
              <label><i className="fa fa-envelope-o me-1" />Email Address</label>
              <input className="ev-input" type="email" placeholder="your@email.com"
                value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <button type="submit" className="btn-ev w-100"
              style={{ justifyContent: "center", display: "flex", alignItems: "center", gap: 8 }}>
              Continue <i className="fa fa-arrow-right" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset}>
            <div className="ev-form-group">
              <label><i className="fa fa-lock me-1" />New Password</label>
              <input className="ev-input" type="password" placeholder="Min 6 characters"
                value={newPass} onChange={(e) => setNewPass(e.target.value)} required minLength={6} />
            </div>
            <div className="ev-form-group">
              <label><i className="fa fa-lock me-1" />Confirm Password</label>
              <input className="ev-input" type="password" placeholder="Repeat new password"
                value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} required />
              {confirmPass && newPass !== confirmPass && (
                <small style={{ color: "#dc3545" }}><i className="fa fa-times me-1" />Passwords don't match</small>
              )}
              {confirmPass && newPass === confirmPass && newPass.length >= 6 && (
                <small style={{ color: "var(--green)" }}><i className="fa fa-check me-1" />Passwords match</small>
              )}
            </div>
            <div className="d-flex gap-2">
              <button type="button" onClick={() => setStep(1)} className="btn-ev-dark" style={{ flex: 1 }}>
                <i className="fa fa-arrow-left me-1" />Back
              </button>
              <button type="submit" className="btn-ev" disabled={loading} style={{ flex: 2, justifyContent: "center", display: "flex", alignItems: "center", gap: 8 }}>
                {loading ? <><i className="fa fa-spinner fa-spin" />Resetting...</> : <><i className="fa fa-check" />Reset Password</>}
              </button>
            </div>
          </form>
        )}

        <div className="text-center mt-4">
          <Link to="/login" style={{ fontSize: "13px", color: "var(--grey)" }}>
            <i className="fa fa-arrow-left me-1" />Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
