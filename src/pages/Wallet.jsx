"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Button,
  Spinner,
  Form,
} from "react-bootstrap";
import {
  Wallet2,
  ArrowUpCircle,
  ArrowDownCircle,
  Clock,
  CashStack,
  GraphUp,
  Calendar3,
  ChevronDown,
  XCircle,
  CheckCircle,
  HourglassSplit,
  People,
  Person,
  Search,
  CreditCard,
  CurrencyRupee,
  ArrowClockwise,
} from "react-bootstrap-icons";
import { API_BASE_URL } from "../config/appConfig";

const STATUS_STYLES = {
  CONFIRMED: { bg: "success", color: "#1cc88a", label: "RECEIVED" },
  PAID: { bg: "success", color: "#1cc88a", label: "PAID" },
  PENDING: { bg: "warning", color: "#f6c23e", label: "PENDING" },
  CANCELLED: { bg: "danger", color: "#e74a3c", label: "CANCELLED" },
  SETTLED: { bg: "success", color: "#1cc88a", label: "SETTLED" },
  UNSETTLED: { bg: "warning", color: "#f6c23e", label: "UNSETTLED" },
  settled: { bg: "success", color: "#1cc88a", label: "SETTLED" },
  pending: { bg: "warning", color: "#f6c23e", label: "UNSETTLED" },
  credit: { sign: "+", color: "#1cc88a" },
  debit: { sign: "-", color: "#e74a3c" },
};

const Wallet = () => {
  const [activeTab, setActiveTab] = useState("upi");
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });
  const [selectedDate, setSelectedDate] = useState(null);
  const [expandedDays, setExpandedDays] = useState({});

  const token = localStorage.getItem("token");
  const userId =
    localStorage.getItem("businessId") || localStorage.getItem("userId");

  const [refreshing, setRefreshing] = useState(false);
  const [upiPayments, setUpiPayments] = useState([]);
  const [upiStats, setUpiStats] = useState({ dailyTotal: 0, monthlyTotal: 0 });

  const [bookingSummary, setBookingSummary] = useState(null);
  const [bookingTxns, setBookingTxns] = useState([]);
  const [bookingFilter, setBookingFilter] = useState("all");

  // Settlement tab state
  const [settlementData, setSettlementData] = useState(null);
  const [settlementRecords, setSettlementRecords] = useState([]);

  const showAlert = useCallback((type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000);
  }, []);

  const formatDate = (d) => {
    if (!d) return "";
    const dt = new Date(d);
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (dt.toDateString() === now.toDateString()) return "Today";
    if (dt.toDateString() === yesterday.toDateString()) return "Yesterday";
    return dt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const groupByDay = (items, dateKey = "created_at") => {
    const groups = {};
    items.forEach((item) => {
      const key = new Date(item[dateKey]).toDateString();
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.entries(groups).sort(
      (a, b) => new Date(b[0]) - new Date(a[0]),
    );
  };

  const toggleDay = (key) => {
    setExpandedDays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const fetchData = async () => {
    setLoading(true);
    setRefreshing(true);
    try {
      if (activeTab === "upi") {
        const [payRes, statRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/manual-payment/businessPayments`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({}),
          }),
          fetch(`${API_BASE_URL}/api/manual-payment/businessPaymentStats`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({}),
          }),
        ]);
        const payData = await payRes.json();
        const statData = await statRes.json();
        if (payData.status) setUpiPayments(payData.data || []);
        if (statData.status)
          setUpiStats(statData.data || { dailyTotal: 0, monthlyTotal: 0 });
      } else if (activeTab === "booking") {
        const params = selectedDate
          ? `?from_date=${selectedDate.toISOString().split("T")[0]}&to_date=${selectedDate.toISOString().split("T")[0]}`
          : "";
        const [sumRes, txnRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/settlement/business/summary${params}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(
            `${API_BASE_URL}/api/settlement/business/transactions${params}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          ),
        ]);
        const sumData = await sumRes.json();
        const txnData = await txnRes.json();
        if (sumData.status) setBookingSummary(sumData.data);
        if (txnData.status) setBookingTxns(txnData.data || []);
      } else if (activeTab === "settlement") {
        const params = selectedDate
          ? `?from_date=${selectedDate.toISOString().split("T")[0]}&to_date=${selectedDate.toISOString().split("T")[0]}`
          : "";
        const [combinedRes, recordsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/settlement/business/combined-settlement`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(
            `${API_BASE_URL}/api/settlement/business/all-records${params}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          ),
        ]);
        const combinedData = await combinedRes.json();
        const recordsData = await recordsRes.json();
        if (combinedData.status) setSettlementData(combinedData.data);
        if (recordsData.status) setSettlementRecords(recordsData.data || []);
      }
    } catch (err) {
      console.error("Wallet fetch error:", err);
      showAlert("danger", "Failed to load data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(), 30000);
    return () => clearInterval(interval);
  }, [activeTab, selectedDate, token]);

  const todayStr = new Date().toDateString();
  const totalEarnings = upiPayments
    .filter((p) => p.status === "CONFIRMED" || p.status === "PAID")
    .reduce((s, p) => s + Number(p.final_amount || p.bill_amount || 0), 0);
  const todayEarnings = upiPayments
    .filter((p) => new Date(p.created_at).toDateString() === todayStr)
    .filter((p) => p.status === "CONFIRMED" || p.status === "PAID")
    .reduce((s, p) => s + Number(p.final_amount || p.bill_amount || 0), 0);
  const todayBooking = bookingTxns
    .filter((t) => new Date(t.created_at).toDateString() === todayStr)
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  const renderStatusBadge = (status, size = "sm") => {
    const s = STATUS_STYLES[status] || {
      bg: "secondary",
      color: "#858796",
      label: status,
    };
    return (
      <Badge
        bg={s.bg}
        className={`rounded-pill fw-semibold ${size === "sm" ? "px-2 py-1" : "px-3 py-1"}`}
        style={{
          fontSize: size === "sm" ? 10 : 11,
          background: `${s.color}18`,
          color: s.color,
          border: `1px solid ${s.color}30`,
        }}
      >
        {s.label}
      </Badge>
    );
  };

  const renderEarningCard = (
    title,
    mainValue,
    subValue,
    subLabel,
    color = "#667eea",
  ) => (
    <Card
      className="border-0 shadow-sm mb-4"
      style={{
        borderRadius: 16,
        overflow: "hidden",
        background: "linear-gradient(135deg, #1a1a3e 0%, #0d0d1f 100%)",
      }}
    >
      <Card.Body className="p-4 position-relative">
        <div
          className="position-absolute"
          style={{
            top: 0,
            right: 0,
            opacity: 0.05,
            fontSize: 120,
            lineHeight: 1,
            color: "white",
          }}
        >
          ₹
        </div>
        <Row className="align-items-center">
          <Col>
            <small
              className="d-block fw-semibold"
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {title}
            </small>
            <h2
              className="fw-bold mb-1"
              style={{ color: "white", fontSize: 28 }}
            >
              ₹{Number(mainValue || 0).toLocaleString()}
            </h2>
            <small
              className="d-block"
              style={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}
            >
              {subLabel}
            </small>
          </Col>
          <Col xs="auto" className="text-center">
            <small
              className="d-block fw-semibold"
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              {subLabel.split(" ").slice(0, 1)}
            </small>
            <h4 className="fw-bold mb-0" style={{ color: color, fontSize: 20 }}>
              ₹{Number(subValue || 0).toLocaleString()}
            </h4>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderSettlementCard = () => {
    const d = settlementData || {};
    return (
      <Card
        className="border-0 shadow-sm mb-4"
        style={{
          borderRadius: 16,
          overflow: "hidden",
          background: "linear-gradient(135deg, #1a1a3e 0%, #0d0d1f 100%)",
        }}
      >
        <Card.Body className="p-4 position-relative">
          <div
            className="position-absolute"
            style={{
              top: 0,
              right: 0,
              opacity: 0.05,
              fontSize: 120,
              lineHeight: 1,
              color: "white",
            }}
          >
            ₹
          </div>
          <h5
            className="fw-bold mb-0"
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: 13,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Total Settlement
          </h5>
          <h2
            className="fw-bold mb-1 mt-2"
            style={{ color: "#1cc88a", fontSize: 32 }}
          >
            ₹{Number(d.settled_amount || 0).toLocaleString()}
          </h2>
          <small
            className="d-block"
            style={{ color: "#f6c23e", fontSize: 14, fontWeight: 600 }}
          >
            Pending: ₹{Number(d.pending_amount || 0).toLocaleString()}
          </small>

          <div
            className="d-flex gap-3 mt-3 pt-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
          >
            <div
              className="flex-fill text-center p-2 rounded-3"
              style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
            >
              <small
                className="d-block"
                style={{ color: "rgba(255,255,255,0.5)", fontSize: 10 }}
              >
                Pending Bill
              </small>
              <strong style={{ color: "#f6c23e", fontSize: 16 }}>
                ₹{Number(d.bill_pending || 0).toLocaleString()}
              </strong>
            </div>
            <div
              className="flex-fill text-center p-2 rounded-3"
              style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
            >
              <small
                className="d-block"
                style={{ color: "rgba(255,255,255,0.5)", fontSize: 10 }}
              >
                Pending Booking
              </small>
              <strong style={{ color: "#f39c12", fontSize: 16 }}>
                ₹{Number(d.booking_pending || 0).toLocaleString()}
              </strong>
            </div>
          </div>
        </Card.Body>
      </Card>
    );
  };

  const filteredPayments = selectedDate
    ? upiPayments.filter(
        (p) =>
          new Date(p.created_at).toDateString() === selectedDate.toDateString(),
      )
    : upiPayments;

  const filteredBookingTxns = bookingTxns
    .filter(
      (t) =>
        !selectedDate ||
        new Date(t.created_at).toDateString() === selectedDate.toDateString(),
    )
    .filter((t) =>
      bookingFilter === "all"
        ? true
        : bookingFilter === "unsettled"
          ? (t.settlement_status || "pending") === "pending"
          : (t.settlement_status || "pending") === "settled",
    );

  const filteredSettlementRecords = selectedDate
    ? settlementRecords.filter(
        (r) =>
          new Date(r.created_at).toDateString() === selectedDate.toDateString(),
      )
    : settlementRecords;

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
            Wallet & Earnings
          </h2>
          <p className="text-muted mb-0 small">
            Track your earnings and transaction history
          </p>
        </div>
        <div className="d-flex gap-2">
          {selectedDate && (
            <Button
              variant="outline-secondary"
              size="sm"
              className="rounded-pill d-flex align-items-center gap-1"
              onClick={() => setSelectedDate(null)}
            >
              <XCircle size={14} /> Clear Filter
            </Button>
          )}
          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill d-flex align-items-center gap-1"
            onClick={fetchData}
            disabled={refreshing}
          >
            <ArrowClockwise className={refreshing ? "spin" : ""} /> Refresh
          </Button>
        </div>
      </div>

      <div className="d-flex gap-2 mb-4">
        {[
          { key: "upi", label: "Payments", icon: Wallet2 },
          { key: "booking", label: "Booking Transactions", icon: CashStack },
          { key: "settlement", label: "Settlements", icon: GraphUp },
        ].map((tab) => (
          <Button
            key={tab.key}
            variant={activeTab === tab.key ? "primary" : "outline-secondary"}
            className="rounded-pill d-flex align-items-center gap-2 px-4"
            style={
              activeTab === tab.key
                ? {
                    background: "linear-gradient(135deg, #667eea, #764ba2)",
                    border: "none",
                  }
                : {}
            }
            onClick={() => {
              setActiveTab(tab.key);
              setSelectedDate(null);
            }}
          >
            <tab.icon size={16} /> {tab.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading transactions...</p>
        </div>
      ) : activeTab === "upi" ? (
        <>
          {renderEarningCard(
            "Total Earnings",
            totalEarnings,
            todayEarnings,
            "Today",
            "#667eea",
          )}

          <Card
            className="border-0 shadow-sm mb-4"
            style={{ borderRadius: 16, overflow: "hidden" }}
          >
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <CreditCard size={16} style={{ color: "#667eea" }} /> Payments
                </h6>
                <Form.Control
                  type="date"
                  size="sm"
                  style={{ maxWidth: 160, borderRadius: 8, fontSize: 12 }}
                  value={
                    selectedDate ? selectedDate.toISOString().split("T")[0] : ""
                  }
                  onChange={(e) =>
                    setSelectedDate(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />
              </div>

              {filteredPayments.length === 0 ? (
                <div className="text-center py-4">
                  <Wallet2 size={36} className="text-muted mb-2 opacity-50" />
                  <p className="text-muted small mb-0">No payments found</p>
                </div>
              ) : (
                <>
                  {groupByDay(filteredPayments).map(([dayKey, dayPayments]) => {
                    const expanded = expandedDays[dayKey];
                    const dayTotal = dayPayments
                      .filter(
                        (p) => p.status === "CONFIRMED" || p.status === "PAID",
                      )
                      .reduce(
                        (s, p) =>
                          s + Number(p.final_amount || p.bill_amount || 0),
                        0,
                      );
                    return (
                      <div key={dayKey} className="mb-3">
                        <div
                          className="d-flex align-items-center justify-content-between p-3 rounded-3"
                          style={{
                            backgroundColor: "#f8f9fc",
                            cursor: "pointer",
                            border: "1px solid #e3e6f0",
                          }}
                          onClick={() => toggleDay(dayKey)}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="p-2 rounded-2"
                              style={{ backgroundColor: "#667eea15" }}
                            >
                              <Calendar3
                                size={16}
                                style={{ color: "#667eea" }}
                              />
                            </div>
                            <div>
                              <strong style={{ fontSize: 14 }}>
                                {formatDate(dayKey)}
                              </strong>
                              <small
                                className="text-muted d-block"
                                style={{ fontSize: 11 }}
                              >
                                {dayPayments.length} payment
                                {dayPayments.length > 1 ? "s" : ""}
                              </small>
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <strong style={{ color: "#1cc88a", fontSize: 15 }}>
                              ₹{dayTotal.toLocaleString()}
                            </strong>
                            <ChevronDown
                              size={16}
                              style={{
                                transform: expanded ? "rotate(180deg)" : "",
                                transition: "transform 0.2s",
                              }}
                            />
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-2">
                            {dayPayments.map((p, i) => (
                              <div
                                key={p.id || i}
                                className="p-3 rounded-3 mb-2"
                                style={{
                                  backgroundColor: "white",
                                  border: "1px solid #e3e6f0",
                                  transition: "transform 0.2s, box-shadow 0.2s",
                                  cursor: "default",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.transform =
                                    "translateY(-1px)";
                                  e.currentTarget.style.boxShadow =
                                    "0 4px 12px rgba(0,0,0,0.06)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.transform = "none";
                                  e.currentTarget.style.boxShadow = "none";
                                }}
                              >
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <div className="d-flex align-items-center gap-2">
                                    <div
                                      className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                                      style={{
                                        width: 36,
                                        height: 36,
                                        background:
                                          "linear-gradient(135deg, #667eea, #764ba2)",
                                        fontSize: 14,
                                      }}
                                    >
                                      {p.user?.user_image ? (
                                        <img
                                          src={p.user.user_image}
                                          alt=""
                                          className="w-100 h-100 rounded-circle"
                                          style={{ objectFit: "cover" }}
                                        />
                                      ) : (
                                        (p.user_name || p.user?.name || "C")
                                          .charAt(0)
                                          .toUpperCase()
                                      )}
                                    </div>
                                    <div>
                                      <strong style={{ fontSize: 13 }}>
                                        {p.user_name ||
                                          p.user?.name ||
                                          "Customer"}
                                      </strong>
                                      <small
                                        className="text-muted d-block"
                                        style={{ fontSize: 10 }}
                                      >
                                        {formatDateTime(p.created_at)}
                                      </small>
                                    </div>
                                  </div>
                                  <div className="d-flex flex-column align-items-end gap-1">
                                    {renderStatusBadge(p.status)}
                                  </div>
                                </div>

                                <div
                                  className="p-2 rounded-2 mt-2"
                                  style={{ backgroundColor: "#f8f9fc" }}
                                >
                                  <div className="d-flex justify-content-between py-1">
                                    <small className="text-muted">
                                      Bill Amount
                                    </small>
                                    <small className="fw-medium">
                                      ₹
                                      {Number(
                                        p.bill_amount || 0,
                                      ).toLocaleString()}
                                    </small>
                                  </div>
                                  {Number(p.discount_percentage || 0) > 0 && (
                                    <div className="d-flex justify-content-between py-1">
                                      <small className="text-muted">
                                        Discount ({p.discount_percentage}%)
                                      </small>
                                      <small
                                        className="fw-medium"
                                        style={{ color: "#667eea" }}
                                      >
                                        -₹
                                        {Number(
                                          p.discount_amount || 0,
                                        ).toLocaleString()}
                                      </small>
                                    </div>
                                  )}
                                  {Number(p.points_value || 0) > 0 && (
                                    <div className="d-flex justify-content-between py-1">
                                      <small className="text-muted">
                                        Points ({p.points_redeemed || 0})
                                      </small>
                                      <small
                                        className="fw-medium"
                                        style={{ color: "#f6c23e" }}
                                      >
                                        -₹
                                        {Number(
                                          p.points_value || 0,
                                        ).toLocaleString()}
                                      </small>
                                    </div>
                                  )}
                                  <hr className="my-1" />
                                  <div className="d-flex justify-content-between py-1">
                                    <strong style={{ fontSize: 13 }}>
                                      Received
                                    </strong>
                                    <strong
                                      style={{ fontSize: 15, color: "#1cc88a" }}
                                    >
                                      ₹
                                      {Number(
                                        p.final_amount || p.bill_amount || 0,
                                      ).toLocaleString()}
                                    </strong>
                                  </div>
                                </div>

                                {p.payment_method && (
                                  <small
                                    className="text-muted d-block mt-1"
                                    style={{ fontSize: 10 }}
                                  >
                                    via {p.payment_method}
                                  </small>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </Card.Body>
          </Card>
        </>
      ) : activeTab === "booking" ? (
        <>
          {renderEarningCard(
            "Total Amount",
            bookingSummary?.total_amount || 0,
            todayBooking,
            "Today",
            "#667eea",
          )}

          <div className="d-flex gap-2 mb-3">
            {[
              { key: "all", label: "All", count: bookingTxns.length },
              {
                key: "unsettled",
                label: "Unsettled",
                count: bookingTxns.filter(
                  (t) => (t.settlement_status || "pending") === "pending",
                ).length,
              },
              {
                key: "settled",
                label: "Settled",
                count: bookingTxns.filter(
                  (t) => t.settlement_status === "settled",
                ).length,
              },
            ].map((f) => (
              <Button
                key={f.key}
                variant={
                  bookingFilter === f.key ? "primary" : "outline-secondary"
                }
                size="sm"
                className="rounded-pill d-flex align-items-center gap-1 px-3"
                style={
                  bookingFilter === f.key
                    ? {
                        background: "linear-gradient(135deg, #667eea, #764ba2)",
                        border: "none",
                      }
                    : {}
                }
                onClick={() => setBookingFilter(f.key)}
              >
                {f.label} <span className="fw-bold">{f.count}</span>
              </Button>
            ))}
          </div>

          <Card
            className="border-0 shadow-sm"
            style={{ borderRadius: 16, overflow: "hidden" }}
          >
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <CashStack size={16} style={{ color: "#667eea" }} />{" "}
                  {bookingFilter === "all"
                    ? "Booking Transactions"
                    : bookingFilter === "unsettled"
                      ? "Unsettled Payments"
                      : "Settled Payments"}
                </h6>
                <Form.Control
                  type="date"
                  size="sm"
                  style={{ maxWidth: 160, borderRadius: 8, fontSize: 12 }}
                  value={
                    selectedDate ? selectedDate.toISOString().split("T")[0] : ""
                  }
                  onChange={(e) =>
                    setSelectedDate(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />
              </div>

              {filteredBookingTxns.length === 0 ? (
                <div className="text-center py-4">
                  <CashStack size={36} className="text-muted mb-2 opacity-50" />
                  <p className="text-muted small mb-0">
                    {bookingFilter === "unsettled"
                      ? "No unsettled payments"
                      : bookingFilter === "settled"
                        ? "No settled payments"
                        : "No booking transactions found"}
                  </p>
                </div>
              ) : (
                <>
                  {groupByDay(filteredBookingTxns).map(([dayKey, dayTxns]) => {
                    const expanded = expandedDays[dayKey];
                    const dayTotal = dayTxns.reduce(
                      (s, t) => s + Number(t.amount || 0),
                      0,
                    );
                    return (
                      <div key={dayKey} className="mb-3">
                        <div
                          className="d-flex align-items-center justify-content-between p-3 rounded-3"
                          style={{
                            backgroundColor: "#f8f9fc",
                            cursor: "pointer",
                            border: "1px solid #e3e6f0",
                          }}
                          onClick={() => toggleDay(dayKey)}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="p-2 rounded-2"
                              style={{ backgroundColor: "#667eea15" }}
                            >
                              <Calendar3
                                size={16}
                                style={{ color: "#667eea" }}
                              />
                            </div>
                            <div>
                              <strong style={{ fontSize: 14 }}>
                                {formatDate(dayKey)}
                              </strong>
                              <small
                                className="text-muted d-block"
                                style={{ fontSize: 11 }}
                              >
                                {dayTxns.length} transaction
                                {dayTxns.length > 1 ? "s" : ""}
                              </small>
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <strong
                              style={{
                                color: dayTotal >= 0 ? "#1cc88a" : "#e74a3c",
                                fontSize: 15,
                              }}
                            >
                              {dayTotal >= 0 ? "+" : ""}₹
                              {Math.abs(dayTotal).toLocaleString()}
                            </strong>
                            <ChevronDown
                              size={16}
                              style={{
                                transform: expanded ? "rotate(180deg)" : "",
                                transition: "transform 0.2s",
                              }}
                            />
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-2">
                            {dayTxns.map((t, i) => {
                              const isCredit =
                                (t.credit_debit || "credit") === "credit";
                              const statusKey =
                                t.settlement_status || "pending";
                              const st =
                                STATUS_STYLES[statusKey] ||
                                STATUS_STYLES.pending;
                              return (
                                <div
                                  key={t.id || i}
                                  className="p-3 rounded-3 mb-2"
                                  style={{
                                    backgroundColor: "white",
                                    border: "1px solid #e3e6f0",
                                    transition:
                                      "transform 0.2s, box-shadow 0.2s",
                                    cursor: "default",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.transform =
                                      "translateY(-1px)";
                                    e.currentTarget.style.boxShadow =
                                      "0 4px 12px rgba(0,0,0,0.06)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = "none";
                                    e.currentTarget.style.boxShadow = "none";
                                  }}
                                >
                                  <div className="d-flex align-items-start gap-2">
                                    <div
                                      className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                                      style={{
                                        width: 36,
                                        height: 36,
                                        backgroundColor: isCredit
                                          ? "#1cc88a15"
                                          : "#e74a3c15",
                                      }}
                                    >
                                      {isCredit ? (
                                        <ArrowUpCircle
                                          size={18}
                                          style={{ color: "#1cc88a" }}
                                        />
                                      ) : (
                                        <ArrowDownCircle
                                          size={18}
                                          style={{ color: "#e74a3c" }}
                                        />
                                      )}
                                    </div>
                                    <div
                                      className="flex-grow-1"
                                      style={{ minWidth: 0 }}
                                    >
                                      <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                          <strong style={{ fontSize: 13 }}>
                                            {t.remark || "Booking Payment"}
                                          </strong>
                                          <small
                                            className="text-muted d-block"
                                            style={{ fontSize: 10 }}
                                          >
                                            {formatDateTime(t.created_at)}
                                          </small>
                                        </div>
                                        <Badge
                                          className="rounded-pill fw-semibold px-2 py-1"
                                          style={{
                                            fontSize: 10,
                                            background: `${st.color}18`,
                                            color: st.color,
                                            border: `1px solid ${st.color}30`,
                                          }}
                                        >
                                          {st.label}
                                        </Badge>
                                      </div>
                                      <div className="d-flex gap-3 mt-1">
                                        {t.id && (
                                          <small
                                            className="text-muted"
                                            style={{ fontSize: 10 }}
                                          >
                                            #{t.id}
                                          </small>
                                        )}
                                        {t.via && (
                                          <small
                                            className="text-muted"
                                            style={{ fontSize: 10 }}
                                          >
                                            {t.via}
                                          </small>
                                        )}
                                        {t.source_type && (
                                          <small
                                            className="text-muted"
                                            style={{ fontSize: 10 }}
                                          >
                                            {t.source_type}
                                          </small>
                                        )}
                                      </div>
                                      <div
                                        className="d-flex justify-content-between mt-2 pt-2"
                                        style={{
                                          borderTop: "1px solid #f0f0f0",
                                        }}
                                      >
                                        <small className="fw-medium">
                                          {isCredit
                                            ? "Credit Inflow"
                                            : "Payout Outflow"}
                                        </small>
                                        <strong
                                          style={{
                                            color: isCredit
                                              ? "#1cc88a"
                                              : "#e74a3c",
                                            fontSize: 16,
                                          }}
                                        >
                                          {isCredit ? "+" : "-"}₹
                                          {Number(
                                            t.amount || 0,
                                          ).toLocaleString()}
                                        </strong>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </Card.Body>
          </Card>
        </>
      ) : (
        <>
          {renderSettlementCard()}

          <Card
            className="border-0 shadow-sm"
            style={{ borderRadius: 16, overflow: "hidden" }}
          >
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0 d-flex align-items-center gap-2">
                  <GraphUp size={16} style={{ color: "#667eea" }} /> Settlement
                  History
                </h6>
                <Form.Control
                  type="date"
                  size="sm"
                  style={{ maxWidth: 160, borderRadius: 8, fontSize: 12 }}
                  value={
                    selectedDate ? selectedDate.toISOString().split("T")[0] : ""
                  }
                  onChange={(e) =>
                    setSelectedDate(
                      e.target.value ? new Date(e.target.value) : null,
                    )
                  }
                />
              </div>

              {filteredSettlementRecords.length === 0 ? (
                <div className="text-center py-4">
                  <GraphUp size={36} className="text-muted mb-2 opacity-50" />
                  <p className="text-muted small mb-0">
                    No settlement records found
                  </p>
                </div>
              ) : (
                <div>
                  {filteredSettlementRecords.map((r, i) => {
                    const hasBill = Number(r.bill_amount || 0) > 0;
                    const hasBooking = Number(r.booking_amount || 0) > 0;
                    return (
                      <div
                        key={r.id || i}
                        className="p-3 rounded-3 mb-2 d-flex align-items-start gap-3"
                        style={{
                          backgroundColor: "white",
                          border: "1px solid #e3e6f0",
                        }}
                      >
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 40,
                            height: 40,
                            backgroundColor: "#1cc88a18",
                          }}
                        >
                          <CheckCircle size={20} style={{ color: "#1cc88a" }} />
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <strong
                                style={{ fontSize: 14, color: "#2c3e50" }}
                              >
                                ₹{Number(r.amount || 0).toLocaleString()}{" "}
                                settled
                              </strong>
                              <small
                                className="d-block text-muted"
                                style={{ fontSize: 10 }}
                              >
                                {formatDateTime(r.created_at)}
                              </small>
                            </div>
                          </div>
                          <div className="d-flex gap-2 mt-2">
                            {hasBill && (
                              <span
                                className="px-2 py-1 rounded-2 fw-semibold"
                                style={{
                                  fontSize: 10,
                                  backgroundColor: "#f6c23e18",
                                  color: "#f6c23e",
                                }}
                              >
                                Bill: ₹
                                {Number(r.bill_amount || 0).toLocaleString()}
                              </span>
                            )}
                            {hasBooking && (
                              <span
                                className="px-2 py-1 rounded-2 fw-semibold"
                                style={{
                                  fontSize: 10,
                                  backgroundColor: "#f39c1218",
                                  color: "#f39c12",
                                }}
                              >
                                Booking: ₹
                                {Number(r.booking_amount || 0).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card.Body>
          </Card>
        </>
      )}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        .spin { animation: spin 1s linear infinite }
      `}</style>
    </Container>
  );
};

export default Wallet;
