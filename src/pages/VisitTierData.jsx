"use client";

import { useState, useEffect, useRef } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Button,
  Dropdown,
} from "react-bootstrap";
import jsPDF from "jspdf";
import "jspdf-autotable";
import {
  People,
  Clock,
  Calendar,
  ArrowUp,
  Award,
  Download,
  ArrowClockwise,
  Star,
  Shield,
  CreditCard,
  CheckCircle,
  CalendarEvent,
  Search,
  X,
} from "react-bootstrap-icons";
import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";
import { useAuth } from "../context/AuthContext";

const VisitTierData = () => {
  const { user, businessId } = useAuth();
  const [visits, setVisits] = useState({
    premium: 0,
    elite: 0,
    core: 0,
    new: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [visitStats, setVisitStats] = useState({
    totalVisits: 0,
    avgVisitsPerCustomer: 0,
    repeatVisitPercentage: 0,
    peakVisitHour: "",
    peakVisitDay: "",
  });
  const [days, setDays] = useState([]);
  const [tierTrends, setTierTrends] = useState([]);
  const [monthlyRecords, setMonthlyRecords] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [subscription, setSubscription] = useState(null);

  // Tier colors - Gold, Silver, Bronze as provided
  const tierColors = {
    premium: {
      gradient: "linear-gradient(135deg, #F4D98A 0%, #EBCB71 100%)",
      text: "#8B6914",
      bg: "#FFF8E7",
    },
    elite: {
      gradient: "linear-gradient(135deg, #E9E9EC 0%, #C9C9CE 100%)",
      text: "#5A5A5A",
      bg: "#F5F5F7",
    },
    core: {
      gradient: "linear-gradient(135deg, #E9A171 0%, #C67C4E 100%)",
      text: "#7D4A24",
      bg: "#FFF3EB",
    },
    new: {
      gradient: "linear-gradient(135deg, #81C784 0%, #4CAF50 100%)",
      text: "#2E7D32",
      bg: "#E8F5E9",
    },
  };

  // Format date to YYYY-MM-DD for comparison
  const formatDateForComparison = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  // Format time to 12-hour format
  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const date = new Date(timeString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Format date to short format (e.g., Jan 1)
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, startDate, endDate]);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/subscription/business/current`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
              "Content-Type": "application/json",
            },
          },
        );
        if (response.data.subscription) {
          setSubscription(response.data.subscription);
        }
      } catch (error) {
        console.error("Error fetching subscription:", error);
      }
    };
    fetchSubscription();
  }, []);

  useEffect(() => {
    const fetchVisitData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get(`${API_BASE_URL}/api/visit/history`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        });

        if (response.data.status) {
          const { summary, days } = response.data;

          // Update visits summary
          setVisits({
            premium: summary.premium || 0,
            elite: summary.elite || 0,
            core: summary.core || 0,
            new: summary.new || 0,
          });

          // Format days data for display with business owner filtering
          const formattedDays = days.map((day) => {
            // Filter visits based on user role
            let filteredVisits = day.visits;

            // If user is a business owner, show only visits to their business
            if (user?.role !== "admin" && businessId) {
              filteredVisits = day.visits.filter(
                (visit) => visit.business_id === businessId,
              );
            }

            return {
              date: day.date,
              visits: filteredVisits.map((visit) => ({
                ...visit,
                name: visit.name || "Unknown Customer",
                card_number: visit.card_number || "N/A",
                tier: visit.tier || "new",
                time: visit.time,
                business_name: visit.business_name || "Unknown Business",
                business_id: visit.business_id || null,
              })),
            };
          });

          setDays(formattedDays);

          // Calculate stats based on filtered data for business owners
          let visitSummary;
          if (user?.role !== "admin" && businessId) {
            // For business owners, calculate summary from their filtered visits
            const ownerVisits = formattedDays.flatMap((day) => day.visits);
            visitSummary = {
              premium: ownerVisits.filter((v) => v.tier === "premium").length,
              elite: ownerVisits.filter((v) => v.tier === "elite").length,
              core: ownerVisits.filter((v) => v.tier === "core").length,
              new: ownerVisits.filter((v) => v.tier === "new").length,
            };
          } else {
            // For admins, use the original summary
            visitSummary = {
              premium: summary.premium || 0,
              elite: summary.elite || 0,
              core: summary.core || 0,
              new: summary.new || 0,
            };
          }

          // Update visits summary
          setVisits(visitSummary);

          // Calculate stats
          const totalVisits = Object.values(visitSummary).reduce(
            (a, b) => a + b,
            0,
          );
          const totalCustomers = new Set(
            formattedDays.flatMap((day) =>
              day.visits.map((v) => v.card_number),
            ),
          ).size;

          const avgVisitsPerCustomer =
            totalCustomers > 0 ? (totalVisits / totalCustomers).toFixed(1) : 0;

          setVisitStats({
            totalVisits,
            avgVisitsPerCustomer,
            repeatVisitPercentage: calculateRepeatPercentage(formattedDays),
            peakVisitHour: calculatePeakHour(formattedDays),
            peakVisitDay: calculatePeakDay(formattedDays),
          });

          // Prepare data for tier trends chart (last 7 days)
          const last7Days = [...formattedDays].slice(0, 7).reverse();
          const trends = last7Days.map((day) => {
            const dayVisits = day.visits.reduce(
              (acc, visit) => {
                acc[visit.tier] = (acc[visit.tier] || 0) + 1;
                return acc;
              },
              { premium: 0, elite: 0, core: 0, new: 0 },
            );

            return {
              date: formatDate(day.date),
              ...dayVisits,
            };
          });

          setTierTrends(trends);
        }
      } catch (error) {
        console.error("Error fetching visit data:", error);
        setError("Failed to load visit data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    const calculateRepeatPercentage = (days) => {
      const customerVisits = new Map();

      days.forEach((day) => {
        day.visits.forEach((visit) => {
          if (!customerVisits.has(visit.card_number)) {
            customerVisits.set(visit.card_number, 0);
          }
          customerVisits.set(
            visit.card_number,
            customerVisits.get(visit.card_number) + 1,
          );
        });
      });

      const repeatCustomers = Array.from(customerVisits.values()).filter(
        (count) => count > 1,
      ).length;
      const totalCustomers = customerVisits.size;

      return totalCustomers > 0
        ? Math.round((repeatCustomers / totalCustomers) * 100)
        : 0;
    };

    const calculatePeakHour = (days) => {
      const hourCounts = new Map();

      days.forEach((day) => {
        day.visits.forEach((visit) => {
          const hour = new Date(visit.time).getHours();
          hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
        });
      });

      if (hourCounts.size === 0) return "N/A";

      const peakHour = Array.from(hourCounts.entries()).sort(
        (a, b) => b[1] - a[1],
      )[0][0];

      return `${peakHour % 12 || 12} ${peakHour < 12 ? "AM" : "PM"}`;
    };

    const calculatePeakDay = (days) => {
      const dayCounts = new Map();
      const daysOfWeek = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];

      days.forEach((day) => {
        const date = new Date(day.date);
        const dayName = daysOfWeek[date.getDay()];
        dayCounts.set(
          dayName,
          (dayCounts.get(dayName) || 0) + day.visits.length,
        );
      });

      if (dayCounts.size === 0) return "N/A";

      return Array.from(dayCounts.entries()).sort((a, b) => b[1] - a[1])[0][0];
    };

    fetchVisitData();
  }, [refreshing]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  useEffect(() => {
    if (days.length > 0) {
      const visits = [];
      days.forEach((day) => {
        day.visits.forEach((visit) => {
          visits.push({
            ...visit,
            date: day.date,
            time: visit.time,
            card_number: visit.card_number || "N/A",
            name: visit.name || "Unknown Customer",
            business_name: visit.business_name || "Unknown Business",
            business_id: visit.business_id || null,
          });
        });
      });

      let filtered = visits;

      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (visit) =>
            (visit.name && visit.name.toLowerCase().includes(searchLower)) ||
            (visit.card_number &&
              visit.card_number.toString().includes(searchTerm)) ||
            (visit.business_name &&
              visit.business_name.toLowerCase().includes(searchLower)),
        );
      }

      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        filtered = filtered.filter((visit) => new Date(visit.time) >= start);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filtered = filtered.filter((visit) => new Date(visit.time) <= end);
      }

      filtered.sort((a, b) => new Date(b.time) - new Date(a.time));

      setFilteredVisits(filtered);
    }
  }, [days, searchTerm, startDate, endDate]);

  // Export data function
  const exportData = (format) => {
    if (days.length === 0) {
      alert("No data available to export");
      return;
    }

    try {
      const visitsToExport =
        searchTerm || startDate || endDate
          ? filteredVisits
          : days.flatMap((day) => day.visits || []);

      if (visitsToExport.length === 0) {
        alert("No data available to export with current filters");
        return;
      }

      const processedVisits = visitsToExport.map((visit) => ({
        date: visit.time ? new Date(visit.time).toLocaleDateString() : "N/A",
        time: visit.time ? new Date(visit.time).toLocaleTimeString() : "N/A",
        name: visit.name || "N/A",
        tier: visit.tier || "N/A",
        card_number: visit.card_number || "N/A",
        business_name: visit.business_name || "N/A",
        business_id: visit.business_id || "N/A",
      }));

      if (format === "csv") {
        exportToCSV(processedVisits);
      }
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Error exporting data. Please check console for details.");
    }
  };

  const exportToCSV = (data) => {
    try {
      const headers = [
        "Date",
        "Time",
        "Customer Name",
        "Tier",
        "Card Number",
        "Business Name",
      ];
      const csvRows = [
        headers.join(","),
        ...data.map((visit) =>
          [
            `"${visit.date}"`,
            `"${visit.time}"`,
            `"${(visit.name || "").toString().replace(/"/g, '""')}"`,
            `"${visit.tier}"`,
            `"${visit.card_number}"`,
            `"${(visit.business_name || "").toString().replace(/"/g, '""')}"`,
          ].join(","),
        ),
      ];

      const csvString = csvRows.join("\n");
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `visit_records_${new Date().toISOString().split("T")[0]}.csv`,
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting to CSV:", error);
      throw error;
    }
  };

  const getDaysRemaining = () => {
    if (!subscription?.end_date) return 0;
    const endDate = new Date(subscription.end_date);
    const today = new Date();
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const formatSubscriptionDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getTierBadgeStyle = (tier) => {
    const colors = tierColors[tier] || tierColors.new;
    return {
      background: colors.gradient,
      color: "#000000", // Force black text color
      padding: "4px 12px",
      borderRadius: "20px",
      fontSize: "0.75rem",
      fontWeight: 600,
      textTransform: "capitalize",
      whiteSpace: "nowrap",
      display: "inline-block",
    };
  };

  return (
    <Container fluid className="px-4 pb-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="mb-1 fw-bold">Visit & Tier Data</h2>
          <p className="text-muted mb-0 small">
            Track customer visits and tier distribution
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Button
            variant="light"
            className="d-flex align-items-center gap-2 border shadow-sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <ArrowClockwise className={refreshing ? "spin" : ""} size={16} />
            Refresh
          </Button>
        </div>
      </div>

      {subscription && (
        <Card
          className="border-0 shadow-sm mb-4"
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        >
          <Card.Body className="p-4">
            <Row className="align-items-center">
              <Col md={8}>
                <div className="d-flex align-items-center mb-3">
                  <div
                    className="p-2 rounded-circle me-3"
                    style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                  >
                    <CreditCard size={24} className="text-white" />
                  </div>
                  <div>
                    <h5 className="text-white mb-0 fw-bold">
                      Active Subscription
                    </h5>
                    <small className="text-white-50">
                      Transaction ID: {subscription.transaction_id}
                    </small>
                  </div>
                </div>
                <Row className="g-4">
                  <Col xs={6} sm={3}>
                    <div className="text-white-50 small mb-1">Plan Price</div>
                    <div className="text-white fw-bold h5 mb-0">
                      ₹{subscription.price}
                    </div>
                  </Col>
                  <Col xs={6} sm={3}>
                    <div className="text-white-50 small mb-1">Duration</div>
                    <div className="text-white fw-bold h5 mb-0">
                      {subscription.duration} Days
                    </div>
                  </Col>
                  <Col xs={6} sm={3}>
                    <div className="text-white-50 small mb-1">Start Date</div>
                    <div className="text-white fw-bold">
                      {formatSubscriptionDate(subscription.start_date)}
                    </div>
                  </Col>
                  <Col xs={6} sm={3}>
                    <div className="text-white-50 small mb-1">End Date</div>
                    <div className="text-white fw-bold">
                      {formatSubscriptionDate(subscription.end_date)}
                    </div>
                  </Col>
                </Row>
              </Col>
              <Col md={4} className="text-md-end mt-3 mt-md-0">
                <div
                  className="d-inline-block p-3 rounded-3"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  <div className="text-white-50 small mb-1">Days Remaining</div>
                  <div className="text-white fw-bold display-5">
                    {getDaysRemaining()}
                  </div>
                  <Badge
                    bg={
                      subscription.status === "active" ? "success" : "warning"
                    }
                    className="mt-2 text-capitalize"
                  >
                    <CheckCircle size={12} className="me-1" />
                    {subscription.status}
                  </Badge>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      <Row className="mb-4 g-3">
        {/* Premium Tier Card */}
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 overflow-hidden">
            <div
              style={{ height: "4px", background: tierColors.premium.gradient }}
            ></div>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Premium Customers
                  </p>
                  <h2
                    className="mb-0 fw-bold"
                    style={{ color: tierColors.premium.text }}
                  >
                    {visits.premium}
                  </h2>
                </div>
                <div
                  className="p-3 rounded-3"
                  style={{ background: tierColors.premium.gradient }}
                >
                  <Award className="text-white" size={24} />
                </div>
              </div>
              <div className="mt-3 pt-3 border-top">
                <div className="d-flex align-items-center text-muted small">
                  <ArrowUp className="text-success me-1" size={14} />
                  <span>Gold tier members</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Elite Tier Card */}
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 overflow-hidden">
            <div
              style={{ height: "4px", background: tierColors.elite.gradient }}
            ></div>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Elite Customers
                  </p>
                  <h2
                    className="mb-0 fw-bold"
                    style={{ color: tierColors.elite.text }}
                  >
                    {visits.elite}
                  </h2>
                </div>
                <div
                  className="p-3 rounded-3"
                  style={{ background: tierColors.elite.gradient }}
                >
                  <Shield className="text-white" size={24} />
                </div>
              </div>
              <div className="mt-3 pt-3 border-top">
                <div className="d-flex align-items-center text-muted small">
                  <ArrowUp className="text-success me-1" size={14} />
                  <span>Silver tier members</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Core Tier Card */}
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 overflow-hidden">
            <div
              style={{ height: "4px", background: tierColors.core.gradient }}
            ></div>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Core Customers
                  </p>
                  <h2
                    className="mb-0 fw-bold"
                    style={{ color: tierColors.core.text }}
                  >
                    {visits.core}
                  </h2>
                </div>
                <div
                  className="p-3 rounded-3"
                  style={{ background: tierColors.core.gradient }}
                >
                  <People className="text-white" size={24} />
                </div>
              </div>
              <div className="mt-3 pt-3 border-top">
                <div className="d-flex align-items-center text-muted small">
                  <ArrowUp className="text-success me-1" size={14} />
                  <span>Bronze tier members</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* New Customers Card */}
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 overflow-hidden">
            <div
              style={{ height: "4px", background: tierColors.new.gradient }}
            ></div>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    New Customers
                  </p>
                  <h2
                    className="mb-0 fw-bold"
                    style={{ color: tierColors.new.text }}
                  >
                    {visits.new}
                  </h2>
                </div>
                <div
                  className="p-3 rounded-3"
                  style={{ background: tierColors.new.gradient }}
                >
                  <Star className="text-white" size={24} />
                </div>
              </div>
              <div className="mt-3 pt-3 border-top">
                <div className="d-flex align-items-center text-muted small">
                  <ArrowUp className="text-success me-1" size={14} />
                  <span>First time visitors</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Visit History Card */}
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="p-3 rounded-3"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                }}
              >
                <Clock className="text-white" size={24} />
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Visit History</h5>
                <small className="text-muted">
                  Complete record of all customer visits
                </small>
              </div>
            </div>
            <Dropdown>
              <Dropdown.Toggle
                size="sm"
                className="d-flex align-items-center gap-2 border-0"
                disabled={days.length === 0}
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  padding: "8px 16px",
                }}
              >
                <Download size={16} />
                Export
              </Dropdown.Toggle>
              <Dropdown.Menu className="shadow border-0">
                <Dropdown.Item
                  onClick={() => exportData("csv")}
                  className="d-flex align-items-center gap-2"
                >
                  <Download size={14} />
                  Export as CSV
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>

          {/* Filters */}
          <div
            className="d-flex flex-wrap align-items-center gap-3 mb-4 p-3 rounded-3"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <div className="d-flex align-items-center gap-2">
              <Search size={16} className="text-muted" />
              <input
                type="text"
                className="form-control form-control-sm border-0 bg-white shadow-sm"
                placeholder="Search customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "200px", borderRadius: "8px" }}
              />
            </div>

            <div className="d-flex align-items-center gap-2">
              <Calendar size={16} className="text-muted" />
              <input
                type="date"
                className="form-control form-control-sm border-0 bg-white shadow-sm"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={endDate || new Date().toISOString().split("T")[0]}
                style={{ width: "140px", borderRadius: "8px" }}
              />
              <span className="text-muted">to</span>
              <input
                type="date"
                className="form-control form-control-sm border-0 bg-white shadow-sm"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                max={new Date().toISOString().split("T")[0]}
                style={{ width: "140px", borderRadius: "8px" }}
              />
            </div>

            {(searchTerm || startDate || endDate) && (
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setStartDate("");
                  setEndDate("");
                }}
                style={{ borderRadius: "8px" }}
              >
                Clear All
              </Button>
            )}

            <div className="ms-auto text-muted small">
              {filteredVisits.length} records found
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead style={{ backgroundColor: "#f8f9fa" }}>
                <tr>
                  <th className="border-0 py-3">Date</th>
                  <th className="border-0 py-3">Time</th>
                  <th className="border-0 py-3">Card Number</th>
                  <th className="border-0 py-3">Customer Name</th>
                  <th className="border-0 py-3">Tier</th>
                  <th className="border-0 py-3">Business Name</th>
                </tr>
              </thead>
              <tbody>
                {filteredVisits.length > 0 ? (
                  filteredVisits
                    .slice(
                      (currentPage - 1) * itemsPerPage,
                      currentPage * itemsPerPage,
                    )
                    .map((visit, index) => {
                      const visitDate = new Date(visit.time);
                      return (
                        <tr key={index}>
                          <td className="py-3">
                            <div className="d-flex align-items-center">
                              <CalendarEvent
                                size={14}
                                className="me-2 text-muted"
                              />
                              <span className="fw-medium">
                                {visitDate.toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </td>
                          <td className="py-3">
                            <div className="d-flex align-items-center">
                              <Clock size={14} className="me-2 text-muted" />
                              <span>
                                {visitDate.toLocaleTimeString("en-IN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: true,
                                })}
                              </span>
                            </div>
                          </td>
                          <td className="py-3">
                            <Badge
                              bg="light"
                              text="dark"
                              className="font-monospace px-3 py-2"
                            >
                              #{visit.card_number || "N/A"}
                            </Badge>
                          </td>
                          <td className="py-3">
                            <div className="d-flex align-items-center">
                              <div
                                className="rounded-circle d-flex align-items-center justify-content-center me-2"
                                style={{
                                  width: "32px",
                                  height: "32px",
                                  backgroundColor:
                                    tierColors[visit.tier]?.bg || "#f0f0f0",
                                  color: tierColors[visit.tier]?.text || "#333",
                                }}
                              >
                                {(visit.name || "U").charAt(0).toUpperCase()}
                              </div>
                              <span className="fw-medium">
                                {visit.name || "N/A"}
                              </span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span style={getTierBadgeStyle(visit.tier)}>
                              {visit.tier}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="small">
                              {visit.business_name || "N/A"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div className="text-muted">
                        <People size={48} className="mb-3 opacity-50" />
                        <p className="mb-0">
                          {days.length > 0
                            ? "No matching records found"
                            : "No visit data available"}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredVisits.length > itemsPerPage && (
            <div className="d-flex justify-content-between align-items-center p-3 border-top mt-3">
              <div className="text-muted small">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, filteredVisits.length)} of{" "}
                {filteredVisits.length} entries
              </div>
              <div className="d-flex gap-1">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </Button>
                {Array.from(
                  {
                    length: Math.min(
                      5,
                      Math.ceil(filteredVisits.length / itemsPerPage),
                    ),
                  },
                  (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <Button
                        key={pageNum}
                        variant={
                          currentPage === pageNum
                            ? "primary"
                            : "outline-secondary"
                        }
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  },
                )}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  disabled={
                    currentPage ===
                    Math.ceil(filteredVisits.length / itemsPerPage)
                  }
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      <style>{`
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        tbody tr:hover {
          background-color: #f8f9fa !important;
        }
      `}</style>
    </Container>
  );
};

export default VisitTierData;
