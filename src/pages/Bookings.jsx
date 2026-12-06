"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Button,
  Form,
  Modal,
  Spinner,
} from "react-bootstrap";
import {
  CalendarCheck,
  Clock,
  CheckCircle,
  XCircle,
  HourglassSplit,
  People,
  Scissors,
  Trophy,
  Search,
  ArrowClockwise,
  InfoCircle,
  Lightbulb,
  CurrencyRupee,
  Person,
  Telephone,
  ChevronRight,
} from "react-bootstrap-icons";
import { API_BASE_URL } from "../config/appConfig";

const STATUS_STYLES = {
  pending: {
    bg: "warning",
    color: "#f6c23e",
    icon: HourglassSplit,
    label: "Pending",
    gradient: "linear-gradient(90deg, #f6c23e, #dda20a)",
  },
  accepted: {
    bg: "success",
    color: "#1cc88a",
    icon: CheckCircle,
    label: "Confirmed",
    gradient: "linear-gradient(90deg, #1cc88a, #13855c)",
  },
  rejected: {
    bg: "danger",
    color: "#e74a3c",
    icon: XCircle,
    label: "Rejected",
    gradient: "linear-gradient(90deg, #e74a3c, #c0392b)",
  },
  cancelled: {
    bg: "secondary",
    color: "#858796",
    icon: XCircle,
    label: "Cancelled",
    gradient: "linear-gradient(90deg, #858796, #6c757d)",
  },
};

const CATEGORY_CONFIG = {
  salon: { emoji: "💇", label: "SALON", color: "#667eea" },
  turf: { emoji: "⚽", label: "TURF", color: "#36b9cc" },
  garage: { emoji: "🔧", label: "GARAGE", color: "#607D8B" },
  restaurant: { emoji: "🍽️", label: "RESTAURANT", color: "#f6c23e" },
};

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");
  const [search, setSearch] = useState("");

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [withAdvance, setWithAdvance] = useState(false);
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  const token = localStorage.getItem("token");

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000);
  };

  const fetchBookings = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/booking/business-list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.status) setBookings(data.data || []);
    } catch (err) {
      console.error("Fetch bookings error:", err);
      showAlert("danger", "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleAccept = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      const body = { booking_id: selectedBooking.id, status: "accepted" };
      if (withAdvance && advanceAmount)
        body.advance_amount = parseFloat(advanceAmount);
      const res = await fetch(`${API_BASE_URL}/api/booking/update-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.status) {
        showAlert("success", data.message || "Booking accepted!");
        setShowAcceptModal(false);
        setSelectedBooking(null);
        setWithAdvance(false);
        setAdvanceAmount("");
        fetchBookings();
      } else showAlert("danger", data.message || "Failed");
    } catch (err) {
      showAlert("danger", "Error accepting booking");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedBooking || !rejectionReason.trim()) return;
    setActionLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/booking/update-status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          booking_id: selectedBooking.id,
          status: "rejected",
          rejection_reason: rejectionReason.trim(),
        }),
      });
      const data = await res.json();
      if (data.status) {
        showAlert("success", "Booking rejected");
        setShowRejectModal(false);
        setSelectedBooking(null);
        setRejectionReason("");
        fetchBookings();
      } else showAlert("danger", data.message || "Failed");
    } catch (err) {
      showAlert("danger", "Error rejecting booking");
    } finally {
      setActionLoading(false);
    }
  };

  const openAcceptModal = (booking) => {
    setSelectedBooking(booking);
    setWithAdvance(false);
    setAdvanceAmount("");
    setShowAcceptModal(true);
  };

  const openRejectModal = (booking) => {
    setSelectedBooking(booking);
    setRejectionReason("");
    setShowRejectModal(true);
  };

  const formatDate = (d) => {
    if (!d) return "N/A";
    return new Date(d).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (t) => {
    if (!t) return "N/A";
    try {
      const parts = t.split(":");
      let h = parseInt(parts[0]);
      const ampm = h >= 12 ? "PM" : "AM";
      if (h > 12) h -= 12;
      if (h === 0) h = 12;
      return `${h.toString().padStart(2, "0")}:${parts[1]} ${ampm}`;
    } catch {
      return t;
    }
  };

  const stats = {
    pending: bookings.filter((b) => b.status === "pending").length,
    accepted: bookings.filter((b) => b.status === "accepted").length,
    rejected: bookings.filter((b) => b.status === "rejected").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  const filtered = bookings.filter((b) => {
    if (activeTab !== "all" && b.status !== activeTab) return false;
    if (search) {
      const q = search.toLowerCase();
      const user = b.user || {};
      return (
        user.name?.toLowerCase().includes(q) ||
        user.mobile?.includes(q) ||
        b.booking_date?.includes(q) ||
        b.service_name?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const needsAdvancePayment = (b) =>
    b.advance_payment_status === "pending" && b.advance_amount > 0;

  const statCards = [
    {
      key: "pending",
      icon: HourglassSplit,
      gradient: "linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)",
    },
    {
      key: "accepted",
      icon: CheckCircle,
      gradient: "linear-gradient(135deg, #1cc88a 0%, #13855c 100%)",
    },
    {
      key: "rejected",
      icon: XCircle,
      gradient: "linear-gradient(135deg, #e74a3c 0%, #c0392b 100%)",
    },
    {
      key: "cancelled",
      icon: XCircle,
      gradient: "linear-gradient(135deg, #858796 0%, #6c757d 100%)",
    },
  ];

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
            Booking Management
          </h2>
          <p className="text-muted mb-0 small">
            Manage incoming booking requests from customers
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill d-flex align-items-center gap-1"
            onClick={fetchBookings}
            disabled={loading}
          >
            <ArrowClockwise className={loading ? "spin" : ""} /> Refresh
          </Button>
          <Badge
            className="px-3 py-2 rounded-pill d-flex align-items-center gap-1 border-0"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}
          >
            <CalendarCheck /> {bookings.length} Total
          </Badge>
        </div>
      </div>

      <Row className="g-3 mb-4">
        {statCards.map(({ key, icon: Icon, gradient }) => {
          const count = stats[key];
          const s = STATUS_STYLES[key];
          return (
            <Col xs={6} md={3} key={key}>
              <Card
                className="border-0 shadow-sm text-white h-100"
                style={{
                  borderRadius: 14,
                  background: gradient,
                  cursor: "pointer",
                  transition: "transform 0.2s",
                  opacity: activeTab === key ? 1 : 0.85,
                }}
                onClick={() => setActiveTab(key)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                }}
              >
                <Card.Body className="p-3 d-flex align-items-center gap-3">
                  <div
                    className="p-2 rounded-2 d-flex"
                    style={{ background: "rgba(255,255,255,0.2)" }}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="fw-bold mb-0">{count}</h3>
                    <small className="text-white opacity-75 text-capitalize">
                      {s.label}
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>

      <Card
        className="border-0 shadow-sm mb-4"
        style={{ borderRadius: 14, overflow: "hidden" }}
      >
        <div
          style={{
            height: 3,
            background: "linear-gradient(90deg, #667eea, #764ba2)",
          }}
        />
        <Card.Body className="p-3">
          <Row className="align-items-center g-2">
            <Col md={8}>
              <div className="d-flex gap-2 flex-wrap">
                <Button
                  variant={
                    activeTab === "all" ? "primary" : "outline-secondary"
                  }
                  size="sm"
                  className="rounded-pill px-3"
                  style={
                    activeTab === "all"
                      ? {
                          background:
                            "linear-gradient(135deg, #667eea, #764ba2)",
                          border: "none",
                        }
                      : {}
                  }
                  onClick={() => setActiveTab("all")}
                >
                  All
                </Button>
                {["pending", "accepted", "rejected", "cancelled"].map((key) => {
                  const s = STATUS_STYLES[key];
                  const Icon = s.icon;
                  return (
                    <Button
                      key={key}
                      variant={
                        activeTab === key ? "primary" : "outline-secondary"
                      }
                      size="sm"
                      className="d-flex align-items-center gap-1 text-capitalize rounded-pill"
                      style={
                        activeTab === key
                          ? { background: s.color, border: "none" }
                          : {}
                      }
                      onClick={() => setActiveTab(key)}
                    >
                      <Icon size={13} /> {s.label}
                    </Button>
                  );
                })}
              </div>
            </Col>
            <Col md={4}>
              <div className="position-relative">
                <Search
                  className="position-absolute top-50 translate-middle-y ms-3 text-muted"
                  size={14}
                />
                <Form.Control
                  size="sm"
                  placeholder="Search customer or date..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="ps-5 rounded-pill"
                  style={{ borderRadius: 20 }}
                />
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading bookings...</p>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-0 shadow-sm" style={{ borderRadius: 14 }}>
          <div
            style={{
              height: 4,
              background:
                activeTab !== "all"
                  ? STATUS_STYLES[activeTab]?.gradient ||
                    "linear-gradient(90deg, #667eea, #764ba2)"
                  : "linear-gradient(90deg, #667eea, #764ba2)",
            }}
          />
          <Card.Body className="text-center py-5">
            <CalendarCheck size={48} className="text-muted mb-3 opacity-50" />
            <h5 className="text-muted">
              No {activeTab !== "all" ? STATUS_STYLES[activeTab]?.label : ""}{" "}
              Bookings
            </h5>
            <p className="text-muted small">
              There are no{" "}
              {activeTab !== "all"
                ? STATUS_STYLES[activeTab]?.label.toLowerCase()
                : ""}{" "}
              booking requests right now
            </p>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {filtered.map((booking) => {
            const user = booking.user || {};
            const statusStyle =
              STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
            const StatusIcon = statusStyle.icon;
            const catConfig =
              CATEGORY_CONFIG[booking.business_category] ||
              CATEGORY_CONFIG.restaurant;
            const hasAdvance = needsAdvancePayment(booking);
            const isPending = booking.status === "pending";
            const showActions = isPending && !hasAdvance;

            return (
              <Col md={6} lg={4} key={booking.id}>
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
                      background: hasAdvance
                        ? "linear-gradient(90deg, #f6c23e, #f59e0b)"
                        : `linear-gradient(90deg, ${statusStyle.color}, ${statusStyle.color}88)`,
                    }}
                  />
                  <Card.Body className="p-0">
                    <div className="p-3 d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                          style={{
                            width: 40,
                            height: 40,
                            background:
                              "linear-gradient(135deg, #667eea, #764ba2)",
                            fontSize: 15,
                          }}
                        >
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <strong
                            style={{ fontSize: 14, color: "#2c3e50" }}
                            className="d-block text-truncate"
                          >
                            {user.name || "Unknown"}
                          </strong>
                          <small
                            className="text-muted d-flex align-items-center gap-1"
                            style={{ fontSize: 11 }}
                          >
                            <Telephone size={10} /> {user.mobile || ""}
                          </small>
                        </div>
                      </div>
                      <Badge
                        className="rounded-pill d-flex align-items-center gap-1 text-capitalize border-0 fw-normal"
                        style={{
                          fontSize: 11,
                          background: `${statusStyle.color}15`,
                          color: statusStyle.color,
                          border: `1px solid ${statusStyle.color}30`,
                          padding: "4px 12px",
                        }}
                      >
                        <StatusIcon size={11} /> {statusStyle.label}
                      </Badge>
                    </div>

                    <div className="px-3 pb-2 d-flex flex-wrap gap-1">
                      <Badge
                        bg="light"
                        text="dark"
                        className="rounded-pill px-2 py-1"
                        style={{
                          fontSize: 10,
                          background: `${catConfig.color}12`,
                          color: catConfig.color,
                          border: `1px solid ${catConfig.color}20`,
                        }}
                      >
                        {catConfig.emoji} {catConfig.label}
                      </Badge>
                      {booking.service_name && (
                        <Badge
                          bg="light"
                          text="dark"
                          className="rounded-pill px-2 py-1 d-flex align-items-center gap-1"
                          style={{ fontSize: 10 }}
                        >
                          <Scissors size={10} /> {booking.service_name}
                        </Badge>
                      )}
                      {booking.sport_name && (
                        <Badge
                          bg="light"
                          text="dark"
                          className="rounded-pill px-2 py-1 d-flex align-items-center gap-1"
                          style={{ fontSize: 10 }}
                        >
                          <Trophy size={10} /> {booking.sport_name}
                        </Badge>
                      )}
                      {booking.guests_count && (
                        <Badge
                          bg="light"
                          text="dark"
                          className="rounded-pill px-2 py-1 d-flex align-items-center gap-1"
                          style={{ fontSize: 10 }}
                        >
                          <People size={10} /> {booking.guests_count}
                        </Badge>
                      )}
                    </div>

                    <div className="px-3 pb-2 d-flex gap-3">
                      <div className="d-flex align-items-center gap-1">
                        <CalendarCheck size={12} className="text-muted" />
                        <small style={{ fontSize: 12 }}>
                          {formatDate(booking.booking_date)}
                        </small>
                      </div>
                      <div className="d-flex align-items-center gap-1">
                        <Clock size={12} className="text-muted" />
                        <small style={{ fontSize: 12 }}>
                          {formatTime(booking.booking_time)}
                        </small>
                      </div>
                    </div>

                    {booking.notes && (
                      <div
                        className="mx-3 mb-2 p-2 rounded-2"
                        style={{ background: "#f8f9fc" }}
                      >
                        <small className="text-muted d-flex align-items-start gap-1">
                          <InfoCircle
                            size={11}
                            className="mt-0.5 flex-shrink-0"
                          />{" "}
                          {booking.notes}
                        </small>
                      </div>
                    )}

                    {(booking.status === "rejected" ||
                      booking.status === "cancelled") &&
                      booking.rejection_reason && (
                        <div
                          className="mx-3 mb-2 p-2 rounded-2"
                          style={{ background: "#fef2f2" }}
                        >
                          <small className="text-danger d-flex align-items-start gap-1">
                            <XCircle
                              size={11}
                              className="mt-0.5 flex-shrink-0"
                            />
                            {booking.status === "cancelled"
                              ? "Cancellation"
                              : "Rejection"}
                            : "{booking.rejection_reason}"
                          </small>
                        </div>
                      )}

                    {hasAdvance && (
                      <div
                        className="mx-3 mb-2 p-2 rounded-2 d-flex align-items-center gap-2"
                        style={{
                          background: "#fffbeb",
                          border: "1px solid #fde68a",
                        }}
                      >
                        <HourglassSplit
                          size={14}
                          style={{ color: "#f6c23e", flexShrink: 0 }}
                        />
                        <div>
                          <small
                            className="fw-bold d-block"
                            style={{ color: "#92400e", fontSize: 11 }}
                          >
                            ADVANCE PENDING
                          </small>
                          <small style={{ color: "#92400e", fontSize: 11 }}>
                            ₹{Number(booking.advance_amount).toLocaleString()}{" "}
                            requested
                          </small>
                        </div>
                      </div>
                    )}

                    <div
                      className="p-3 d-flex justify-content-between align-items-center border-top"
                      style={{ borderColor: "#f0f0f0" }}
                    >
                      <small className="text-muted" style={{ fontSize: 11 }}>
                        #{booking.id} •{" "}
                        {new Date(booking.created_at).toLocaleDateString()}
                      </small>
                      <div className="d-flex gap-2">
                        {showActions && (
                          <>
                            <Button
                              size="sm"
                              className="rounded-pill d-flex align-items-center gap-1 px-3 border-0"
                              style={{
                                background:
                                  "linear-gradient(135deg, #1cc88a, #13855c)",
                                fontSize: 12,
                              }}
                              onClick={() => openAcceptModal(booking)}
                            >
                              <CheckCircle size={12} /> Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              className="rounded-pill d-flex align-items-center gap-1 px-3"
                              style={{ fontSize: 12 }}
                              onClick={() => openRejectModal(booking)}
                            >
                              <XCircle size={12} /> Reject
                            </Button>
                          </>
                        )}
                        {booking.status === "accepted" && (
                          <Badge
                            bg="success"
                            className="rounded-pill px-3 border-0 fw-normal"
                            style={{ fontSize: 11 }}
                          >
                            Confirmed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <Modal
        show={showAcceptModal}
        onHide={() => setShowAcceptModal(false)}
        centered
        size="md"
      >
        <div style={{ borderRadius: 20, overflow: "hidden" }}>
          <div
            style={{
              height: 4,
              background: "linear-gradient(90deg, #1cc88a, #13855c)",
            }}
          />
          <Modal.Header
            closeButton
            className="border-0 pb-0"
            style={{ padding: "24px 24px 0" }}
          >
            <Modal.Title
              className="fw-bold d-flex align-items-center gap-2"
              style={{ fontSize: 18 }}
            >
              <CheckCircle size={20} style={{ color: "#1cc88a" }} /> Accept
              Booking
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ padding: "20px 24px" }}>
            <p className="text-muted mb-3" style={{ fontSize: 14 }}>
              How would you like to confirm{" "}
              <strong>{selectedBooking?.user?.name || "this booking"}</strong>?
            </p>
            <div className="d-flex gap-3 mb-3">
              <Button
                variant={!withAdvance ? "success" : "outline-secondary"}
                className="flex-fill py-3 rounded-3 d-flex flex-column align-items-center border-0"
                onClick={() => setWithAdvance(false)}
                style={
                  !withAdvance
                    ? {
                        background: "linear-gradient(135deg, #1cc88a, #13855c)",
                      }
                    : { background: "#f8f9fc", color: "#6c757d" }
                }
              >
                <CheckCircle size={22} />
                <small className="fw-bold mt-1">Without Advance</small>
                <small style={{ fontSize: 10, opacity: 0.8 }}>
                  Confirm immediately
                </small>
              </Button>
              <Button
                variant={withAdvance ? "warning" : "outline-secondary"}
                className="flex-fill py-3 rounded-3 d-flex flex-column align-items-center"
                onClick={() => setWithAdvance(true)}
                style={
                  withAdvance
                    ? {
                        background: "linear-gradient(135deg, #f6c23e, #f59e0b)",
                        border: "none",
                        color: "#92400e",
                      }
                    : {
                        background: "#f8f9fc",
                        color: "#6c757d",
                        border: "none",
                      }
                }
              >
                <CurrencyRupee size={22} />
                <small className="fw-bold mt-1">With Advance</small>
                <small style={{ fontSize: 10, opacity: 0.8 }}>
                  Request partial payment
                </small>
              </Button>
            </div>
            {withAdvance && (
              <>
                <div
                  className="p-3 rounded-3 mb-3 d-flex align-items-start gap-2"
                  style={{ background: "#fffbeb", border: "1px solid #fde68a" }}
                >
                  <Lightbulb
                    size={16}
                    style={{ color: "#f6c23e", marginTop: 2, flexShrink: 0 }}
                  />
                  <small
                    style={{ color: "#92400e", fontSize: 12, lineHeight: 1.5 }}
                  >
                    Request only a partial advance (e.g. 20-30% of expected
                    bill) as a booking deposit — not the full amount.
                  </small>
                </div>
                <Form.Label
                  className="small fw-semibold d-flex align-items-center gap-1"
                  style={{ color: "#92400e" }}
                >
                  <CurrencyRupee /> Advance Amount (₹)
                </Form.Label>
                <Form.Control
                  type="number"
                  min="1"
                  placeholder="e.g. 500"
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(e.target.value)}
                  style={{
                    borderRadius: 10,
                    padding: "10px 14px",
                    borderColor: "#f6c23e",
                  }}
                />
              </>
            )}
          </Modal.Body>
          <Modal.Footer
            className="border-0 pt-0"
            style={{ padding: "0 24px 24px" }}
          >
            <div className="d-flex gap-2 w-100">
              <Button
                variant="outline-secondary"
                className="rounded-pill flex-fill"
                onClick={() => {
                  setShowAcceptModal(false);
                  setWithAdvance(false);
                  setAdvanceAmount("");
                }}
              >
                Cancel
              </Button>
              <Button
                className="rounded-pill flex-fill border-0 d-flex align-items-center justify-content-center gap-2"
                disabled={
                  actionLoading ||
                  (withAdvance &&
                    (!advanceAmount || parseFloat(advanceAmount) <= 0))
                }
                onClick={handleAccept}
                style={{
                  background: "linear-gradient(135deg, #1cc88a, #13855c)",
                }}
              >
                {actionLoading ? (
                  <>
                    <Spinner size="sm" /> Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} /> Confirm Booking
                  </>
                )}
              </Button>
            </div>
          </Modal.Footer>
        </div>
      </Modal>

      <Modal
        show={showRejectModal}
        onHide={() => {
          setShowRejectModal(false);
          setRejectionReason("");
        }}
        centered
        size="md"
      >
        <div style={{ borderRadius: 20, overflow: "hidden" }}>
          <div
            style={{
              height: 4,
              background: "linear-gradient(90deg, #e74a3c, #c0392b)",
            }}
          />
          <Modal.Header
            closeButton
            className="border-0 pb-0"
            style={{ padding: "24px 24px 0" }}
          >
            <Modal.Title
              className="fw-bold d-flex align-items-center gap-2"
              style={{ fontSize: 18 }}
            >
              <XCircle size={20} style={{ color: "#e74a3c" }} /> Reject Booking
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ padding: "20px 24px" }}>
            <p className="text-muted" style={{ fontSize: 14 }}>
              Provide a reason. This will be shown to{" "}
              <strong>{selectedBooking?.user?.name || "the customer"}</strong>.
            </p>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="e.g., Fully booked on that date"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              style={{ borderRadius: 10, padding: "10px 14px", resize: "none" }}
            />
          </Modal.Body>
          <Modal.Footer
            className="border-0 pt-0"
            style={{ padding: "0 24px 24px" }}
          >
            <div className="d-flex gap-2 w-100">
              <Button
                variant="outline-secondary"
                className="rounded-pill flex-fill"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                className="rounded-pill flex-fill d-flex align-items-center justify-content-center gap-2 border-0"
                disabled={actionLoading || !rejectionReason.trim()}
                onClick={handleReject}
                style={{
                  background: "linear-gradient(135deg, #e74a3c, #c0392b)",
                }}
              >
                {actionLoading ? (
                  <>
                    <Spinner size="sm" /> Rejecting...
                  </>
                ) : (
                  <>
                    <XCircle size={16} /> Reject Booking
                  </>
                )}
              </Button>
            </div>
          </Modal.Footer>
        </div>
      </Modal>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        .spin { animation: spin 1s linear infinite }
      `}</style>
    </Container>
  );
};

export default Bookings;
