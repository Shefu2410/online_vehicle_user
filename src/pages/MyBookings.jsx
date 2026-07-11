import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import Header from "../common/Header";
import Footer from "../common/Footer";
import {
  myBookings,
  cancelBooking,
  genOrderId,
  verifyPayment,
  addFeedback,
} from "../services/api";

const BACKEND = "http://localhost:8000";
const RAZORPAY_KEY = "rzp_test_VQhEfe2NCXbbwI"; // Replace with actual key

export default function MyBookings({ isAuthenticated, setIsAuthenticated }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [fbData, setFbData] = useState({ rating: 5, feedback: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchBookings = async () => {
    try {
      const res = await myBookings();
      setBookings(res.data.data || []);
    } catch {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Cancel this booking? The vehicle will be released."))
      return;
    try {
      const res = await cancelBooking({ booking_id: bookingId });
      if (res.data.success) {
        toast.success("Booking cancelled!");
        fetchBookings();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Cancel failed!");
    }
  };

  const handlePay = async (booking) => {
    try {
      const orderRes = await genOrderId({ booking_id: booking._id });
      if (!orderRes.data.success) return toast.error("Failed to create order");
      const { order_id, amount } = orderRes.data.data;

      const loadRazorpay = () =>
        new Promise((resolve) => {
          if (window.Razorpay) return resolve(true);
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.body.appendChild(s);
        });

      if (!(await loadRazorpay()))
        return toast.error("Razorpay failed to load.");

      new window.Razorpay({
        key: RAZORPAY_KEY,
        amount,
        currency: "INR",
        name: "EVDriveX",
        description: `${booking.vehicle?.name} — ${booking.duration}hr rental`,
        image: "/images/ev-logo-04.png",
        order_id,
        handler: async (response) => {
          try {
            const vRes = await verifyPayment({
              booking_id: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (vRes.data.success) {
              toast.success("Payment successful! 🎉");
              fetchBookings();
            }
          } catch {
            toast.error("Payment verification failed!");
          }
        },
        theme: { color: "#87C332" },
      }).open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment failed!");
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await addFeedback({
        booking_id: feedbackModal.booking_id,
        rating: fbData.rating,
        feedback: fbData.feedback,
      });
      if (res.data.success) {
        toast.success("Feedback submitted! Thank you 🌟");
        setFeedbackModal(null);
        setFbData({ rating: 5, feedback: "" });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed!");
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (s) => {
    const map = {
      Active: "badge-active",
      Completed: "badge-completed",
      Cancelled: "badge-cancelled",
    };
    return <span className={map[s] || "badge-active"}>{s}</span>;
  };

  const filtered = bookings.filter((b) => {
    const matchStatus = filter === "All" || b.status === filter;
    const matchSearch =
      !search ||
      b.vehicle?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.area?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.status?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = ["All", "Active", "Completed", "Cancelled"].reduce(
    (acc, s) => {
      acc[s] =
        s === "All"
          ? bookings.length
          : bookings.filter((b) => b.status === s).length;
      return acc;
    },
    {},
  );

  const filterMeta = [
    { key: "All", icon: "fa-calendar", color: "#052730" },
    { key: "Active", icon: "fa-bolt", color: "#87C332" },
    { key: "Completed", icon: "fa-check-circle", color: "#28a745" },
    { key: "Cancelled", icon: "fa-times-circle", color: "#dc3545" },
  ];

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        setIsAuthenticated={setIsAuthenticated}
      />

      <div className="ev-page-banner">
        <Container>
          <h1>My Bookings</h1>
          <div className="ev-breadcrumb">
            <Link to="/">Home</Link> / My Bookings
          </div>
        </Container>
      </div>

      <section
        className="ev-section"
        style={{ background: "var(--light-green)", minHeight: "60vh" }}
      >
        <Container>
          {/* Summary cards */}
          {!loading && bookings.length > 0 && (
            <Row className="g-3 mb-4">
              {filterMeta.map((s) => (
                <Col key={s.key} xs={6} md={3}>
                  <div
                    onClick={() => setFilter(s.key)}
                    style={{
                      background: filter === s.key ? s.color : "#fff",
                      borderRadius: "12px",
                      padding: "18px 20px",
                      cursor: "pointer",
                      border: `2px solid ${filter === s.key ? s.color : "#f0f0f0"}`,
                      boxShadow: "0 3px 15px rgba(0,0,0,.06)",
                      transition: "all .3s",
                      transform: filter === s.key ? "translateY(-2px)" : "none",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <i
                        className={`fa ${s.icon}`}
                        style={{
                          color: filter === s.key ? "#fff" : s.color,
                          fontSize: 18,
                        }}
                      />
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 600,
                          color:
                            filter === s.key
                              ? "rgba(255,255,255,.8)"
                              : "var(--grey)",
                          textTransform: "uppercase",
                        }}
                      >
                        {s.key}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "28px",
                        fontWeight: 800,
                        color: filter === s.key ? "#fff" : s.color,
                      }}
                    >
                      {counts[s.key]}
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}

          {/* Search */}
          <div style={{ position: "relative", marginBottom: "24px" }}>
            <input
              className="ev-input"
              placeholder="Search by vehicle name, area or status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "40px", maxWidth: "460px" }}
            />
            <i
              className="fa fa-search"
              style={{
                position: "absolute",
                left: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#aaa",
              }}
            />
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div
                className="ev-spinner mx-auto"
                style={{ width: 44, height: 44, background: "transparent" }}
              />
              <p className="mt-3" style={{ color: "var(--grey)" }}>
                Loading bookings...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div
              style={{
                background: "#fff",
                borderRadius: "16px",
                padding: "80px 20px",
                textAlign: "center",
              }}
            >
              <i
                className="fa fa-calendar-times-o"
                style={{ fontSize: 64, color: "#ddd" }}
              />
              <h4 style={{ color: "var(--grey)", marginTop: "16px" }}>
                {bookings.length === 0
                  ? "No bookings yet"
                  : "No matching bookings"}
              </h4>
              <p style={{ color: "#aaa", marginBottom: "20px" }}>
                {bookings.length === 0
                  ? "Start your first EV ride today!"
                  : "Try a different filter"}
              </p>
              <Link
                to="/vehicles"
                className="btn-ev"
                style={{ display: "inline-block" }}
              >
                Browse Vehicles
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {filtered.map((b) => (
                <div key={b._id} className="ev-booking-item">
                  <div className="d-flex gap-3 align-items-start flex-wrap">
                    {/* Vehicle image */}
                    <img
                      src={
                        b.vehicle?.image
                          ? `${BACKEND}${b.vehicle.image}`
                          : "/images/ev-vehicle.jpg"
                      }
                      alt={b.vehicle?.name}
                      className="ev-booking-img"
                      onError={(e) => {
                        e.target.src = "/images/ev-vehicle.jpg";
                      }}
                    />

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                        <div>
                          <h5
                            style={{
                              fontWeight: 700,
                              color: "var(--dark)",
                              marginBottom: "2px",
                            }}
                          >
                            {b.vehicle?.name || "Vehicle"}
                          </h5>
                          <p
                            style={{
                              color: "var(--grey)",
                              fontSize: "13px",
                              marginBottom: 0,
                            }}
                          >
                            {b.vehicle?.brand} · {b.vehicle?.model}
                            {b.area?.name && (
                              <>
                                {" "}
                                · <i className="fa fa-map-marker ms-1 me-1" />
                                {b.area.name}
                              </>
                            )}
                          </p>
                        </div>
                        {statusBadge(b.status)}
                      </div>

                      <Row className="g-2 mb-2">
                        {[
                          {
                            icon: "fa-clock-o",
                            label: "Time",
                            value: `${b.start_time} → ${b.end_time}`,
                          },
                          {
                            icon: "fa-hourglass-half",
                            label: "Duration",
                            value: `${b.duration} hr(s)`,
                          },
                          {
                            icon: "fa-rupee",
                            label: "Total",
                            value: `₹${b.total_amount}`,
                          },
                          {
                            icon: "fa-calendar",
                            label: "Booked On",
                            value: b.created_at
                              ? new Date(b.created_at).toLocaleDateString(
                                  "en-IN",
                                )
                              : "—",
                          },
                        ].map((info) => (
                          <Col key={info.label} xs={6} md={3}>
                            <div
                              style={{
                                fontSize: "11px",
                                color: "var(--grey)",
                                marginBottom: "2px",
                              }}
                            >
                              <i
                                className={`fa ${info.icon} me-1`}
                                style={{ color: "var(--green)" }}
                              />
                              {info.label}
                            </div>
                            <div
                              style={{
                                fontSize: "13px",
                                fontWeight: 600,
                                color: "var(--dark)",
                              }}
                            >
                              {info.value}
                            </div>
                          </Col>
                        ))}
                      </Row>

                      <div className="d-flex align-items-center gap-2">
                        <span
                          style={{ fontSize: "12px", color: "var(--grey)" }}
                        >
                          Payment:
                        </span>
                        <span
                          className={
                            b.payment_status === "Paid"
                              ? "badge-paid"
                              : "badge-pending"
                          }
                        >
                          {b.payment_status || "Pending"}
                        </span>
                        {b.vehicle?.type && (
                          <span
                            style={{
                              marginLeft: "8px",
                              background: "var(--dark)",
                              color: "#fff",
                              padding: "2px 10px",
                              borderRadius: "4px",
                              fontSize: "11px",
                              fontWeight: 600,
                            }}
                          >
                            {b.vehicle.type}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div
                      className="d-flex flex-column gap-2"
                      style={{ minWidth: "130px" }}
                    >
                      {b.status === "Active" && b.payment_status !== "Paid" && (
                        <button
                          onClick={() => handlePay(b)}
                          className="btn-ev"
                          style={{
                            padding: "9px 14px",
                            fontSize: "13px",
                            textAlign: "center",
                          }}
                        >
                          <i className="fa fa-credit-card me-1" />
                          Pay ₹{b.total_amount}
                        </button>
                      )}
                      {b.status === "Active" && b.payment_status === "Paid" && (
                        <span
                          style={{
                            background: "#d4edda",
                            color: "#155724",
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: 600,
                            textAlign: "center",
                          }}
                        >
                          <i className="fa fa-check me-1" />
                          Paid
                        </span>
                      )}
                      {b.status === "Active" && (
                        <button
                          onClick={() => handleCancel(b._id)}
                          style={{
                            padding: "8px 14px",
                            fontSize: "13px",
                            background: "#fff",
                            color: "#dc3545",
                            border: "2px solid #dc3545",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                        >
                          <i className="fa fa-times me-1" />
                          Cancel
                        </button>
                      )}
                      {b.status === "Completed" && (
                        <button
                          onClick={() =>
                            setFeedbackModal({ booking_id: b._id })
                          }
                          style={{
                            padding: "8px 14px",
                            fontSize: "13px",
                            background: "var(--light-green)",
                            color: "var(--green-dark)",
                            border: "2px solid var(--green)",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                        >
                          <i className="fa fa-star me-1" />
                          Rate Ride
                        </button>
                      )}
                      <Link
                        to={`/vehicle/${b.vehicle_id || b.vehicle?._id}`}
                        style={{
                          padding: "8px 14px",
                          fontSize: "12px",
                          background: "transparent",
                          color: "var(--grey)",
                          border: "1px solid #e0e0e0",
                          borderRadius: "4px",
                          textAlign: "center",
                          fontWeight: 500,
                        }}
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.6)",
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "18px",
              padding: "36px",
              width: "100%",
              maxWidth: "460px",
              boxShadow: "0 30px 80px rgba(0,0,0,.3)",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4
                style={{
                  color: "var(--dark)",
                  fontWeight: 700,
                  marginBottom: 0,
                }}
              >
                <i className="fa fa-star me-2" style={{ color: "#ffc107" }} />
                Rate Your Ride
              </h4>
              <button
                onClick={() => setFeedbackModal(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "var(--grey)",
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleFeedbackSubmit}>
              <div className="ev-form-group text-center">
                <label
                  style={{
                    display: "block",
                    marginBottom: "14px",
                    fontWeight: 600,
                  }}
                >
                  How was your ride?
                </label>
                <div className="d-flex justify-content-center gap-2 mb-3">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <i
                      key={r}
                      className={`fa ${r <= fbData.rating ? "fa-star" : "fa-star-o"}`}
                      style={{
                        color: "#ffc107",
                        fontSize: 32,
                        cursor: "pointer",
                        transition: "transform .2s",
                      }}
                      onClick={() => setFbData({ ...fbData, rating: r })}
                      onMouseEnter={(e) => {
                        e.target.style.transform = "scale(1.2)";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = "scale(1)";
                      }}
                    />
                  ))}
                </div>
                <p style={{ color: "var(--grey)", fontSize: "13px" }}>
                  {
                    ["", "Poor", "Fair", "Good", "Very Good", "Excellent!"][
                      fbData.rating
                    ]
                  }
                </p>
              </div>

              <div className="ev-form-group">
                <label>Your Review</label>
                <textarea
                  className="ev-input"
                  rows={4}
                  value={fbData.feedback}
                  onChange={(e) =>
                    setFbData({ ...fbData, feedback: e.target.value })
                  }
                  placeholder="Share details about the vehicle condition, pickup experience, etc..."
                  required
                  style={{ resize: "vertical" }}
                />
              </div>

              <div className="d-flex gap-2 mt-3">
                <button
                  type="submit"
                  className="btn-ev"
                  disabled={submitting}
                  style={{
                    flex: 2,
                    justifyContent: "center",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  {submitting ? (
                    <>
                      <i className="fa fa-spinner fa-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className="fa fa-paper-plane" />
                      Submit Review
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackModal(null)}
                  style={{
                    flex: 1,
                    background: "#f5f5f5",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: 600,
                    color: "var(--grey)",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
