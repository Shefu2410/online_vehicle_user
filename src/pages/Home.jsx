import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { getVehicleTypes, getVehicles, getAreas, getFeedbacks } from "../services/api";

const BACKEND = "http://localhost:8000";

const TYPE_ICONS = { Car: "fa-car", Bike: "fa-motorcycle", SUV: "fa-truck", Van: "fa-bus", default: "fa-bolt" };
const TYPE_COLORS = { Car: "#87C332", Bike: "#052730", SUV: "#69A316", Van: "#0a3d4a" };

export default function Home({ isAuthenticated, setIsAuthenticated }) {
  const [types, setTypes]       = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [activeType, setActiveType] = useState("All");
  const [loading, setLoading]   = useState(true);
  const [slide, setSlide]       = useState(0);
  const navigate = useNavigate();

  const heroSlides = [
    { tag: "Electric Vehicle Rentals", title: "Drive the Future,", accent: "Today", sub: "Rent premium electric vehicles by the hour. Zero emissions, maximum thrill. Available across Ahmedabad, Surat & Vadodara." },
    { tag: "100% Electric Fleet", title: "Go Green,", accent: "Go Far", sub: "Our curated fleet of EVs offers unmatched range and comfort. From city bikes to long-range SUVs — we have it all." },
    { tag: "Instant Booking", title: "Book in Seconds,", accent: "Drive in Minutes", sub: "Simple online booking with real-time availability. No paperwork, no hassle. Just pick up and go." },
  ];

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [typesRes, vehiclesRes, fbRes] = await Promise.all([
          getVehicleTypes(), getVehicles(), getFeedbacks()
        ]);
        setTypes(typesRes.data.data || []);
        setVehicles(vehiclesRes.data.data || []);
        setFeedbacks((fbRes.data.data || []).slice(0, 6));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();

    const timer = setInterval(() => setSlide((p) => (p + 1) % heroSlides.length), 4500);
    return () => clearInterval(timer);
  }, []);

  const filteredVehicles = activeType === "All"
    ? vehicles.slice(0, 8)
    : vehicles.filter((v) => v.type === activeType).slice(0, 8);

  const typeCounts = types.reduce((acc, t) => {
    acc[t] = vehicles.filter((v) => v.type === t).length;
    return acc;
  }, {});

  return (
    <>
      <Header isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} />

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="ev-hero">
        <Container>
          <Row className="align-items-center min-vh-85 py-5">
            <Col lg={7} className="ev-hero-content">
              <div className="ev-hero-badge">
                <i className="fa fa-bolt me-2" />{heroSlides[slide].tag}
              </div>
              <h1 className="mb-4">
                {heroSlides[slide].title}<br />
                <span>{heroSlides[slide].accent}</span>
              </h1>
              <p className="mb-5">{heroSlides[slide].sub}</p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/vehicles" className="btn-ev">
                  <i className="fa fa-search me-2" />Browse Vehicles
                </Link>
                <Link to="/register" className="btn-ev-outline">
                  <i className="fa fa-user-plus me-2" />Join Free
                </Link>
              </div>

              {/* Slide dots */}
              <div className="d-flex gap-2 mt-5">
                {heroSlides.map((_, i) => (
                  <button key={i} onClick={() => setSlide(i)}
                    style={{ width: i === slide ? 28 : 10, height: 10, borderRadius: 5, border: "none", background: i === slide ? "#87C332" : "rgba(255,255,255,.3)", transition: "all .3s", cursor: "pointer" }}
                  />
                ))}
              </div>
            </Col>

            <Col lg={5} className="d-none d-lg-flex justify-content-end position-relative">
              <div style={{ position: "relative" }}>
                <img src="/images/freepik__background__84520.png" alt="EV" style={{ maxHeight: "420px", filter: "drop-shadow(0 20px 40px rgba(135,195,50,.3))" }}
                  onError={(e) => { e.target.src = "/images/ev-vehicle.jpg"; e.target.style.borderRadius = "14px"; }} />
                {/* Floating badge */}
                <div style={{ position: "absolute", top: "10%", left: "-30px", background: "#fff", borderRadius: "12px", padding: "12px 18px", boxShadow: "0 8px 30px rgba(0,0,0,.15)", minWidth: "140px" }}>
                  <div style={{ fontSize: "22px", fontWeight: 800, color: "#87C332" }}>₹80<span style={{ fontSize: "13px", color: "#676767" }}>/hr</span></div>
                  <div style={{ fontSize: "12px", color: "#676767" }}>Starting Price</div>
                </div>
                <div style={{ position: "absolute", bottom: "15%", right: "-20px", background: "#87C332", borderRadius: "12px", padding: "12px 18px", color: "#fff", minWidth: "140px" }}>
                  <div style={{ fontSize: "22px", fontWeight: 800 }}>500+</div>
                  <div style={{ fontSize: "12px", opacity: 0.9 }}>KM Range</div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ── Stats Strip ─────────────────────────────────────── */}
      <div className="ev-stats">
        <Container>
          <Row className="gy-3">
            {[
              { num: "200+", label: "Vehicles Available" },
              { num: "5,000+", label: "Happy Customers" },
              { num: "3", label: "Cities Covered" },
              { num: "4.8★", label: "Average Rating" },
            ].map((s, i) => (
              <Col key={i} xs={6} md={3} className="ev-stat-item">
                <div className="ev-stat-num">{s.num}</div>
                <div className="ev-stat-label">{s.label}</div>
              </Col>
            ))}
          </Row>
        </Container>
      </div>

      {/* ── Vehicle Types as Category Cards ─────────────────── */}
      <section className="ev-section ev-bg-light">
        <Container>
          <div className="text-center mb-5">
            <span className="section-badge">Explore by Type</span>
            <h2 className="section-title">Browse <span>Vehicle Categories</span></h2>
            <p className="section-sub mx-auto mt-3">
              Choose from our diverse fleet of electric vehicles — from nimble city bikes
              to spacious family SUVs.
            </p>
          </div>
          <Row className="g-4 justify-content-center">
            {/* All types card */}
            <Col xs={6} md={4} lg={3}>
              <div
                onClick={() => { setActiveType("All"); document.getElementById("vehicles-section")?.scrollIntoView({ behavior: "smooth" }); }}
                style={{
                  background: activeType === "All" ? "var(--dark)" : "#fff",
                  borderRadius: "16px", padding: "32px 20px", textAlign: "center",
                  cursor: "pointer", transition: "all .3s",
                  border: activeType === "All" ? "2px solid var(--dark)" : "2px solid #f0f0f0",
                  boxShadow: activeType === "All" ? "0 12px 40px rgba(5,39,48,.25)" : "0 4px 20px rgba(0,0,0,.06)",
                }}
              >
                <div style={{ fontSize: "40px", marginBottom: "12px" }}>⚡</div>
                <h5 style={{ fontWeight: 700, color: activeType === "All" ? "#fff" : "var(--black)", marginBottom: "4px" }}>All Vehicles</h5>
                <p style={{ fontSize: "13px", color: activeType === "All" ? "rgba(255,255,255,.7)" : "var(--grey)", marginBottom: 0 }}>{vehicles.length} available</p>
              </div>
            </Col>

            {types.map((type) => (
              <Col key={type} xs={6} md={4} lg={3}>
                <div
                  onClick={() => { setActiveType(type); document.getElementById("vehicles-section")?.scrollIntoView({ behavior: "smooth" }); }}
                  style={{
                    background: activeType === type ? TYPE_COLORS[type] || "#69A316" : "#fff",
                    borderRadius: "16px", padding: "32px 20px", textAlign: "center",
                    cursor: "pointer", transition: "all .3s",
                    border: `2px solid ${activeType === type ? (TYPE_COLORS[type] || "#69A316") : "#f0f0f0"}`,
                    boxShadow: activeType === type ? `0 12px 40px ${(TYPE_COLORS[type] || "#69A316")}40` : "0 4px 20px rgba(0,0,0,.06)",
                    transform: activeType === type ? "translateY(-4px)" : "none",
                  }}
                >
                  <div style={{ fontSize: "36px", marginBottom: "12px", color: activeType === type ? "#fff" : (TYPE_COLORS[type] || "#87C332") }}>
                    <i className={`fa ${TYPE_ICONS[type] || TYPE_ICONS.default}`} />
                  </div>
                  <h5 style={{ fontWeight: 700, color: activeType === type ? "#fff" : "var(--black)", marginBottom: "4px" }}>
                    {type}s
                  </h5>
                  <p style={{ fontSize: "13px", color: activeType === type ? "rgba(255,255,255,.8)" : "var(--grey)", marginBottom: 0 }}>
                    {typeCounts[type] || 0} vehicles
                  </p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ── Vehicles Grid ────────────────────────────────────── */}
      <section className="ev-section" id="vehicles-section">
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-5 gap-3">
            <div>
              <span className="section-badge">Our Fleet</span>
              <h2 className="section-title">
                {activeType === "All" ? "Available " : `${activeType} `}
                <span>Vehicles</span>
              </h2>
            </div>
            <Link to="/vehicles" className="btn-ev-dark" style={{ whiteSpace: "nowrap" }}>
              View All <i className="fa fa-arrow-right ms-1" />
            </Link>
          </div>

          {/* Type filter tabs */}
          <div className="ev-type-tabs mb-4">
            <button className={`ev-type-tab ${activeType === "All" ? "active" : ""}`} onClick={() => setActiveType("All")}>
              <i className="fa fa-bolt" />All
              <span className="tab-count">{vehicles.length}</span>
            </button>
            {types.map((t) => (
              <button key={t} className={`ev-type-tab ${activeType === t ? "active" : ""}`} onClick={() => setActiveType(t)}>
                <i className={`fa ${TYPE_ICONS[t] || "fa-bolt"}`} />{t}
                <span className="tab-count">{typeCounts[t] || 0}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="ev-spinner mx-auto" style={{ width: 40, height: 40, background: "transparent" }} />
              <p className="mt-3" style={{ color: "var(--grey)" }}>Loading vehicles...</p>
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="text-center py-5">
              <i className="fa fa-car" style={{ fontSize: 56, color: "#ddd" }} />
              <h4 className="mt-3" style={{ color: "var(--grey)" }}>No {activeType} vehicles available</h4>
            </div>
          ) : (
            <Row className="g-4">
              {filteredVehicles.map((v) => (
                <Col key={v._id} xs={12} sm={6} lg={3}>
                  <VehicleCard vehicle={v} onClick={() => navigate(`/vehicle/${v._id}`)} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* ── How It Works ─────────────────────────────────────── */}
      <section className="ev-section ev-bg-light">
        <Container>
          <div className="text-center mb-5">
            <span className="section-badge">Simple Process</span>
            <h2 className="section-title">How It <span>Works</span></h2>
          </div>
          <Row className="g-4">
            {[
              { step: "01", icon: "fa-search", title: "Browse & Filter", desc: "Explore our fleet by vehicle type, area, or price. Find the perfect EV for your journey." },
              { step: "02", icon: "fa-calendar-check-o", title: "Book Instantly", desc: "Select your pickup time and rental duration. Book in seconds with real-time availability." },
              { step: "03", icon: "fa-credit-card", title: "Pay Securely", desc: "Complete payment via Razorpay — UPI, cards, net banking all supported." },
              { step: "04", icon: "fa-car", title: "Drive & Enjoy", desc: "Pick up your EV at the designated location and enjoy a clean, smooth ride." },
            ].map((s, i) => (
              <Col key={i} xs={12} sm={6} lg={3}>
                <div className="ev-feature-card">
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--green)", letterSpacing: "2px", marginBottom: "12px" }}>{s.step}</div>
                  <div className="ev-feature-icon">
                    <i className={`fa ${s.icon}`} />
                  </div>
                  <h5 style={{ fontWeight: 700, color: "var(--dark)", marginBottom: "10px" }}>{s.title}</h5>
                  <p style={{ color: "var(--grey)", fontSize: "14px", lineHeight: 1.7, marginBottom: 0 }}>{s.desc}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ── Why Choose EV ────────────────────────────────────── */}
      <section className="ev-section" style={{ background: "var(--dark)" }}>
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={5}>
              <span className="section-badge">Why Go Electric</span>
              <h2 className="section-title" style={{ color: "#fff" }}>
                Better for You, <span>Better for Earth</span>
              </h2>
              <p className="section-sub mt-3" style={{ color: "rgba(255,255,255,.65)" }}>
                Electric vehicles offer lower running costs, a smoother ride, and zero tailpipe
                emissions. Join the clean mobility revolution today.
              </p>
              <div className="d-flex flex-column gap-3 mt-4">
                {[
                  { icon: "fa-leaf", title: "Zero Emissions", desc: "100% electric — no CO₂, no pollution" },
                  { icon: "fa-rupee", title: "Cost Effective", desc: "Up to 60% cheaper than petrol per km" },
                  { icon: "fa-bolt", title: "Instant Torque", desc: "Smooth, responsive acceleration" },
                ].map((f, i) => (
                  <div key={i} className="d-flex gap-3 align-items-start">
                    <div style={{ width: 44, height: 44, borderRadius: "10px", background: "rgba(135,195,50,.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "#87C332", fontSize: "18px" }}>
                      <i className={`fa ${f.icon}`} />
                    </div>
                    <div>
                      <h6 style={{ color: "#fff", marginBottom: "2px", fontWeight: 600 }}>{f.title}</h6>
                      <p style={{ color: "rgba(255,255,255,.55)", fontSize: "13px", marginBottom: 0 }}>{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Col>
            <Col lg={7}>
              <Row className="g-3">
                {[
                  { icon: "fa-shield", label: "Insured Rides", color: "#87C332" },
                  { icon: "fa-headphones", label: "24/7 Support", color: "#052730" },
                  { icon: "fa-map-marker", label: "Multi-City", color: "#69A316" },
                  { icon: "fa-star", label: "Top Rated", color: "#0a3d4a" },
                ].map((f, i) => (
                  <Col key={i} xs={6}>
                    <div style={{ background: "rgba(255,255,255,.05)", borderRadius: "14px", padding: "24px", border: "1px solid rgba(255,255,255,.08)", textAlign: "center" }}>
                      <i className={`fa ${f.icon}`} style={{ fontSize: 32, color: f.color === "#87C332" ? "#87C332" : "#87C332", marginBottom: 12 }} />
                      <p style={{ color: "#fff", fontWeight: 600, marginBottom: 0 }}>{f.label}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ── Testimonials ─────────────────────────────────────── */}
      {feedbacks.length > 0 && (
        <section className="ev-section ev-bg-light">
          <Container>
            <div className="text-center mb-5">
              <span className="section-badge">Customer Reviews</span>
              <h2 className="section-title">What Our <span>Riders Say</span></h2>
            </div>
            <Row className="g-4">
              {feedbacks.map((fb, i) => (
                <Col key={fb._id || i} xs={12} md={6} lg={4}>
                  <div className="ev-testimonial-card">
                    <div className="ev-stars">
                      {[...Array(5)].map((_, s) => (
                        <i key={s} className={`fa ${s < Math.round(fb.rating) ? "fa-star" : "fa-star-o"}`} />
                      ))}
                      <span style={{ color: "var(--grey)", fontSize: "12px", marginLeft: 6 }}>({fb.rating}/5)</span>
                    </div>
                    <p className="ev-testimonial-text">
                      "{fb.feedback?.slice(0, 120)}{fb.feedback?.length > 120 ? "..." : ""}"
                    </p>
                    <div className="ev-testimonial-user">
                      {fb.user?.image ? (
                        <img src={`${BACKEND}${fb.user.image}`} alt={fb.user?.name}
                          className="ev-testimonial-avatar"
                          onError={(e) => { e.target.src = `/images/review${(i % 4) + 1}.jpg`; }} />
                      ) : (
                        <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#87C332,#69A316)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                          {fb.user?.name?.charAt(0).toUpperCase() || "U"}
                        </div>
                      )}
                      <div>
                        <div className="ev-testimonial-name">{fb.user?.name || "Anonymous"}</div>
                        {fb.vehicle?.name && (
                          <div className="ev-testimonial-vehicle">
                            <i className="fa fa-car me-1" />{fb.vehicle.name}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </Container>
        </section>
      )}

      {/* ── CTA Banner ───────────────────────────────────────── */}
      <section style={{ background: "linear-gradient(90deg, #87C332 0%, #69A316 100%)", padding: "60px 0" }}>
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={8}>
              <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "32px", marginBottom: "8px" }}>
                Ready to Ride Electric?
              </h2>
              <p style={{ color: "rgba(255,255,255,.85)", fontSize: "16px", marginBottom: 0 }}>
                Join thousands of riders who have already switched to clean, affordable EV rentals.
              </p>
            </Col>
            <Col lg={4} className="text-lg-end">
              <Link to={isAuthenticated ? "/vehicles" : "/register"} className="btn-ev-outline" style={{ fontSize: "15px", padding: "14px 36px" }}>
                {isAuthenticated ? "Browse Vehicles" : "Get Started Free"}
                <i className="fa fa-arrow-right ms-2" />
              </Link>
            </Col>
          </Row>
        </Container>
      </section>

      <Footer />
    </>
  );
}

// ── Vehicle Card Component ─────────────────────────────────
function VehicleCard({ vehicle: v, onClick }) {
  const BACKEND = "http://localhost:8000";
  return (
    <div className="ev-vehicle-card" onClick={onClick} style={{ cursor: "pointer" }}>
      <div className="ev-vehicle-card-img">
        <img
          src={v.image ? `${BACKEND}${v.image}` : "/images/ev-vehicle.jpg"}
          alt={v.name}
          onError={(e) => { e.target.src = "/images/ev-vehicle.jpg"; }}
        />
        <span className="ev-vehicle-type-badge">{v.type}</span>
        <span className={`ev-avail-badge ${v.is_available === "YES" ? "avail" : "unavail"}`}>
          {v.is_available === "YES" ? "Available" : "Booked"}
        </span>
      </div>
      <div className="ev-vehicle-body">
        <div className="ev-vehicle-name">{v.name}</div>
        <div className="ev-vehicle-brand">{v.brand} · {v.model}</div>
        <div className="ev-vehicle-specs">
          <div className="ev-spec-item"><i className="fa fa-battery-full" /><span><strong>{v.battery}</strong></span></div>
          <div className="ev-spec-item"><i className="fa fa-road" /><span><strong>{v.range_km} km</strong></span></div>
          <div className="ev-spec-item"><i className="fa fa-map-marker" /><span>{v.area?.name || "—"}</span></div>
          <div className="ev-spec-item"><i className="fa fa-tag" /><span>{v.area?.city_name || "—"}</span></div>
        </div>
        <div className="ev-vehicle-footer">
          <div className="ev-price">
            <span className="ev-price-amount">₹{v.price_per_hour}</span>
            <span className="ev-price-unit">per hour</span>
          </div>
          <span style={{ background: "var(--green)", color: "#fff", padding: "8px 16px", borderRadius: "6px", fontSize: "13px", fontWeight: 600 }}>
            Book Now <i className="fa fa-arrow-right ms-1" />
          </span>
        </div>
      </div>
    </div>
  );
}
