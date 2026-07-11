import React from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";

export default function Footer() {
  return (
    <footer className="ev-footer">
      <Container>
        <Row className="gy-5">
          {/* Brand */}
          <Col lg={4} md={6}>
            <div className="ev-footer-logo">
              <img src="/images/ev-logo-04.png" alt="EVDriveX" />
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.8, marginBottom: "20px" }}>
              Experience the future of travel with our premium electric vehicle
              rental platform. Clean, smart, and affordable mobility for everyone.
            </p>
            <div className="ev-social">
              {["facebook", "twitter", "instagram", "linkedin", "youtube"].map((s) => (
                <a key={s} href={`#${s}`}><i className={`fa fa-${s}`} /></a>
              ))}
            </div>
          </Col>

          {/* Quick Links */}
          <Col lg={2} md={6}>
            <h6>Quick Links</h6>
            <ul>
              {[
                { label: "Home", to: "/" },
                { label: "All Vehicles", to: "/vehicles" },
                { label: "My Bookings", to: "/my-bookings" },
                { label: "My Profile", to: "/profile" },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>
                    <i className="fa fa-angle-right me-2" style={{ color: "#87C332" }} />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Col>

          {/* Vehicle Types */}
          <Col lg={3} md={6}>
            <h6>Vehicle Types</h6>
            <ul>
              {[
                { label: "Electric Cars", type: "Car", icon: "car" },
                { label: "Electric Bikes", type: "Bike", icon: "motorcycle" },
                { label: "Electric SUVs", type: "SUV", icon: "truck" },
              ].map((t) => (
                <li key={t.type}>
                  <Link to={`/vehicles?type=${t.type}`}>
                    <i className={`fa fa-${t.icon} me-2`} style={{ color: "#87C332" }} />
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Col>

          {/* Contact */}
          <Col lg={3} md={6}>
            <h6>Contact Us</h6>
            <ul>
              <li style={{ marginBottom: "12px" }}>
                <i className="fa fa-map-marker me-2" style={{ color: "#87C332" }} />
                Navrangpura, Ahmedabad, Gujarat
              </li>
              <li style={{ marginBottom: "12px" }}>
                <a href="tel:+919999999999">
                  <i className="fa fa-phone me-2" style={{ color: "#87C332" }} />
                  +91-99999-99999
                </a>
              </li>
              <li style={{ marginBottom: "12px" }}>
                <a href="mailto:support@evdrivex.com">
                  <i className="fa fa-envelope-o me-2" style={{ color: "#87C332" }} />
                  support@evdrivex.com
                </a>
              </li>
              <li>
                <i className="fa fa-clock-o me-2" style={{ color: "#87C332" }} />
                Mon–Sat: 9:00 AM – 6:00 PM
              </li>
            </ul>
          </Col>
        </Row>
      </Container>

      {/* Bottom bar */}
      <div className="ev-footer-bottom mt-5">
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <p className="mb-0">© {new Date().getFullYear()} EVDriveX. All rights reserved.</p>
            <div className="d-flex gap-3">
              <a href="#privacy" style={{ color: "rgba(255,255,255,.5)", fontSize: "13px" }}>Privacy Policy</a>
              <a href="#terms" style={{ color: "rgba(255,255,255,.5)", fontSize: "13px" }}>Terms of Service</a>
            </div>
          </div>
        </Container>
      </div>

      {/* Scroll to top */}
      <button className="ev-scroll-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <i className="fa fa-angle-up" />
      </button>
    </footer>
  );
}
