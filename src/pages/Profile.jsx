import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { getProfile, updateProfile, changePassword } from "../services/api";

const BACKEND = "http://localhost:8000";

export default function Profile({ isAuthenticated, setIsAuthenticated }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("info");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ name: "", mobile_no: "", address: "" });
  const [passForm, setPassForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPass, setChangingPass] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await getProfile();
      const d = res.data.data;
      setProfile(d);
      setForm({
        name: d.name || "",
        mobile_no: d.mobile_no || "",
        address: d.address || "",
      });
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleImageChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setImageFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("mobile_no", form.mobile_no);
      fd.append("address", form.address);
      if (imageFile) fd.append("image", imageFile);
      const res = await updateProfile(fd);
      if (res.data.success) {
        toast.success("Profile updated!");
        setEditing(false);
        setImageFile(null);
        setPreview(null);
        fetchProfile();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed!");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword)
      return toast.error("Passwords do not match!");
    if (passForm.newPassword.length < 6)
      return toast.error("Min 6 characters!");
    setChangingPass(true);
    try {
      const res = await changePassword({
        email: profile.email,
        newPassword: passForm.newPassword,
      });
      if (res.data.success) {
        toast.success("Password changed!");
        setPassForm({ newPassword: "", confirmPassword: "" });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed!");
    } finally {
      setChangingPass(false);
    }
  };

  const avatarSrc = preview
    ? preview
    : profile?.image
      ? `${BACKEND}${profile.image}`
      : null;

  if (loading)
    return (
      <>
        <Header
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
        />
        <div className="ev-loader">
          <div className="ev-spinner" />
        </div>
        <Footer />
      </>
    );

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        setIsAuthenticated={setIsAuthenticated}
      />
      <div className="ev-page-banner">
        <Container>
          <h1>My Profile</h1>
          <div className="ev-breadcrumb">
            <Link to="/">Home</Link> / My Profile
          </div>
        </Container>
      </div>

      <section
        className="ev-section"
        style={{ background: "var(--light-green)" }}
      >
        <Container>
          <Row className="g-4 justify-content-center">
            {/* Avatar Card */}
            <Col lg={4} md={5}>
              <div className="ev-profile-card">
                <div className="ev-profile-header">
                  <div
                    style={{ position: "relative", display: "inline-block" }}
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt="Profile"
                        className="ev-avatar"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="ev-avatar-placeholder">
                        {profile?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <label
                      htmlFor="profile-img-input"
                      style={{
                        position: "absolute",
                        bottom: 4,
                        right: 4,
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "var(--green)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        fontSize: 14,
                        border: "2px solid #fff",
                      }}
                    >
                      <i className="fa fa-camera" />
                      <input
                        id="profile-img-input"
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                  <h4
                    style={{
                      color: "#fff",
                      fontWeight: 700,
                      marginTop: 12,
                      marginBottom: 4,
                    }}
                  >
                    {profile?.name}
                  </h4>
                  <p
                    style={{
                      color: "rgba(255,255,255,.65)",
                      fontSize: 13,
                      marginBottom: 8,
                    }}
                  >
                    {profile?.email}
                  </p>
                  <span
                    style={{
                      background: "rgba(135,195,50,.2)",
                      border: "1px solid rgba(135,195,50,.4)",
                      color: "#87C332",
                      padding: "3px 14px",
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {profile?.status}
                  </span>
                </div>
                <div style={{ padding: 24 }}>
                  {[
                    {
                      icon: "fa-phone",
                      label: "Mobile",
                      value: profile?.mobile_no,
                    },
                    {
                      icon: "fa-map-marker",
                      label: "Address",
                      value: profile?.address,
                    },
                    {
                      icon: "fa-calendar",
                      label: "Joined",
                      value: profile?.created_at
                        ? new Date(profile.created_at).toLocaleDateString(
                            "en-IN",
                            { month: "long", year: "numeric" },
                          )
                        : "—",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="d-flex align-items-start gap-3 mb-3"
                    >
                      <i
                        className={`fa ${item.icon}`}
                        style={{
                          color: "var(--green)",
                          marginTop: 2,
                          width: 16,
                        }}
                      />
                      <div>
                        <p
                          style={{
                            fontSize: 11,
                            color: "var(--grey)",
                            marginBottom: 1,
                          }}
                        >
                          {item.label}
                        </p>
                        <p
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "var(--dark)",
                            marginBottom: 0,
                          }}
                        >
                          {item.value || "—"}
                        </p>
                      </div>
                    </div>
                  ))}
                  <Link
                    to="/my-bookings"
                    className="btn-ev"
                    style={{
                      display: "block",
                      textAlign: "center",
                      marginTop: 16,
                      padding: "10px",
                    }}
                  >
                    <i className="fa fa-calendar me-1" />
                    My Bookings
                  </Link>
                  {imageFile && (
                    <button
                      onClick={() => handleSaveProfile()}
                      disabled={saving}
                      className="btn-ev w-100 mt-2"
                      style={{ fontSize: 13 }}
                    >
                      {saving ? "Saving..." : "Save New Photo"}
                    </button>
                  )}
                </div>
              </div>
            </Col>

            {/* Edit Form */}
            <Col lg={8} md={7}>
              <div
                style={{
                  background: "#fff",
                  borderRadius: 14,
                  overflow: "hidden",
                  boxShadow: "0 4px 25px rgba(0,0,0,.08)",
                }}
              >
                <div
                  style={{ display: "flex", borderBottom: "2px solid #f0f0f0" }}
                >
                  {[
                    { key: "info", icon: "fa-user", label: "Account Info" },
                    {
                      key: "password",
                      icon: "fa-lock",
                      label: "Change Password",
                    },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      style={{
                        flex: 1,
                        padding: 16,
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                        fontWeight: activeTab === tab.key ? 700 : 500,
                        color:
                          activeTab === tab.key
                            ? "var(--green-dark)"
                            : "var(--grey)",
                        borderBottom:
                          activeTab === tab.key
                            ? "3px solid var(--green)"
                            : "3px solid transparent",
                        marginBottom: -2,
                        fontSize: 14,
                      }}
                    >
                      <i className={`fa ${tab.icon} me-2`} />
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div style={{ padding: 30 }}>
                  {activeTab === "info" && (
                    <form onSubmit={handleSaveProfile}>
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5
                          style={{
                            fontWeight: 700,
                            color: "var(--dark)",
                            marginBottom: 0,
                          }}
                        >
                          Account Information
                        </h5>
                        {!editing && (
                          <button
                            type="button"
                            onClick={() => setEditing(true)}
                            className="btn-ev"
                            style={{ padding: "8px 18px", fontSize: 13 }}
                          >
                            <i className="fa fa-edit me-1" />
                            Edit Profile
                          </button>
                        )}
                      </div>
                      <Row className="g-3">
                        {[
                          {
                            field: "name",
                            label: "Full Name",
                            icon: "fa-user",
                          },
                          {
                            field: "mobile_no",
                            label: "Mobile Number",
                            icon: "fa-phone",
                          },
                        ].map((f) => (
                          <Col md={6} key={f.field}>
                            <div className="ev-form-group">
                              <label>
                                <i className={`fa ${f.icon} me-1`} />
                                {f.label}
                              </label>
                              {editing ? (
                                <input
                                  className="ev-input"
                                  type="text"
                                  value={form[f.field]}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      [f.field]: e.target.value,
                                    })
                                  }
                                />
                              ) : (
                                <div
                                  style={{
                                    padding: "11px 14px",
                                    background: "#f8f9fa",
                                    borderRadius: 8,
                                    border: "1.5px solid #e8e8e8",
                                    fontSize: 14,
                                    color: "var(--dark)",
                                    fontWeight: 500,
                                  }}
                                >
                                  {profile?.[f.field] || "—"}
                                </div>
                              )}
                            </div>
                          </Col>
                        ))}
                        <Col xs={12}>
                          <div className="ev-form-group">
                            <label>
                              <i className="fa fa-map-marker me-1" />
                              Address
                            </label>
                            {editing ? (
                              <input
                                className="ev-input"
                                type="text"
                                value={form.address}
                                onChange={(e) =>
                                  setForm({ ...form, address: e.target.value })
                                }
                              />
                            ) : (
                              <div
                                style={{
                                  padding: "11px 14px",
                                  background: "#f8f9fa",
                                  borderRadius: 8,
                                  border: "1.5px solid #e8e8e8",
                                  fontSize: 14,
                                  color: "var(--dark)",
                                  fontWeight: 500,
                                }}
                              >
                                {profile?.address || "—"}
                              </div>
                            )}
                          </div>
                        </Col>
                        <Col xs={12}>
                          <div className="ev-form-group">
                            <label>
                              <i className="fa fa-envelope-o me-1" />
                              Email Address
                            </label>
                            <div
                              style={{
                                padding: "11px 14px",
                                background: "#f8f9fa",
                                borderRadius: 8,
                                border: "1.5px solid #e8e8e8",
                                fontSize: 14,
                                color: "#aaa",
                              }}
                            >
                              {profile?.email}{" "}
                              <span style={{ fontSize: 11 }}>
                                (cannot be changed)
                              </span>
                            </div>
                          </div>
                        </Col>
                      </Row>
                      {editing && (
                        <div className="d-flex gap-2 mt-3">
                          <button
                            type="submit"
                            className="btn-ev"
                            disabled={saving}
                            style={{
                              flex: 2,
                              justifyContent: "center",
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            {saving ? (
                              <>
                                <i className="fa fa-spinner fa-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <i className="fa fa-save" />
                                Save Changes
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(false);
                              setForm({
                                name: profile.name,
                                mobile_no: profile.mobile_no,
                                address: profile.address,
                              });
                            }}
                            style={{
                              flex: 1,
                              background: "#f0f0f0",
                              border: "none",
                              borderRadius: 4,
                              cursor: "pointer",
                              fontWeight: 600,
                              color: "var(--grey)",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </form>
                  )}
                  {activeTab === "password" && (
                    <form onSubmit={handleChangePassword}>
                      <h5
                        style={{
                          fontWeight: 700,
                          color: "var(--dark)",
                          marginBottom: 20,
                        }}
                      >
                        Change Password
                      </h5>
                      <div
                        style={{
                          background: "var(--light-green)",
                          border: "1px solid #c8e6a0",
                          borderRadius: 10,
                          padding: "14px 16px",
                          marginBottom: 20,
                          fontSize: 13,
                          color: "var(--green-dark)",
                        }}
                      >
                        <i className="fa fa-info-circle me-2" />
                        Password must be at least 6 characters.
                      </div>
                      {[
                        {
                          field: "newPassword",
                          label: "New Password",
                          placeholder: "Min 6 characters",
                        },
                        {
                          field: "confirmPassword",
                          label: "Confirm Password",
                          placeholder: "Repeat new password",
                        },
                      ].map((f) => (
                        <div className="ev-form-group" key={f.field}>
                          <label>
                            <i className="fa fa-lock me-1" />
                            {f.label}
                          </label>
                          <input
                            className="ev-input"
                            type="password"
                            placeholder={f.placeholder}
                            value={passForm[f.field]}
                            onChange={(e) =>
                              setPassForm({
                                ...passForm,
                                [f.field]: e.target.value,
                              })
                            }
                            required
                            minLength={6}
                          />
                          {f.field === "confirmPassword" &&
                            passForm.confirmPassword && (
                              <small
                                style={{
                                  color:
                                    passForm.newPassword ===
                                    passForm.confirmPassword
                                      ? "var(--green)"
                                      : "#dc3545",
                                  marginTop: 4,
                                  display: "block",
                                }}
                              >
                                <i
                                  className={`fa ${passForm.newPassword === passForm.confirmPassword ? "fa-check" : "fa-times"} me-1`}
                                />
                                {passForm.newPassword ===
                                passForm.confirmPassword
                                  ? "Passwords match"
                                  : "Don't match"}
                              </small>
                            )}
                        </div>
                      ))}
                      <button
                        type="submit"
                        className="btn-ev"
                        disabled={changingPass}
                        style={{
                          justifyContent: "center",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {changingPass ? (
                          <>
                            <i className="fa fa-spinner fa-spin" />
                            Updating...
                          </>
                        ) : (
                          <>
                            <i className="fa fa-lock" />
                            Update Password
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
      <Footer />
    </>
  );
}
