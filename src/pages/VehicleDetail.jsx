import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { getVehicleDetails, placeBooking, getFeedbacks } from "../services/api";

const BACKEND = "http://localhost:8000";

export default function VehicleDetail({ isAuthenticated, setIsAuthenticated }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [form, setForm] = useState({
    start_time: "",
    end_time: "",
    duration: "",
  });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [vRes, fbRes] = await Promise.all([
          getVehicleDetails(id),
          getFeedbacks(),
        ]);
        setVehicle(vRes.data.data);
        const allFb = fbRes.data.data || [];
        setFeedbacks(
          allFb
            .filter(
              (f) =>
                f.vehicle?._id === id || String(f.booking?.vehicle_id) === id,
            )
            .slice(0, 4),
        );
      } catch {
        toast.error("Vehicle not found!");
        navigate("/vehicles");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  // Auto-calculate duration when start and end time change
  const handleTimeChange = (field, value) => {
    const newForm = { ...form, [field]: value };
    if (newForm.start_time && newForm.end_time) {
      const [sh, sm] = newForm.start_time.split(":").map(Number);
      const [eh, em] = newForm.end_time.split(":").map(Number);
      const startMins = sh * 60 + sm;
      const endMins = eh * 60 + em;
      const diff = endMins - startMins;
      newForm.duration = diff > 0 ? (diff / 60).toFixed(1) : "";
    }
    setForm(newForm);
  };

  const totalAmount =
    vehicle && form.duration
      ? (vehicle.price_per_hour * parseFloat(form.duration)).toFixed(2)
      : null;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info("Please login to book a vehicle");
      return navigate("/login");
    }
    if (!form.start_time || !form.end_time || !form.duration) {
      return toast.error("Please fill all booking fields");
    }
    if (parseFloat(form.duration) <= 0) {
      return toast.error("End time must be after start time");
    }
    setBooking(true);
    try {
      const res = await placeBooking({
        vehicle_id: id,
        start_time: form.start_time,
        end_time: form.end_time,
        duration: form.duration,
      });
      if (res.data.success) {
        toast.success("Vehicle booked successfully! Pay from My Bookings.");
        navigate("/my-bookings");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Booking failed!");
    } finally {
      setBooking(false);
    }
  };

  const avgRating = feedbacks.length
    ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(
        1,
      )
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

  if (!vehicle) return null;

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        setIsAuthenticated={setIsAuthenticated}
      />

      {/* Detail Hero Banner */}
      <div className="ev-detail-hero">
        <Container>
          <div className="ev-breadcrumb mb-3">
            <Link to="/">Home</Link> / <Link to="/vehicles">Vehicles</Link> /{" "}
            {vehicle.name}
          </div>
          <Row className="g-5 align-items-center">
            <Col lg={7}>
              <div className="ev-detail-img">
                <img
                  src={
                    vehicle.image
                      ? `${BACKEND}${vehicle.image}`
                      : "/images/ev-vehicle.jpg"
                  }
                  alt={vehicle.name}
                  onError={(e) => {
                    e.target.src = "/images/ev-vehicle.jpg";
                  }}
                />
              </div>
            </Col>
            <Col lg={5}>
              <span
                style={{
                  background: "rgba(135,195,50,.2)",
                  color: "#87C332",
                  padding: "4px 14px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                }}
              >
                {vehicle.type}
              </span>
              <h1
                style={{
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "36px",
                  marginTop: "12px",
                }}
              >
                {vehicle.name}
              </h1>
              <p
                style={{
                  color: "rgba(255,255,255,.65)",
                  fontSize: "15px",
                  marginBottom: "16px",
                }}
              >
                {vehicle.brand} · {vehicle.model} · {vehicle.vehicle_no}
              </p>
              <div className="d-flex align-items-center gap-4 mb-4">
                <div>
                  <div
                    style={{
                      fontSize: "36px",
                      fontWeight: 800,
                      color: "#87C332",
                    }}
                  >
                    ₹{vehicle.price_per_hour}
                  </div>
                  <div
                    style={{ color: "rgba(255,255,255,.55)", fontSize: "13px" }}
                  >
                    per hour
                  </div>
                </div>
                {avgRating && (
                  <div
                    style={{
                      borderLeft: "1px solid rgba(255,255,255,.15)",
                      paddingLeft: "20px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "28px",
                        fontWeight: 700,
                        color: "#ffc107",
                      }}
                    >
                      {avgRating}
                    </div>
                    <div
                      style={{
                        color: "rgba(255,255,255,.55)",
                        fontSize: "12px",
                      }}
                    >
                      {[...Array(5)].map((_, i) => (
                        <i
                          key={i}
                          className={`fa ${i < Math.round(avgRating) ? "fa-star" : "fa-star-o"}`}
                        />
                      ))}{" "}
                      ({feedbacks.length})
                    </div>
                  </div>
                )}
              </div>
              <div
                className={`d-inline-flex align-items-center gap-2 px-3 py-2 rounded`}
                style={{
                  background:
                    vehicle.is_available === "YES"
                      ? "rgba(135,195,50,.2)"
                      : "rgba(220,53,69,.2)",
                  border: `1px solid ${vehicle.is_available === "YES" ? "rgba(135,195,50,.4)" : "rgba(220,53,69,.4)"}`,
                }}
              >
                <i
                  className={`fa ${vehicle.is_available === "YES" ? "fa-check-circle" : "fa-times-circle"}`}
                  style={{
                    color:
                      vehicle.is_available === "YES" ? "#87C332" : "#dc3545",
                  }}
                />
                <span
                  style={{
                    color:
                      vehicle.is_available === "YES" ? "#87C332" : "#dc3545",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                >
                  {vehicle.is_available === "YES"
                    ? "Available for Booking"
                    : "Currently Booked"}
                </span>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <section style={{ background: "var(--light-green)", padding: "60px 0" }}>
        <Container>
          <Row className="g-4">
            {/* ── Left: Specs + Reviews ── */}
            <Col lg={8}>
              {/* Specs */}
              <div className="ev-spec-card">
                <h6>
                  <i
                    className="fa fa-info-circle me-2"
                    style={{ color: "var(--green)" }}
                  />
                  Vehicle Specifications
                </h6>
                <Row className="g-2">
                  {[
                    {
                      label: "Battery",
                      value: vehicle.battery,
                      icon: "fa-battery-full",
                    },
                    {
                      label: "Range",
                      value: `${vehicle.range_km} km`,
                      icon: "fa-road",
                    },
                    { label: "Type", value: vehicle.type, icon: "fa-car" },
                    {
                      label: "Vehicle No.",
                      value: vehicle.vehicle_no,
                      icon: "fa-id-card-o",
                    },
                    {
                      label: "Pickup Area",
                      value: `${vehicle.area?.name || "—"}, ${vehicle.area?.city_name || ""}`,
                      icon: "fa-map-marker",
                    },
                    {
                      label: "Pincode",
                      value: vehicle.area?.pincode || "—",
                      icon: "fa-map-pin",
                    },
                    {
                      label: "Status",
                      value: vehicle.status,
                      icon: "fa-toggle-on",
                    },
                    {
                      label: "Availability",
                      value:
                        vehicle.is_available === "YES" ? "Available" : "Booked",
                      icon: "fa-clock-o",
                    },
                  ].map((s) => (
                    <Col xs={6} md={6} key={s.label}>
                      <div className="ev-spec-row">
                        <span>
                          <i
                            className={`fa ${s.icon} me-2`}
                            style={{ color: "var(--green)", width: "16px" }}
                          />
                          {s.label}
                        </span>
                        <span>{s.value}</span>
                      </div>
                    </Col>
                  ))}
                </Row>
              </div>

              {/* Pickup Location */}
              <div className="ev-spec-card">
                <h6>
                  <i
                    className="fa fa-map-marker me-2"
                    style={{ color: "var(--green)" }}
                  />
                  Pickup Location
                </h6>
                <div className="d-flex align-items-start gap-3">
                  <i
                    className="fa fa-location-arrow"
                    style={{
                      color: "var(--green)",
                      fontSize: "24px",
                      marginTop: "4px",
                    }}
                  />
                  <div>
                    <p
                      style={{
                        fontWeight: 600,
                        color: "var(--dark)",
                        marginBottom: "4px",
                      }}
                    >
                      {vehicle.pickup_address}
                    </p>
                    <p
                      style={{
                        color: "var(--grey)",
                        fontSize: "13px",
                        marginBottom: "4px",
                      }}
                    >
                      {vehicle.area?.name}, {vehicle.area?.city_name} —{" "}
                      {vehicle.area?.pincode}
                    </p>
                    <a
                      href={`https://maps.google.com/?q=${vehicle.pickup_latitude},${vehicle.pickup_longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        color: "var(--green)",
                        fontSize: "13px",
                        fontWeight: 600,
                      }}
                    >
                      <i className="fa fa-external-link me-1" />
                      Open in Google Maps
                    </a>
                  </div>
                </div>
              </div>

              {/* Reviews */}
              {feedbacks.length > 0 && (
                <div className="ev-spec-card">
                  <h6>
                    <i
                      className="fa fa-star me-2"
                      style={{ color: "var(--green)" }}
                    />
                    Customer Reviews ({feedbacks.length})
                  </h6>
                  {feedbacks.map((fb, i) => (
                    <div
                      key={fb._id || i}
                      style={{
                        padding: "14px 0",
                        borderBottom:
                          i < feedbacks.length - 1
                            ? "1px solid #f0f0f0"
                            : "none",
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              background:
                                "linear-gradient(135deg,#87C332,#69A316)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#fff",
                              fontWeight: 700,
                              fontSize: 14,
                            }}
                          >
                            {fb.user?.name?.charAt(0).toUpperCase() || "U"}
                          </div>
                          <div>
                            <strong
                              style={{ fontSize: "14px", color: "var(--dark)" }}
                            >
                              {fb.user?.name || "Anonymous"}
                            </strong>
                            <div
                              className="ev-stars"
                              style={{ fontSize: "12px" }}
                            >
                              {[...Array(5)].map((_, s) => (
                                <i
                                  key={s}
                                  className={`fa ${s < Math.round(fb.rating) ? "fa-star" : "fa-star-o"}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{ fontSize: "12px", color: "var(--grey)" }}
                        >
                          {new Date(fb.datetime).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <p
                        style={{
                          color: "var(--grey)",
                          fontSize: "14px",
                          marginBottom: 0,
                        }}
                      >
                        {fb.feedback}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Col>

            {/* ── Right: Booking Form ── */}
            <Col lg={4}>
              <div className="ev-booking-card">
                <h5>
                  <i
                    className="fa fa-calendar-check-o me-2"
                    style={{ color: "var(--green)" }}
                  />
                  Book This Vehicle
                </h5>

                {vehicle.is_available !== "YES" ? (
                  <div
                    style={{
                      background: "#fff3f3",
                      border: "1px solid #f8d7da",
                      borderRadius: "10px",
                      padding: "20px",
                      textAlign: "center",
                    }}
                  >
                    <i
                      className="fa fa-times-circle"
                      style={{
                        fontSize: 40,
                        color: "#dc3545",
                        marginBottom: 12,
                      }}
                    />
                    <h6 style={{ color: "#dc3545" }}>Currently Unavailable</h6>
                    <p
                      style={{
                        color: "var(--grey)",
                        fontSize: "13px",
                        marginBottom: "16px",
                      }}
                    >
                      This vehicle is currently booked. Check other available
                      vehicles.
                    </p>
                    <Link
                      to="/vehicles"
                      className="btn-ev"
                      style={{ display: "block", textAlign: "center" }}
                    >
                      Browse Other Vehicles
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleBook}>
                    <div className="ev-form-group">
                      <label>
                        <i className="fa fa-clock-o me-1" />
                        Start Time
                      </label>
                      <input
                        className="ev-input"
                        type="time"
                        value={form.start_time}
                        onChange={(e) =>
                          handleTimeChange("start_time", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="ev-form-group">
                      <label>
                        <i className="fa fa-clock-o me-1" />
                        End Time
                      </label>
                      <input
                        className="ev-input"
                        type="time"
                        value={form.end_time}
                        onChange={(e) =>
                          handleTimeChange("end_time", e.target.value)
                        }
                        required
                      />
                    </div>

                    {form.duration && (
                      <div
                        style={{
                          background: "var(--light-green)",
                          borderRadius: "8px",
                          padding: "12px 14px",
                          marginBottom: "16px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{ color: "var(--grey)", fontSize: "13px" }}
                        >
                          Duration
                        </span>
                        <strong style={{ color: "var(--green-dark)" }}>
                          {form.duration} hour
                          {parseFloat(form.duration) !== 1 ? "s" : ""}
                        </strong>
                      </div>
                    )}

                    {/* Price summary */}
                    {totalAmount && (
                      <div className="ev-price-summary">
                        <div className="ev-price-row">
                          <span>Rate</span>
                          <span>₹{vehicle.price_per_hour}/hr</span>
                        </div>
                        <div className="ev-price-row">
                          <span>Duration</span>
                          <span>{form.duration} hr(s)</span>
                        </div>
                        <div className="ev-price-row total">
                          <span>Total Amount</span>
                          <span>₹{totalAmount}</span>
                        </div>
                      </div>
                    )}

                    <button
                      className="btn-ev w-100 mt-2"
                      type="submit"
                      disabled={booking}
                    >
                      {booking ? (
                        <>
                          <i className="fa fa-spinner fa-spin me-2" />
                          Booking...
                        </>
                      ) : isAuthenticated ? (
                        <>
                          <i className="fa fa-bolt me-2" />
                          Book Now
                        </>
                      ) : (
                        <>
                          <i className="fa fa-sign-in me-2" />
                          Login to Book
                        </>
                      )}
                    </button>

                    {!isAuthenticated && (
                      <p
                        style={{
                          textAlign: "center",
                          fontSize: "12px",
                          color: "var(--grey)",
                          marginTop: "10px",
                        }}
                      >
                        <Link
                          to="/login"
                          style={{ color: "var(--green)", fontWeight: 600 }}
                        >
                          Login
                        </Link>{" "}
                        or{" "}
                        <Link
                          to="/register"
                          style={{ color: "var(--green)", fontWeight: 600 }}
                        >
                          Register
                        </Link>{" "}
                        to book
                      </p>
                    )}
                  </form>
                )}

                {/* Assurances */}
                <div
                  style={{
                    marginTop: "20px",
                    paddingTop: "16px",
                    borderTop: "1px solid #f0f0f0",
                  }}
                >
                  {[
                    { icon: "fa-shield", text: "Fully insured rides" },
                    { icon: "fa-undo", text: "Free cancellation anytime" },
                    { icon: "fa-lock", text: "Secure Razorpay payment" },
                  ].map((a, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                        fontSize: "12px",
                        color: "var(--grey)",
                      }}
                    >
                      <i
                        className={`fa ${a.icon}`}
                        style={{ color: "var(--green)" }}
                      />
                      {a.text}
                    </div>
                  ))}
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
