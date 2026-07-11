import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { getVehicles, getVehicleTypes, getAreas } from "../services/api";

const BACKEND = "http://localhost:8000";
const TYPE_ICONS = { Car: "fa-car", Bike: "fa-motorcycle", SUV: "fa-truck", Van: "fa-bus", default: "fa-bolt" };

export default function Vehicles({ isAuthenticated, setIsAuthenticated }) {
  const [vehicles, setVehicles]   = useState([]);
  const [types, setTypes]         = useState([]);
  const [areas, setAreas]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [activeType, setActiveType] = useState("All");
  const [selectedArea, setSelectedArea] = useState("");
  const [minPrice, setMinPrice]   = useState("");
  const [maxPrice, setMaxPrice]   = useState("");
  const [sortBy, setSortBy]       = useState("newest");
  const [searchParams]            = useSearchParams();
  const navigate = useNavigate();

  const fetchVehicles = useCallback(async (type, area, min, max) => {
    setLoading(true);
    try {
      const params = {};
      if (type && type !== "All") params.type = type;
      if (area) params.area_id = area;
      if (min) params.min_price = min;
      if (max) params.max_price = max;
      const res = await getVehicles(params);
      setVehicles(res.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const typeParam = searchParams.get("type") || "All";
    setActiveType(typeParam);

    Promise.all([getVehicleTypes(), getAreas()]).then(([tRes, aRes]) => {
      setTypes(tRes.data.data || []);
      setAreas(aRes.data.data || []);
    });

    fetchVehicles(typeParam, "", "", "");
  }, [searchParams]);

  const handleTypeChange = (type) => {
    setActiveType(type);
    fetchVehicles(type, selectedArea, minPrice, maxPrice);
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchVehicles(activeType, selectedArea, minPrice, maxPrice);
  };

  const handleClearFilters = () => {
    setSelectedArea(""); setMinPrice(""); setMaxPrice(""); setSearch(""); setSortBy("newest");
    fetchVehicles(activeType, "", "", "");
  };

  let filtered = vehicles.filter((v) =>
    v.name?.toLowerCase().includes(search.toLowerCase()) ||
    v.brand?.toLowerCase().includes(search.toLowerCase()) ||
    v.model?.toLowerCase().includes(search.toLowerCase()) ||
    v.area?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (sortBy === "price-asc") filtered = [...filtered].sort((a, b) => a.price_per_hour - b.price_per_hour);
  if (sortBy === "price-desc") filtered = [...filtered].sort((a, b) => b.price_per_hour - a.price_per_hour);
  if (sortBy === "range") filtered = [...filtered].sort((a, b) => b.range_km - a.range_km);

  const typeCounts = types.reduce((acc, t) => {
    acc[t] = vehicles.filter((v) => v.type === t).length;
    return acc;
  }, {});

  return (
    <>
      <Header isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} />

      {/* Page Banner */}
      <div className="ev-page-banner">
        <Container>
          <h1>Browse Vehicles</h1>
          <div className="ev-breadcrumb">
            <Link to="/">Home</Link> / Vehicles
            {activeType !== "All" && <> / {activeType}s</>}
          </div>
        </Container>
      </div>

      <section className="ev-section">
        <Container>
          {/* Type tabs */}
          <div className="ev-type-tabs mb-4">
            <button className={`ev-type-tab ${activeType === "All" ? "active" : ""}`} onClick={() => handleTypeChange("All")}>
              <i className="fa fa-th-large" />All Vehicles
              <span className="tab-count">{vehicles.length}</span>
            </button>
            {types.map((t) => (
              <button key={t} className={`ev-type-tab ${activeType === t ? "active" : ""}`} onClick={() => handleTypeChange(t)}>
                <i className={`fa ${TYPE_ICONS[t] || "fa-bolt"}`} />{t}s
                <span className="tab-count">{typeCounts[t] || 0}</span>
              </button>
            ))}
          </div>

          <Row className="g-4">
            {/* ── Sidebar Filters ── */}
            <Col lg={3}>
              <div style={{ background: "#fff", borderRadius: "14px", padding: "24px", boxShadow: "0 4px 20px rgba(0,0,0,.07)", border: "1px solid #f0f0f0", position: "sticky", top: "80px" }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h6 style={{ fontWeight: 700, color: "var(--dark)", marginBottom: 0 }}>
                    <i className="fa fa-sliders me-2" style={{ color: "var(--green)" }} />Filters
                  </h6>
                  {(selectedArea || minPrice || maxPrice || search) && (
                    <button onClick={handleClearFilters} style={{ background: "none", border: "none", color: "var(--green)", fontSize: "12px", cursor: "pointer", fontWeight: 600 }}>
                      Clear All
                    </button>
                  )}
                </div>

                <form onSubmit={handleFilter}>
                  {/* Search */}
                  <div className="ev-form-group">
                    <label>Search</label>
                    <div style={{ position: "relative" }}>
                      <input className="ev-input" placeholder="Name, brand, area..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: "36px" }} />
                      <i className="fa fa-search" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#aaa" }} />
                    </div>
                  </div>

                  {/* Area */}
                  <div className="ev-form-group">
                    <label>Pickup Area</label>
                    <select className="ev-select" value={selectedArea} onChange={(e) => setSelectedArea(e.target.value)}>
                      <option value="">All Areas</option>
                      {areas.map((a) => (
                        <option key={a._id} value={a._id}>{a.name}, {a.city_name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Price range */}
                  <div className="ev-form-group">
                    <label>Price Range (₹/hr)</label>
                    <div className="d-flex gap-2">
                      <input className="ev-input" type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} min="0" />
                      <input className="ev-input" type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} min="0" />
                    </div>
                  </div>

                  {/* Sort */}
                  <div className="ev-form-group">
                    <label>Sort By</label>
                    <select className="ev-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="newest">Newest First</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="range">Range: Highest First</option>
                    </select>
                  </div>

                  <button type="submit" className="btn-ev w-100">
                    <i className="fa fa-filter me-2" />Apply Filters
                  </button>
                </form>

                {/* Quick type filter in sidebar */}
                <div className="mt-4">
                  <h6 style={{ fontWeight: 600, color: "var(--dark)", fontSize: "14px", marginBottom: "12px" }}>Vehicle Type</h6>
                  {["All", ...types].map((t) => (
                    <div key={t} onClick={() => handleTypeChange(t)} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "8px 12px", borderRadius: "8px", cursor: "pointer", marginBottom: "4px",
                      background: activeType === t ? "var(--light-green)" : "transparent",
                      color: activeType === t ? "var(--green-dark)" : "var(--grey)",
                      fontWeight: activeType === t ? 600 : 400,
                      fontSize: "14px", transition: "all .2s",
                    }}>
                      <span><i className={`fa ${t === "All" ? "fa-th-large" : (TYPE_ICONS[t] || "fa-bolt")} me-2`} />{t === "All" ? "All Types" : `${t}s`}</span>
                      <span style={{ background: activeType === t ? "var(--green)" : "#f0f0f0", color: activeType === t ? "#fff" : "var(--grey)", padding: "1px 8px", borderRadius: "10px", fontSize: "11px" }}>
                        {t === "All" ? vehicles.length : (typeCounts[t] || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Col>

            {/* ── Vehicles Grid ── */}
            <Col lg={9}>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <p style={{ color: "var(--grey)", fontSize: "15px", marginBottom: 0 }}>
                  <strong style={{ color: "var(--dark)" }}>{filtered.length}</strong> vehicles found
                  {activeType !== "All" && <span> for <strong style={{ color: "var(--green)" }}>{activeType}s</strong></span>}
                </p>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="ev-spinner mx-auto" style={{ width: 44, height: 44, background: "transparent" }} />
                  <p className="mt-3" style={{ color: "var(--grey)" }}>Loading vehicles...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-5" style={{ background: "#fff", borderRadius: "14px", padding: "60px 20px" }}>
                  <i className="fa fa-car" style={{ fontSize: 64, color: "#ddd" }} />
                  <h4 className="mt-3" style={{ color: "var(--grey)" }}>No vehicles found</h4>
                  <p style={{ color: "#aaa" }}>Try adjusting your filters</p>
                  <button className="btn-ev mt-3" onClick={handleClearFilters}>Clear Filters</button>
                </div>
              ) : (
                <Row className="g-4">
                  {filtered.map((v) => (
                    <Col key={v._id} xs={12} sm={6} xl={4}>
                      <VehicleCard v={v} navigate={navigate} />
                    </Col>
                  ))}
                </Row>
              )}
            </Col>
          </Row>
        </Container>
      </section>

      <Footer />
    </>
  );
}

function VehicleCard({ v, navigate }) {
  return (
    <div className="ev-vehicle-card" onClick={() => navigate(`/vehicle/${v._id}`)} style={{ cursor: "pointer" }}>
      <div className="ev-vehicle-card-img">
        <img src={v.image ? `${BACKEND}${v.image}` : "/images/ev-vehicle.jpg"} alt={v.name}
          onError={(e) => { e.target.src = "/images/ev-vehicle.jpg"; }} />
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
          <div className="ev-spec-item"><i className="fa fa-tag" /><span>{v.vehicle_no}</span></div>
        </div>
        <div className="ev-vehicle-footer">
          <div className="ev-price">
            <span className="ev-price-amount">₹{v.price_per_hour}</span>
            <span className="ev-price-unit">per hour</span>
          </div>
          <span style={{ background: v.is_available === "YES" ? "var(--green)" : "#ccc", color: "#fff", padding: "8px 16px", borderRadius: "6px", fontSize: "13px", fontWeight: 600 }}>
            {v.is_available === "YES" ? "Book Now" : "Unavailable"}
          </span>
        </div>
      </div>
    </div>
  );
}
