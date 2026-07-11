import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Navbar, Nav, Container, NavDropdown } from "react-bootstrap";
import { toast } from "react-toastify";
import { logout } from "../services/api";

export default function Header({ isAuthenticated, setIsAuthenticated }) {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsAuthenticated(false);
      toast.success("Logged out successfully!");
      navigate("/");
    } catch {
      toast.error("Logout failed!");
    }
  };

  const isActive = (path) => (location.pathname === path ? "active" : "");

  return (
    <>
      {/* Top Bar */}
      <div className="ev-topbar d-none d-lg-block">
        <Container>
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex gap-4">
              <span>
                <i className="fa fa-envelope-o me-2" />
                support@evdrivex.com
              </span>
              <span>
                <i className="fa fa-clock-o me-2" />
                Mon–Sat 9:00 – 18:00
              </span>
            </div>
            <div className="d-flex gap-3">
              {["facebook", "twitter", "instagram", "linkedin"].map((s) => (
                <a key={s} href={`#${s}`}>
                  <i className={`fa fa-${s}`} />
                </a>
              ))}
            </div>
          </div>
        </Container>
      </div>

      {/* Main Navbar */}
      <Navbar
        expand="lg"
        className="ev-navbar"
        style={{
          transition: "all .3s",
          boxShadow: scrolled ? "0 4px 30px rgba(0,0,0,.4)" : "none",
        }}
      >
        <Container>
          {/* Logo */}
          <Navbar.Brand as={Link} to="/">
            <img
              src="/images/ev-logo-04.png"
              alt="EVDriveX"
              style={{ height: "42px" }}
            />
          </Navbar.Brand>

          {/* Mobile toggle */}
          <Navbar.Toggle aria-controls="ev-nav" />

          <Navbar.Collapse id="ev-nav">
            <Nav className="mx-auto">
              <Nav.Link as={Link} to="/" className={isActive("/")}>
                Home
              </Nav.Link>
              <Nav.Link
                as={Link}
                to="/vehicles"
                className={isActive("/vehicles")}
              >
                Vehicles
              </Nav.Link>

              {/* Browse by Type dropdown */}
              <NavDropdown
                title="Browse Types"
                id="browse-dropdown"
                renderOnMount
              >
                <NavDropdown.Item as={Link} to="/vehicles?type=Car">
                  <i className="fa fa-car me-2" style={{ color: "#87C332" }} />
                  Cars
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/vehicles?type=Bike">
                  <i
                    className="fa fa-motorcycle me-2"
                    style={{ color: "#87C332" }}
                  />
                  Bikes
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/vehicles?type=SUV">
                  <i
                    className="fa fa-truck me-2"
                    style={{ color: "#87C332" }}
                  />
                  SUVs
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item as={Link} to="/vehicles">
                  <i
                    className="fa fa-th-large me-2"
                    style={{ color: "#87C332" }}
                  />
                  All Vehicles
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>

            {/* Right side */}
            <Nav className="ms-auto align-items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Nav.Link
                    as={Link}
                    to="/my-bookings"
                    className={isActive("/my-bookings")}
                  >
                    <i className="fa fa-calendar me-1" />
                    My Bookings
                  </Nav.Link>
                  <Nav.Link
                    as={Link}
                    to="/profile"
                    className={isActive("/my-bookings")}
                  >
                    <i className="fa fa-user me-2" />
                    My Profile
                  </Nav.Link>
                  <Nav.Link onClick={handleLogout} className="text-danger">
                    <i className="fa fa-sign-out me-2" />
                    Logout
                  </Nav.Link>
                </>
              ) : (
                <>
                  <Nav.Link as={Link} to="/login">
                    Login
                  </Nav.Link>
                  <Link
                    to="/register"
                    className="btn-ev ms-2"
                    style={{ padding: "9px 22px", fontSize: "13px" }}
                  >
                    Register
                  </Link>
                </>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  );
}
