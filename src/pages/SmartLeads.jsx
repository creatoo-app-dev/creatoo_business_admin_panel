"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Col,
  Container,
  Form,
  InputGroup,
  Modal,
  Row,
  Spinner,
  Table,
} from "react-bootstrap";
import {
  ArrowClockwise,
  ChatDots,
  CheckCircle,
  Clock,
  CurrencyRupee,
  FileText,
  GeoAlt,
  HourglassSplit,
  Search,
  Send,
  XCircle,
} from "react-bootstrap-icons";
import { toast } from "react-toastify";
import smartLeadService from "../api/smartLeadService";

const TAB_CONFIG = [
  {
    key: "new",
    label: "New Leads",
    color: "#f6c23e",
    gradient: "linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)",
    icon: HourglassSplit,
  },
  {
    key: "submitted",
    label: "Submitted Quotes",
    color: "#36b9cc",
    gradient: "linear-gradient(135deg, #36b9cc 0%, #258391 100%)",
    icon: FileText,
  },
  {
    key: "in_progress",
    label: "In Progress",
    color: "#4e73df",
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    icon: Clock,
  },
  {
    key: "accepted",
    label: "Accepted Bookings",
    color: "#1cc88a",
    gradient: "linear-gradient(135deg, #1cc88a 0%, #13855c 100%)",
    icon: CheckCircle,
  },
  {
    key: "expired",
    label: "Expired / Closed",
    color: "#858796",
    gradient: "linear-gradient(135deg, #858796 0%, #6c757d 100%)",
    icon: XCircle,
  },
];

const EMPTY_QUOTE = {
  package_name: "",
  service_name: "",
  product_brand: "",
  coverage: "",
  quoted_price: "",
  warranty: "",
  installation_duration: "",
  inclusions: "",
  additional_services: "",
  studio_remarks: "",
  valid_until: "",
};

const statusBadgeVariant = (status) => {
  const s = String(status || "").toLowerCase();
  if (["booked", "completed", "accepted"].includes(s)) return "success";
  if (["customer_arrived", "service_in_progress", "quotations_received"].includes(s))
    return "info";
  if (["quotations_pending", "booking_pending", "received", "viewed"].includes(s))
    return "warning";
  if (["declined", "cancelled", "lost", "expired"].includes(s)) return "danger";
  return "secondary";
};

const SmartLeads = () => {
  const [activeTab, setActiveTab] = useState("new");
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const [detailModal, setDetailModal] = useState({ show: false, item: null, detail: null });
  const [quoteModal, setQuoteModal] = useState({ show: false, item: null, form: EMPTY_QUOTE });
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatSending, setChatSending] = useState(false);

  const fetchInbox = async () => {
    setLoading(true);
    try {
      const res = await smartLeadService.getInbox("all");
      setAllItems(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInbox();
  }, []);

  const matchesTab = (row, tabKey) => {
    const leadStatus = String(row?.lead?.status || "").toLowerCase();
    const responseStatus = String(row?.response_status || "").toLowerCase();
    if (tabKey === "new") {
      return (
        ["received", "viewed"].includes(responseStatus) &&
        !["expired", "cancelled", "lost", "booked", "completed"].includes(leadStatus)
      );
    }
    if (tabKey === "submitted") {
      return responseStatus === "quotation_submitted" && !["expired", "cancelled", "lost"].includes(leadStatus);
    }
    if (tabKey === "in_progress") {
      return ["booking_pending", "booked", "customer_arrived", "service_in_progress"].includes(
        leadStatus,
      );
    }
    if (tabKey === "accepted") {
      return (
        responseStatus === "accepted" ||
        ["booked", "customer_arrived", "service_in_progress", "completed"].includes(leadStatus)
      );
    }
    if (tabKey === "expired") {
      return (
        ["expired", "declined", "not_selected"].includes(responseStatus) ||
        ["expired", "cancelled", "lost"].includes(leadStatus)
      );
    }
    return true;
  };

  const tabCounts = useMemo(() => {
    const counts = {};
    for (const t of TAB_CONFIG) {
      counts[t.key] = allItems.filter((row) => matchesTab(row, t.key)).length;
    }
    return counts;
  }, [allItems]);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter((row) => {
      if (activeTab !== "all" && !matchesTab(row, activeTab)) return false;
      if (!q) return true;
      const lead = row.lead || {};
      const vehicle = lead.vehicle_snapshot || {};
      return (
        lead.lead_code?.toLowerCase().includes(q) ||
        lead.area?.toLowerCase().includes(q) ||
        lead.city?.toLowerCase().includes(q) ||
        lead.pincode?.toLowerCase().includes(q) ||
        vehicle.brand?.toLowerCase().includes(q) ||
        vehicle.model?.toLowerCase().includes(q) ||
        (lead.requested_services || []).join(" ").toLowerCase().includes(q)
      );
    });
  }, [allItems, activeTab, search]);

  const openDetails = async (item) => {
    setDetailModal({ show: true, item, detail: null });
    setMessages([]);
    try {
      await smartLeadService.markViewed(item.lead.id);
      const [detailRes, msgRes] = await Promise.all([
        smartLeadService.getLeadDetail(item.lead.id),
        smartLeadService.getMessages(item.lead.id),
      ]);
      setDetailModal({ show: true, item, detail: detailRes?.data || null });
      setMessages(Array.isArray(msgRes?.data) ? msgRes.data : []);
      fetchInbox();
    } catch (err) {
      toast.error("Failed to load lead details");
    }
  };

  const openQuoteModal = (item) => {
    const q = item.quotation;
    const defaultDate = new Date(Date.now() + 72 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    setQuoteModal({
      show: true,
      item,
      form: {
        package_name: q?.package_name || "",
        service_name:
          q?.service_name ||
          (Array.isArray(item.lead?.requested_services)
            ? item.lead.requested_services[0] || ""
            : ""),
        product_brand: q?.product_brand || "",
        coverage: q?.coverage || "",
        quoted_price: q?.quoted_price ?? "",
        warranty: q?.warranty || "",
        installation_duration: q?.installation_duration || "",
        inclusions: q?.inclusions || "",
        additional_services: q?.additional_services || "",
        studio_remarks: q?.studio_remarks || "",
        valid_until: q?.valid_until
          ? new Date(q.valid_until).toISOString().slice(0, 10)
          : defaultDate,
      },
    });
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    const { item, form } = quoteModal;
    if (!item) return;
    setSubmitting(true);
    try {
      await smartLeadService.submitQuotation(item.lead.id, {
        ...form,
        quoted_price: Number(form.quoted_price || 0),
      });
      toast.success(item.quotation ? "Quotation updated" : "Quotation submitted");
      setQuoteModal({ show: false, item: null, form: EMPTY_QUOTE });
      fetchInbox();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Failed to submit quotation");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdrawQuote = async (item) => {
    if (!window.confirm(`Withdraw quotation for ${item.lead.lead_code}?`)) return;
    try {
      await smartLeadService.withdrawQuotation(item.lead.id);
      toast.success("Quotation withdrawn");
      fetchInbox();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to withdraw quotation");
    }
  };

  const handleDecline = async (item) => {
    const reason = window.prompt("Optional reason for declining this lead:", "Not available");
    if (reason === null) return;
    try {
      await smartLeadService.declineLead(item.lead.id, reason);
      toast.success("Lead declined");
      fetchInbox();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to decline lead");
    }
  };

  const handleStatusUpdate = async (item, nextStatus) => {
    try {
      await smartLeadService.updateServiceStatus(item.lead.id, nextStatus);
      toast.success(`Status updated to ${nextStatus.replace(/_/g, " ")}`);
      fetchInbox();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status");
    }
  };

  useEffect(() => {
    const leadId = detailModal.item?.lead?.id;
    if (!detailModal.show || !leadId) return undefined;
    const timer = setInterval(async () => {
      try {
        const msgRes = await smartLeadService.getMessages(leadId);
        const next = Array.isArray(msgRes?.data) ? msgRes.data : [];
        setMessages((prev) => {
          if (
            prev.length === next.length &&
            (prev.length === 0 || prev[prev.length - 1]?.id === next[next.length - 1]?.id)
          ) {
            return prev;
          }
          return next;
        });
      } catch {
        // ignore transient poll errors
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [detailModal.show, detailModal.item?.lead?.id]);

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatText.trim() || !detailModal.item) return;
    setChatSending(true);
    try {
      await smartLeadService.sendMessage(detailModal.item.lead.id, chatText.trim());
      setChatText("");
      const msgRes = await smartLeadService.getMessages(detailModal.item.lead.id);
      setMessages(Array.isArray(msgRes?.data) ? msgRes.data : []);
    } catch (err) {
      toast.error("Failed to send message");
    } finally {
      setChatSending(false);
    }
  };

  return (
    <Container fluid className="px-4 pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#2c3e50" }}>
            Leads &amp; Quotations
          </h2>
          <p className="text-muted mb-0 small">
            Respond to customer detailing inquiries, submit quotations, and manage booked jobs
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill d-flex align-items-center gap-1"
            onClick={fetchInbox}
            disabled={loading}
          >
            <ArrowClockwise /> Refresh
          </Button>
          <Badge
            className="px-3 py-2 rounded-pill d-flex align-items-center gap-1 border-0"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)" }}
          >
            <FileText /> {allItems.length} Total
          </Badge>
        </div>
      </div>

      {/* Gradient Stat Cards matching Bookings.jsx */}
      <Row className="g-3 mb-4">
        {TAB_CONFIG.slice(0, 4).map(({ key, label, gradient, icon: Icon }) => (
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
                  <h3 className="fw-bold mb-0">{tabCounts[key] || 0}</h3>
                  <small className="text-white opacity-75">{label}</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Filter Pills + Search Card matching Bookings.jsx */}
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
            <Col lg={8}>
              <div className="d-flex gap-2 flex-wrap">
                <Button
                  variant={activeTab === "all" ? "primary" : "outline-secondary"}
                  size="sm"
                  className="rounded-pill px-3"
                  style={
                    activeTab === "all"
                      ? {
                          background: "linear-gradient(135deg, #667eea, #764ba2)",
                          border: "none",
                        }
                      : {}
                  }
                  onClick={() => setActiveTab("all")}
                >
                  All ({allItems.length})
                </Button>
                {TAB_CONFIG.map(({ key, label, color, icon: Icon }) => (
                  <Button
                    key={key}
                    variant={activeTab === key ? "primary" : "outline-secondary"}
                    size="sm"
                    className="d-flex align-items-center gap-1 rounded-pill"
                    style={
                      activeTab === key ? { background: color, border: "none" } : {}
                    }
                    onClick={() => setActiveTab(key)}
                  >
                    <Icon size={13} /> {label} ({tabCounts[key] || 0})
                  </Button>
                ))}
              </div>
            </Col>
            <Col lg={4}>
              <InputGroup size="sm">
                <InputGroup.Text className="bg-white border-end-0 rounded-start-pill">
                  <Search className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  className="border-start-0 rounded-end-pill"
                  placeholder="Search lead code, area, car, service..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </InputGroup>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Leads List Card */}
      <Card className="border-0 shadow-sm" style={{ borderRadius: 14 }}>
        <Card.Body className="p-3">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="text-center text-muted py-5">
              <FileText size={32} className="mb-2 opacity-50" />
              <div>No leads found in this view.</div>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Lead</th>
                    <th>Vehicle</th>
                    <th>Location</th>
                    <th>Services &amp; Budget</th>
                    <th>Status</th>
                    <th>Your Quote</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((item) => {
                    const lead = item.lead || {};
                    const vehicle = lead.vehicle_snapshot || {};
                    const q = item.quotation;
                    const leadStatus = String(lead.status || "").toLowerCase();
                    const isBookedForMe = [
                      "booking_pending",
                      "booked",
                      "customer_arrived",
                      "service_in_progress",
                      "completed",
                    ].includes(leadStatus);
                    return (
                      <tr key={item.distribution_id || lead.id}>
                        <td>
                          <div className="fw-bold" style={{ color: "#2c3e50" }}>
                            {lead.lead_code}
                          </div>
                          <small className="text-muted">
                            {lead.customer_name || "Verified Customer"}
                          </small>
                          {lead.customer_mobile && (
                            <div>
                              <small className="text-success fw-semibold">
                                {lead.customer_mobile}
                              </small>
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="fw-semibold">
                            {[vehicle.brand, vehicle.model].filter(Boolean).join(" ") || "-"}
                          </div>
                          <small className="text-muted">
                            {[vehicle.year, vehicle.colour].filter(Boolean).join(" • ")}
                          </small>
                        </td>
                        <td>
                          <div className="d-flex align-items-center gap-1">
                            <GeoAlt size={13} className="text-muted" />
                            <span>
                              {lead.area}, {lead.city}
                            </span>
                          </div>
                          {/* <small className="text-muted">{lead.pincode}</small> */}
                        </td>
                        <td>
                          <div className="small fw-semibold">
                            {(lead.requested_services || []).join(", ") || "-"}
                          </div>
                          <small className="text-muted">
                            {lead.budget_label || "Flexible"}
                            {lead.timeline ? ` • ${lead.timeline}` : ""}
                          </small>
                        </td>
                        <td>
                          <Badge bg={statusBadgeVariant(lead.status)} className="rounded-pill">
                            {String(lead.status || "").replace(/_/g, " ").toUpperCase()}
                          </Badge>
                          <div className="mt-1">
                            <Badge bg={statusBadgeVariant(item.response_status)} pill>
                              {String(item.response_status || "").replace(/_/g, " ")}
                            </Badge>
                          </div>
                        </td>
                        <td>
                          {q ? (
                            <div>
                              <div className="fw-bold text-primary d-flex align-items-center">
                                <CurrencyRupee size={14} />
                                {Number(q.quoted_price || 0).toLocaleString()}
                              </div>
                              <small className="text-muted">
                                {q.package_name}
                                {Number(q.revision_no || 1) > 1
                                  ? ` (Rev ${q.revision_no})`
                                  : ""}
                              </small>
                            </div>
                          ) : (
                            <span className="text-muted small">Not submitted</span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-1 flex-wrap">
                            <Button
                              size="sm"
                              variant="outline-secondary"
                              className="rounded-pill d-flex align-items-center gap-1"
                              onClick={() => openDetails(item)}
                            >
                              <ChatDots size={13} /> Details &amp; Chat
                            </Button>
                            {!isBookedForMe &&
                              !["expired", "cancelled", "lost"].includes(leadStatus) && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    className="rounded-pill"
                                    style={{
                                      background:
                                        "linear-gradient(135deg, #667eea, #764ba2)",
                                      border: "none",
                                    }}
                                    onClick={() => openQuoteModal(item)}
                                  >
                                    {q ? "Edit Quote" : "Submit Quote"}
                                  </Button>
                                  {q && q.status === "submitted" && (
                                    <Button
                                      size="sm"
                                      variant="outline-warning"
                                      className="rounded-pill"
                                      onClick={() => handleWithdrawQuote(item)}
                                    >
                                      Withdraw
                                    </Button>
                                  )}
                                  {!q && item.response_status !== "declined" && (
                                    <Button
                                      size="sm"
                                      variant="outline-danger"
                                      className="rounded-pill"
                                      onClick={() => handleDecline(item)}
                                    >
                                      Decline
                                    </Button>
                                  )}
                                </>
                              )}
                            {leadStatus === "booked" && (
                              <Button
                                size="sm"
                                variant="info"
                                className="rounded-pill text-white"
                                onClick={() => handleStatusUpdate(item, "customer_arrived")}
                              >
                                Customer Arrived
                              </Button>
                            )}
                            {["booked", "customer_arrived"].includes(leadStatus) && (
                              <Button
                                size="sm"
                                variant="warning"
                                className="rounded-pill"
                                onClick={() => handleStatusUpdate(item, "service_in_progress")}
                              >
                                Start Service
                              </Button>
                            )}
                            {leadStatus === "service_in_progress" && (
                              <Button
                                size="sm"
                                variant="success"
                                className="rounded-pill"
                                onClick={() => handleStatusUpdate(item, "completed")}
                              >
                                Mark Completed
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Lead Details + In-App Chat Modal */}
      <Modal
        show={detailModal.show}
        onHide={() => setDetailModal({ show: false, item: null, detail: null })}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold" style={{ color: "#2c3e50" }}>
            Lead Details — {detailModal.item?.lead?.lead_code}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detailModal.item && (
            <Row className="g-3">
              <Col md={6}>
                <Card className="border-0 bg-light h-100" style={{ borderRadius: 12 }}>
                  <Card.Body>
                    <h6 className="fw-bold mb-2">Customer &amp; Requirement</h6>
                    <p className="mb-1 small">
                      <strong>Location:</strong> {detailModal.item.lead.area},{" "}
                      {detailModal.item.lead.city}
                      {/* ({detailModal.item.lead.pincode}) */}
                    </p>
                    <p className="mb-1 small">
                      <strong>Services:</strong>{" "}
                      {(detailModal.item.lead.requested_services || []).join(", ")}
                    </p>
                    <p className="mb-1 small">
                      <strong>Budget:</strong> {detailModal.item.lead.budget_label || "Flexible"}
                    </p>
                    {detailModal.item.lead.timeline && (
                      <p className="mb-1 small">
                        <strong>Timeline:</strong> {detailModal.item.lead.timeline}
                      </p>
                    )}
                    <p className="mb-1 small">
                      <strong>Preferred Slot:</strong>{" "}
                      {detailModal.item.lead.preferred_appointment_date || "Flexible"}{" "}
                      {detailModal.item.lead.preferred_appointment_time || ""}
                    </p>
                    {detailModal.detail?.lead?.additional_requirements && (
                      <p className="mb-1 small">
                        <strong>Notes:</strong> {detailModal.detail.lead.additional_requirements}
                      </p>
                    )}
                    {Array.isArray(detailModal.item.lead.image_urls) &&
                      detailModal.item.lead.image_urls.length > 0 && (
                        <div className="d-flex gap-2 flex-wrap mt-2">
                          {detailModal.item.lead.image_urls.map((url, idx) => (
                            <a key={idx} href={url} target="_blank" rel="noreferrer">
                              <img
                                src={url}
                                alt={`Vehicle ${idx + 1}`}
                                style={{
                                  width: 72,
                                  height: 72,
                                  objectFit: "cover",
                                  borderRadius: 10,
                                }}
                              />
                            </a>
                          ))}
                        </div>
                      )}
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <h6 className="fw-bold mb-2">Customer Chat</h6>
                <div
                  className="border rounded-3 p-2 mb-2 bg-light"
                  style={{ height: 220, overflowY: "auto" }}
                >
                  {messages.length === 0 ? (
                    <div className="text-muted small text-center mt-5">
                      No messages yet.
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`mb-2 d-flex ${
                          m.sender_role === "business"
                            ? "justify-content-end"
                            : "justify-content-start"
                        }`}
                      >
                        <div
                          className={`px-3 py-1 rounded-pill small ${
                            m.sender_role === "business"
                              ? "text-white"
                              : "bg-white border"
                          }`}
                          style={
                            m.sender_role === "business"
                              ? { background: "linear-gradient(135deg, #667eea, #764ba2)" }
                              : {}
                          }
                        >
                          {m.message}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <Form onSubmit={handleSendChat} className="d-flex gap-2">
                  <Form.Control
                    size="sm"
                    className="rounded-pill"
                    placeholder="Reply to customer..."
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="rounded-pill px-3 d-flex align-items-center gap-1"
                    style={{
                      background: "linear-gradient(135deg, #667eea, #764ba2)",
                      border: "none",
                    }}
                    disabled={chatSending}
                  >
                    <Send size={13} /> Send
                  </Button>
                </Form>
              </Col>
            </Row>
          )}
        </Modal.Body>
      </Modal>

      {/* Submit / Edit Quotation Modal */}
      <Modal
        show={quoteModal.show}
        onHide={() => setQuoteModal({ show: false, item: null, form: EMPTY_QUOTE })}
        size="lg"
        centered
      >
        <Form onSubmit={handleSubmitQuote}>
          <Modal.Header closeButton className="border-0 pb-0">
            <Modal.Title className="fw-bold" style={{ color: "#2c3e50" }}>
              {quoteModal.item?.quotation ? "Update Quotation" : "Submit Quotation"} —{" "}
              {quoteModal.item?.lead?.lead_code}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Package Name *</Form.Label>
                <Form.Control
                  required
                  value={quoteModal.form.package_name}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, package_name: e.target.value },
                    }))
                  }
                  placeholder="e.g. Full Body Self-Healing PPF"
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Service Name *</Form.Label>
                <Form.Control
                  required
                  value={quoteModal.form.service_name}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, service_name: e.target.value },
                    }))
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Product Brand</Form.Label>
                <Form.Control
                  value={quoteModal.form.product_brand}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, product_brand: e.target.value },
                    }))
                  }
                  placeholder="e.g. Garware / XPEL / 3M"
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Coverage</Form.Label>
                <Form.Control
                  value={quoteModal.form.coverage}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, coverage: e.target.value },
                    }))
                  }
                  placeholder="e.g. Full Body / Front Bumper"
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Total Quoted Price (₹) *</Form.Label>
                <Form.Control
                  type="number"
                  required
                  min={1}
                  value={quoteModal.form.quoted_price}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, quoted_price: e.target.value },
                    }))
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Valid Until</Form.Label>
                <Form.Control
                  type="date"
                  value={quoteModal.form.valid_until}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, valid_until: e.target.value },
                    }))
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Warranty</Form.Label>
                <Form.Control
                  value={quoteModal.form.warranty}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, warranty: e.target.value },
                    }))
                  }
                  placeholder="e.g. 5 Years"
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Installation Duration</Form.Label>
                <Form.Control
                  value={quoteModal.form.installation_duration}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, installation_duration: e.target.value },
                    }))
                  }
                  placeholder="e.g. 2 Days"
                />
              </Col>
              <Col md={12}>
                <Form.Label className="small fw-semibold">Inclusions</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={quoteModal.form.inclusions}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, inclusions: e.target.value },
                    }))
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Additional Services</Form.Label>
                <Form.Control
                  value={quoteModal.form.additional_services}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, additional_services: e.target.value },
                    }))
                  }
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Studio Remarks</Form.Label>
                <Form.Control
                  value={quoteModal.form.studio_remarks}
                  onChange={(e) =>
                    setQuoteModal((p) => ({
                      ...p,
                      form: { ...p.form, studio_remarks: e.target.value },
                    }))
                  }
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button
              variant="outline-secondary"
              className="rounded-pill px-3"
              onClick={() => setQuoteModal({ show: false, item: null, form: EMPTY_QUOTE })}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-pill px-4"
              style={{
                background: "linear-gradient(135deg, #667eea, #764ba2)",
                border: "none",
              }}
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Submit Quotation"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default SmartLeads;
