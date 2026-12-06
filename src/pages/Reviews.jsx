"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Button,
  Spinner,
} from "react-bootstrap";
import {
  Star,
  StarFill,
  Clock,
  People,
  ChatDots,
  PersonCircle,
  ArrowClockwise,
  CalendarCheck,
} from "react-bootstrap-icons";
import { API_BASE_URL } from "../config/appConfig";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState(0);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });
  const [refreshing, setRefreshing] = useState(false);

  const token = localStorage.getItem("token");
  const businessId =
    localStorage.getItem("businessId") || localStorage.getItem("userId");

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000);
  };

  const fetchReviews = async () => {
    if (!token || !businessId) return;
    setRefreshing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/review/business-reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ business_id: Number(businessId) }),
      });
      const data = await res.json();
      if (data.status) {
        setReviews(data.data || []);
      } else {
        showAlert("danger", data.message || "Failed to load reviews");
      }
    } catch (err) {
      console.error("Reviews fetch error:", err);
      showAlert("danger", "Error loading reviews");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const avgRating = reviews.length
    ? (
        reviews.reduce((s, r) => s + Number(r.experience || 0), 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const ratingDistribution = [0, 0, 0, 0, 0];
  reviews.forEach((r) => {
    const idx = Math.floor(Number(r.experience || 0)) - 1;
    if (idx >= 0 && idx < 5) ratingDistribution[idx]++;
  });

  const filteredReviews = filterRating
    ? reviews.filter(
        (r) => Math.floor(Number(r.experience || 0)) === filterRating,
      )
    : reviews;

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <StarFill key={i} className="text-warning" size={14} />
        ) : (
          <Star key={i} className="text-muted" size={14} />
        ),
      );
    }
    return stars;
  };

  const renderDetailedStars = (val) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= val ? (
          <StarFill key={i} style={{ color: "#f6c23e" }} size={10} />
        ) : (
          <Star key={i} className="text-muted" size={10} />
        ),
      );
    }
    return stars;
  };

  return (
    <Container fluid className="px-4 pb-4">
      {alert.show && (
        <div
          className={`alert alert-${alert.type} alert-dismissible fade show border-0 shadow-sm rounded-3`}
          role="alert"
        >
          {alert.message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setAlert({ show: false })}
          />
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#2c3e50" }}>
            Customer Reviews
          </h2>
          <p className="text-muted mb-0 small">
            All reviews and ratings received for your business
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill d-flex align-items-center gap-1"
            onClick={fetchReviews}
            disabled={refreshing}
          >
            <ArrowClockwise className={refreshing ? "spin" : ""} /> Refresh
          </Button>
          <Badge
            className="px-3 py-2 rounded-pill d-flex align-items-center gap-1 border-0"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}
          >
            <ChatDots /> {reviews.length} Reviews
          </Badge>
        </div>
      </div>

      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card
            className="border-0 shadow-sm h-100"
            style={{ borderRadius: 14, overflow: "hidden" }}
          >
            <div
              style={{
                height: 4,
                background: "linear-gradient(90deg, #f6c23e, #f59e0b)",
              }}
            />
            <Card.Body className="p-4 text-center">
              <h1
                className="fw-bold mb-1"
                style={{ color: "#f6c23e", fontSize: 42 }}
              >
                {avgRating}
              </h1>
              <div className="mb-2 d-flex justify-content-center gap-1">
                {renderStars(Math.round(parseFloat(avgRating)))}
              </div>
              <p className="text-muted mb-0 small">Average Rating</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card
            className="border-0 shadow-sm h-100"
            style={{ borderRadius: 14, overflow: "hidden" }}
          >
            <div
              style={{
                height: 4,
                background: "linear-gradient(90deg, #667eea, #764ba2)",
              }}
            />
            <Card.Body className="p-4">
              <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <StarFill size={14} style={{ color: "#f6c23e" }} /> Rating
                Distribution
              </h6>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = ratingDistribution[star - 1] || 0;
                const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                return (
                  <div
                    key={star}
                    className="d-flex align-items-center gap-2 mb-2"
                  >
                    <small
                      className="fw-medium"
                      style={{ minWidth: 24, color: "#2c3e50" }}
                    >
                      {star}
                    </small>
                    <StarFill size={12} className="text-warning" />
                    <div className="flex-grow-1">
                      <div
                        className="progress"
                        style={{
                          height: 8,
                          backgroundColor: "#f0f0f0",
                          borderRadius: 4,
                        }}
                      >
                        <div
                          className="progress-bar"
                          style={{
                            width: `${pct}%`,
                            background:
                              "linear-gradient(90deg, #f6c23e, #f4a62a)",
                            borderRadius: 4,
                          }}
                        />
                      </div>
                    </div>
                    <small
                      className="text-muted"
                      style={{ minWidth: 24, textAlign: "right" }}
                    >
                      {count}
                    </small>
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card
            className="border-0 shadow-sm h-100 text-white"
            style={{
              borderRadius: 14,
              overflow: "hidden",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
          >
            <Card.Body className="p-4 d-flex flex-column align-items-center justify-content-center text-center">
              <div
                className="p-2 rounded-circle mb-2"
                style={{ background: "rgba(255,255,255,0.2)" }}
              >
                <People className="text-white" size={28} />
              </div>
              <h3 className="fw-bold mb-0 text-white">{reviews.length}</h3>
              <p
                className="mb-0 small"
                style={{ color: "rgba(255,255,255,0.75)" }}
              >
                Total Reviews
              </p>
              <Badge
                bg="light"
                text="dark"
                className="mt-2 rounded-pill px-3 py-1 border-0"
                style={{
                  fontSize: 11,
                  background: "rgba(255,255,255,0.85)",
                  color: "#667eea",
                }}
              >
                <Clock className="me-1" size={11} /> All time
              </Badge>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card
        className="border-0 shadow-sm mb-4"
        style={{ borderRadius: 14, overflow: "hidden" }}
      >
        <Card.Body className="p-3">
          <div className="d-flex gap-2 flex-wrap">
            <Button
              variant={filterRating === 0 ? "primary" : "outline-secondary"}
              size="sm"
              className="rounded-pill px-3"
              style={
                filterRating === 0
                  ? {
                      background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      border: "none",
                    }
                  : {}
              }
              onClick={() => setFilterRating(0)}
            >
              All Reviews
            </Button>
            {[5, 4, 3, 2, 1].map((star) => (
              <Button
                key={star}
                variant={
                  filterRating === star ? "primary" : "outline-secondary"
                }
                size="sm"
                className="d-flex align-items-center gap-1 rounded-pill"
                onClick={() => setFilterRating(star)}
                style={
                  filterRating === star
                    ? {
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        border: "none",
                      }
                    : {}
                }
              >
                <StarFill size={12} /> {star}
              </Button>
            ))}
          </div>
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading reviews...</p>
        </div>
      ) : filteredReviews.length === 0 ? (
        <Card className="border-0 shadow-sm" style={{ borderRadius: 14 }}>
          <Card.Body className="text-center py-5">
            <ChatDots size={48} className="text-muted mb-3 opacity-50" />
            <h5 className="text-muted">No Reviews Yet</h5>
            <p className="text-muted small">
              Customers haven't reviewed your business yet
            </p>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {filteredReviews.map((r, i) => (
            <Col md={6} key={r.id || i}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{
                  borderRadius: 14,
                  overflow: "hidden",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow =
                    "0 12px 30px rgba(0,0,0,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "";
                }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #667eea, #764ba2)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                        style={{
                          width: 46,
                          height: 46,
                          background:
                            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                          fontSize: 18,
                          overflow: "hidden",
                        }}
                      >
                        {r.user_image ? (
                          <img
                            src={r.user_image}
                            alt=""
                            className="w-100 h-100"
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          r.user_name?.charAt(0)?.toUpperCase() || "U"
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h6
                          className="mb-0 fw-semibold"
                          style={{ color: "#2c3e50", fontSize: 15 }}
                        >
                          {r.user_name || "Customer"}
                        </h6>
                        <div className="d-flex align-items-center gap-2">
                          {r.user_mobile && (
                            <small
                              className="text-muted"
                              style={{ fontSize: 11 }}
                            >
                              {r.user_mobile}
                            </small>
                          )}
                          <small
                            className="text-muted d-flex align-items-center gap-1"
                            style={{ fontSize: 11 }}
                          >
                            <Clock size={10} />{" "}
                            {r.days_ago ? `${r.days_ago}d ago` : ""}
                          </small>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex gap-1 flex-shrink-0">
                      {renderStars(Number(r.experience || 0))}
                    </div>
                  </div>

                  {r.review_text && (
                    <div
                      className="p-3 rounded-3 mb-3"
                      style={{ backgroundColor: "#f8f9fa" }}
                    >
                      <p
                        className="text-muted small mb-0"
                        style={{
                          lineHeight: 1.6,
                          fontStyle: "italic",
                          color: "#495057",
                        }}
                      >
                        "{r.review_text}"
                      </p>
                    </div>
                  )}

                  <div
                    className="d-flex flex-wrap gap-2 pt-2 border-top"
                    style={{ borderColor: "#f0f0f0" }}
                  >
                    {[
                      { key: "experience", label: "Experience" },
                      // { key: "expectation", label: "Expectation" },
                      // { key: "recommend", label: "Recommend" },
                      // { key: "fair_money", label: "Value" },
                      // { key: "interaction", label: "Service" },
                    ].map((item) => (
                      <div
                        key={item.key}
                        className="d-flex align-items-center gap-1 px-2 py-1 rounded"
                        style={{ backgroundColor: "#f8f9fa" }}
                      >
                        <small className="text-muted" style={{ fontSize: 10 }}>
                          {item.label}
                        </small>
                        <div className="d-flex gap-0">
                          {renderDetailedStars(Number(r[item.key] || 0))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        .spin { animation: spin 1s linear infinite }
      `}</style>
    </Container>
  );
};

export default Reviews;
