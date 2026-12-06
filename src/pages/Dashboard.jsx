"use client";

import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  ButtonGroup,
} from "react-bootstrap";
import {
  Eye,
  ArrowUp,
  ArrowClockwise,
  People as Users,
  Speedometer2,
  GraphUp,
  Clock,
  Gift,
  Building,
  CreditCard,
  PersonPlus as UserPlus,
  Activity,
  Calendar3 as CalendarIcon,
  Award,
  Shield,
  Star,
  CheckCircleFill,
  XCircleFill,
} from "react-bootstrap-icons";
import ChartComponent from "../components/ChartComponent";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { API_BASE_URL } from "../config/appConfig";

const TIER_COLORS = {
  premium: {
    gradient: "linear-gradient(135deg, #F4D98A 0%, #EBCB71 100%)",
    solid: "#EBCB71",
    text: "#8B6914",
  },
  elite: {
    gradient: "linear-gradient(135deg, #E9E9EC 0%, #C9C9CE 100%)",
    solid: "#C9C9CE",
    text: "#5A5A5A",
  },
  core: {
    gradient: "linear-gradient(135deg, #E9A171 0%, #C67C4E 100%)",
    solid: "#C67C4E",
    text: "#7A4A2A",
  },
  new: {
    gradient: "linear-gradient(135deg, #A8E6CF 0%, #7BC9A6 100%)",
    solid: "#7BC9A6",
    text: "#2D6A4F",
  },
};

const Dashboard = () => {
  console.log("Dashboard: Component mounting...");
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalVisits: 0,
    monthlyVisits: 0,
    newCustomers: 0,
    returningCustomers: 0,
    summary: {},
    monthlyData: [],
    tierDistribution: {},
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState([
    new Date(new Date().setDate(1)), // First day of current month
    new Date(), // Today
  ]);
  const [startDate, endDate] = dateRange;
  const [customerVisits, setCustomerVisits] = useState(new Map());
  const [visitsByTier, setVisitsByTier] = useState({
    premium: 0,
    elite: 0,
    core: 0,
    new: 0,
  });
  const [quickFilter, setQuickFilter] = useState("month");
  const [recentVisits, setRecentVisits] = useState([]);
  const [subscription, setSubscription] = useState(null);

  console.log("Dashboard: Initial state:", { loading, error, stats });

  // Function to process visit data
  const processVisitData = (result, filterDate = null) => {
    let totalVisits = 0;
    const uniqueCustomers = new Set();
    const customerVisitMap = new Map();
    const tierCounts = {
      premium: new Set(),
      elite: new Set(),
      core: new Set(),
      new: new Set(),
    };

    // Initialize data structures
    const monthlyData = {};
    const tierDistribution = {
      premium: 0,
      elite: 0,
      core: 0,
      new: 0,
    };

    const visitsByTier = {
      premium: 0,
      elite: 0,
      core: 0,
      new: 0,
    };

    const allVisits = [];

    // First pass: count total visits per customer from ALL data (unfiltered)
    // so new vs returning is accurate regardless of date range
    const allTimeVisitMap = new Map();
    if (result.days && Array.isArray(result.days)) {
      result.days.forEach((day) => {
        if (day.visits && Array.isArray(day.visits)) {
          day.visits.forEach((visit) => {
            if (visit.card_number) {
              const count = (allTimeVisitMap.get(visit.card_number) || 0) + 1;
              allTimeVisitMap.set(visit.card_number, count);
            }
          });
        }
      });
    }

    // Second pass: process filtered data for display
    if (result.days && Array.isArray(result.days)) {
      result.days.forEach((day) => {
        const visitDate = new Date(day.date);
        // Skip if date is outside the selected range
        if (filterDate && filterDate[0] && filterDate[1]) {
          try {
            // Create date objects and normalize times
            const start = new Date(filterDate[0]);
            const end = new Date(filterDate[1]);

            // Set start to beginning of day and end to end of day
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);

            if (visitDate < start || visitDate > end) {
              return; // Skip this day if outside the selected range
            }
          } catch (error) {
            console.error("Error filtering dates:", error);
          }
        }

        if (day.visits && Array.isArray(day.visits)) {
          day.visits.forEach((visit) => {
            totalVisits++;
            allVisits.push({
              ...visit,
              date: day.date,
            });

            if (visit.card_number) {
              uniqueCustomers.add(visit.card_number);

              const tier = (visit.tier || "new").toLowerCase();
              if (tierCounts[tier]) {
                tierCounts[tier].add(visit.card_number);
                visitsByTier[tier] = (visitsByTier[tier] || 0) + 1;
              } else {
                tierCounts.new.add(visit.card_number);
                visitsByTier.new = (visitsByTier.new || 0) + 1;
              }

              // Process monthly data
              const visitDate = new Date(visit.time || day.date);
              const monthYear = `${visitDate.getFullYear()}-${String(visitDate.getMonth() + 1).padStart(2, "0")}`;

              if (!monthlyData[monthYear]) {
                monthlyData[monthYear] = {
                  month: visitDate.toLocaleString("default", {
                    month: "short",
                  }),
                  visits: 0,
                  premium: 0,
                  elite: 0,
                  core: 0,
                  new: 0,
                };
              }

              monthlyData[monthYear].visits++;
              monthlyData[monthYear][tier] =
                (monthlyData[monthYear][tier] || 0) + 1;
            }
          });
        }
      });
    }

    // Convert monthly data to array and sort by date
    const sortedMonthlyData = Object.values(monthlyData).sort((a, b) => {
      return new Date(a.month + " 1, 2023") - new Date(b.month + " 1, 2023");
    });

    // Calculate new vs returning customers using ALL-TIME data (not filtered)
    let newCustomers = 0;
    let returningCustomers = 0;

    allTimeVisitMap.forEach((visitCount) => {
      if (visitCount === 1) {
        newCustomers++;
      } else {
        returningCustomers++;
      }
    });

    // Calculate monthly visits (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let monthlyVisits = 0;
    if (result.days && Array.isArray(result.days)) {
      result.days.forEach((day) => {
        const visitDate = new Date(day.date);
        if (visitDate >= thirtyDaysAgo) {
          monthlyVisits += day.visits?.length || 0;
        }
      });
    }

    const sortedVisits = allVisits
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 5);

    return {
      totalCustomers: uniqueCustomers.size,
      totalVisits,
      monthlyVisits,
      newCustomers,
      returningCustomers,
      summary: {
        premium: tierCounts.premium.size,
        elite: tierCounts.elite.size,
        core: tierCounts.core.size,
        new: newCustomers,
        returning: returningCustomers,
      },
      monthlyData: sortedMonthlyData,
      tierDistribution: {
        premium: tierCounts.premium.size,
        elite: tierCounts.elite.size,
        core: tierCounts.core.size,
        new: newCustomers,
      },
      visitsByTier,
      customerVisits: customerVisitMap,
      recentVisits: sortedVisits,
    };
  };

  // Function to fetch data from API
  const fetchDashboardData = useCallback(async (dateFilter = null) => {
    console.log("Dashboard: fetchDashboardData called");
    setLoading(true);

    // Get token from localStorage
    const token = localStorage.getItem("token");

    // Check if token exists
    if (!token) {
      console.log("Dashboard: No token found in localStorage");
      navigate("/login");
      return;
    }

    console.log("Dashboard: Using token:", token); // For debugging

    try {
      console.log("Dashboard: Fetching data from API...");
      const response = await fetch(`${API_BASE_URL}/api/visit/history`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Dashboard: API response status:", response.status);

      if (response.status === 401) {
        // Token is invalid or expired
        localStorage.removeItem("token"); // Clear invalid token
        // Redirect to login
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Dashboard: API response data:", result);

      // Process the data with the current filter
      const processedData = processVisitData(result, dateFilter);

      console.log("Dashboard: Setting stats:", processedData);
      setStats({
        totalCustomers: processedData.totalCustomers,
        totalVisits: processedData.totalVisits,
        monthlyVisits: processedData.monthlyVisits,
        newCustomers: processedData.newCustomers,
        returningCustomers: processedData.returningCustomers,
        summary: processedData.summary,
        monthlyData: processedData.monthlyData,
        tierDistribution: processedData.tierDistribution,
      });

      // Store customer visits and visits by tier for detailed analysis
      setCustomerVisits(processedData.customerVisits);
      setVisitsByTier(processedData.visitsByTier);
      setRecentVisits(processedData.recentVisits);
    } catch (err) {
      console.error("Dashboard: Fetch error:", err);
      setError(err.message || "Failed to fetch dashboard data");
      if (err.message === "Unauthorized") {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      console.log("Dashboard: Setting loading to false");
      setLoading(false);
    }
  }, []);

  const fetchSubscription = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/subscription/business/current`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        const result = await response.json();
        setSubscription(result.subscription);
      }
    } catch (err) {
      console.error("Subscription fetch error:", err);
    }
  }, []);

  const handleQuickFilter = (filter) => {
    setQuickFilter(filter);
    const today = new Date();
    let start, end;

    switch (filter) {
      case "today":
        start = new Date(today);
        end = new Date(today);
        break;
      case "week":
        start = new Date(today);
        start.setDate(today.getDate() - 7);
        end = new Date(today);
        break;
      case "month":
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today);
        break;
      case "year":
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today);
        break;
      default:
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today);
    }

    setDateRange([start, end]);
    fetchDashboardData([start, end]);
  };

  // Handle date range change
  const handleDateRangeChange = (update) => {
    // Update the date range state
    setDateRange(update);
    setQuickFilter("custom");

    // If we have both start and end dates, fetch data
    if (update[0] && update[1]) {
      // Make sure the dates are in the right order (start date <= end date)
      const [start, end] =
        update[0] <= update[1]
          ? [update[0], update[1]]
          : [update[1], update[0]];

      // Update the date range with ordered dates
      setDateRange([start, end]);

      // Fetch data with the selected date range
      fetchDashboardData([start, end]);
    }
  };

  // Format date range for display
  const formatDateRange = (start, end) => {
    if (!start || !end) return "Select date range";
    try {
      const formatOptions = { year: "numeric", month: "short", day: "numeric" };
      const startDate = new Date(start);
      const endDate = new Date(end);
      return `${startDate.toLocaleDateString("en-US", formatOptions)} - ${endDate.toLocaleDateString("en-US", formatOptions)}`;
    } catch (error) {
      console.error("Error formatting date range:", error);
      return "Select date range";
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    const date = new Date(timeString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getDaysRemaining = () => {
    if (!subscription?.end_date) return 0;
    const end = new Date(subscription.end_date);
    const today = new Date();
    const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  useEffect(() => {
    fetchDashboardData(dateRange);
    fetchSubscription();
  }, []);

  const sidebarItems = [
    {
      title: "Dashboard",
      icon: <Speedometer2 size={24} color="#4e73df" />,
      path: "/dashboard",
      color: "#4e73df",
    },
    // {
    //   title: "Customer Activity",
    //   icon: <Users size={24} color="#1cc88a" />,
    //   path: "/customer-activity",
    //   color: "#1cc88a",
    // },
    {
      title: "Visit & Tier Data",
      icon: <Eye size={24} color="#36b9cc" />,
      path: "/visit-tier",
      color: "#36b9cc",
    },
    {
      title: "Engagement Insights",
      icon: <GraphUp size={24} color="#f6c23e" />,
      path: "/engagement",
      color: "#f6c23e",
    },
    {
      title: "Customer History",
      icon: <Clock size={24} color="#e74a3b" />,
      path: "/customer-history",
      color: "#e74a3b",
    },
    {
      title: "Exclusive Offers",
      icon: <Gift size={24} color="#6f42c1" />,
      path: "/rewards",
      color: "#6f42c1",
    },
    {
      title: "Business Profile",
      icon: <Building size={24} color="#fd7e14" />,
      path: "/profile",
      color: "#fd7e14",
    },
    {
      title: "Subscription",
      icon: <CreditCard size={24} color="#20c9a6" />,
      path: "/subscription-status",
      color: "#20c9a6",
    },
  ];

  console.log("Dashboard: Rendering main dashboard content");
  return (
    <Container fluid className="px-4 pb-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="mb-1 fw-bold">Dashboard Overview</h2>
          <p className="text-muted mb-0 small">
            Welcome back! Here's what's happening with your business.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <ButtonGroup size="sm">
            <Button
              variant={
                quickFilter === "today" ? "primary" : "outline-secondary"
              }
              onClick={() => handleQuickFilter("today")}
              disabled={loading}
            >
              Today
            </Button>
            <Button
              variant={quickFilter === "week" ? "primary" : "outline-secondary"}
              onClick={() => handleQuickFilter("week")}
              disabled={loading}
            >
              Week
            </Button>
            <Button
              variant={
                quickFilter === "month" ? "primary" : "outline-secondary"
              }
              onClick={() => handleQuickFilter("month")}
              disabled={loading}
            >
              Month
            </Button>
            <Button
              variant={quickFilter === "year" ? "primary" : "outline-secondary"}
              onClick={() => handleQuickFilter("year")}
              disabled={loading}
            >
              Year
            </Button>
          </ButtonGroup>

          <DatePicker
            selectsRange={true}
            startDate={dateRange[0]}
            endDate={dateRange[1]}
            onChange={handleDateRangeChange}
            isClearable={false}
            className="form-control form-control-sm"
            disabled={loading}
            dateFormat="MMM d, yyyy"
            placeholderText="Custom range"
            minDate={new Date(2020, 0, 1)}
            maxDate={new Date()}
            customInput={
              <Button
                variant={
                  quickFilter === "custom" ? "primary" : "outline-secondary"
                }
                size="sm"
                className="d-flex align-items-center gap-2"
                disabled={loading}
              >
                <CalendarIcon size={14} />
                <span className="d-none d-lg-inline">
                  {quickFilter === "custom"
                    ? formatDateRange(dateRange[0], dateRange[1])
                    : "Custom"}
                </span>
              </Button>
            }
          />
        </div>
      </div>

      {subscription && (
        <Card
          className="border-0 shadow-sm mb-4"
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        >
          <Card.Body className="py-3">
            <Row className="align-items-center">
              <Col md={8}>
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-white bg-opacity-25 p-2 rounded-circle">
                    <CreditCard className="text-white" size={24} />
                  </div>
                  <div className="text-white">
                    <h6 className="mb-0 fw-semibold">Subscription Active</h6>
                    <small className="opacity-75">
                      {getDaysRemaining()} days remaining • Expires{" "}
                      {formatDate(subscription.end_date)}
                    </small>
                  </div>
                </div>
              </Col>
              <Col md={4} className="text-md-end mt-2 mt-md-0">
                <Badge
                  bg="light"
                  text="dark"
                  className="px-3 py-2"
                  style={{ fontSize: "0.85rem" }}
                >
                  {subscription.auto_renew ? (
                    <>
                      <CheckCircleFill className="text-success me-1" />{" "}
                      Auto-Renew On
                    </>
                  ) : (
                    <>
                      <XCircleFill className="text-danger me-1" /> Auto-Renew
                      Off
                    </>
                  )}
                </Badge>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      <Row className="mb-4 g-3">
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 hover-lift">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #4e73df 0%, #224abe 100%)",
                  }}
                >
                  <Users className="text-white" size={24} />
                </div>
                <h3 className="fw-bold mb-0">
                  {loading ? "-" : stats.totalCustomers}
                </h3>
              </div>
              <p className="text-muted mb-0 small">Total Customers</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 hover-lift">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #1cc88a 0%, #13855c 100%)",
                  }}
                >
                  <UserPlus className="text-white" size={24} />
                </div>
                <h3 className="fw-bold mb-0">
                  {loading ? "-" : stats.newCustomers}
                </h3>
              </div>
              <p className="text-muted mb-0 small">New Customers</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 hover-lift">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)",
                  }}
                >
                  <ArrowClockwise className="text-white" size={24} />
                </div>
                <h3 className="fw-bold mb-0">
                  {loading ? "-" : stats.returningCustomers}
                </h3>
              </div>
              <p className="text-muted mb-0 small">Returning Customers</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100 hover-lift">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #36b9cc 0%, #258391 100%)",
                  }}
                >
                  <Activity className="text-white" size={24} />
                </div>
                <h3 className="fw-bold mb-0">
                  {loading ? "-" : stats.totalVisits}
                </h3>
              </div>
              <p className="text-muted mb-0 small">Total Visits</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4 g-3">
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{ background: TIER_COLORS.premium.gradient }}
                >
                  <Award
                    style={{ color: TIER_COLORS.premium.text }}
                    size={24}
                  />
                </div>
                <h4
                  className="fw-bold mb-0"
                  style={{ color: TIER_COLORS.premium.text }}
                >
                  {loading ? "-" : visitsByTier.premium}
                </h4>
              </div>
              <p className="text-muted mb-0 small">Premium</p>
              <div className="mt-3">
                <div
                  className="progress"
                  style={{ height: "6px", backgroundColor: "#f0f0f0" }}
                >
                  <div
                    className="progress-bar"
                    style={{
                      width: `${stats.totalVisits ? (visitsByTier.premium / stats.totalVisits) * 100 : 0}%`,
                      background: TIER_COLORS.premium.gradient,
                    }}
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{ background: TIER_COLORS.elite.gradient }}
                >
                  <Shield style={{ color: TIER_COLORS.elite.text }} size={24} />
                </div>
                <h4
                  className="fw-bold mb-0"
                  style={{ color: TIER_COLORS.elite.text }}
                >
                  {loading ? "-" : visitsByTier.elite}
                </h4>
              </div>
              <p className="text-muted mb-0 small">Elite</p>
              <div className="mt-3">
                <div
                  className="progress"
                  style={{ height: "6px", backgroundColor: "#f0f0f0" }}
                >
                  <div
                    className="progress-bar"
                    style={{
                      width: `${stats.totalVisits ? (visitsByTier.elite / stats.totalVisits) * 100 : 0}%`,
                      background: TIER_COLORS.elite.gradient,
                    }}
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{ background: TIER_COLORS.core.gradient }}
                >
                  <Star style={{ color: TIER_COLORS.core.text }} size={24} />
                </div>
                <h4
                  className="fw-bold mb-0"
                  style={{ color: TIER_COLORS.core.text }}
                >
                  {loading ? "-" : visitsByTier.core}
                </h4>
              </div>
              <p className="text-muted mb-0 small">Core</p>
              <div className="mt-3">
                <div
                  className="progress"
                  style={{ height: "6px", backgroundColor: "#f0f0f0" }}
                >
                  <div
                    className="progress-bar"
                    style={{
                      width: `${stats.totalVisits ? (visitsByTier.core / stats.totalVisits) * 100 : 0}%`,
                      background: TIER_COLORS.core.gradient,
                    }}
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div
                  className="p-3 rounded-3"
                  style={{ background: TIER_COLORS.new.gradient }}
                >
                  <UserPlus style={{ color: TIER_COLORS.new.text }} size={24} />
                </div>
                <h4
                  className="fw-bold mb-0"
                  style={{ color: TIER_COLORS.new.text }}
                >
                  {loading ? "-" : visitsByTier.new}
                </h4>
              </div>
              <p className="text-muted mb-0 small">New</p>
              <div className="mt-3">
                <div
                  className="progress"
                  style={{ height: "6px", backgroundColor: "#f0f0f0" }}
                >
                  <div
                    className="progress-bar"
                    style={{
                      width: `${stats.totalVisits ? (visitsByTier.new / stats.totalVisits) * 100 : 0}%`,
                      background: TIER_COLORS.new.gradient,
                    }}
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row className="mb-4 g-3">
        <Col lg={8}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h5 className="mb-1 fw-bold">Monthly Visits Overview</h5>
                  <p className="text-muted small mb-0">
                    Track your customer visits over time
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <Badge bg="primary" className="rounded-pill px-3 py-2">
                    <GraphUp size={12} className="me-1" />
                    {stats.totalVisits} Total
                  </Badge>
                </div>
              </div>
              <div style={{ height: "320px" }}>
                {stats.monthlyData && stats.monthlyData.length > 0 ? (
                  <ChartComponent
                    data={{
                      labels: stats.monthlyData.map((item) => item.month),
                      datasets: [
                        {
                          label: "Total Visits",
                          data: stats.monthlyData.map((item) => item.visits),
                          backgroundColor: "rgba(78, 115, 223, 0.8)",
                          borderColor: "rgba(78, 115, 223, 1)",
                          borderWidth: 2,
                          borderRadius: 6,
                        },
                        {
                          label: "Premium",
                          data: stats.monthlyData.map((item) => item.premium),
                          backgroundColor: TIER_COLORS.premium.solid,
                          borderColor: TIER_COLORS.premium.solid,
                          borderWidth: 2,
                          borderRadius: 6,
                        },
                        {
                          label: "Elite",
                          data: stats.monthlyData.map((item) => item.elite),
                          backgroundColor: TIER_COLORS.elite.solid,
                          borderColor: TIER_COLORS.elite.solid,
                          borderWidth: 2,
                          borderRadius: 6,
                        },
                        {
                          label: "Core",
                          data: stats.monthlyData.map((item) => item.core),
                          backgroundColor: TIER_COLORS.core.solid,
                          borderColor: TIER_COLORS.core.solid,
                          borderWidth: 2,
                          borderRadius: 6,
                        },
                        {
                          label: "New",
                          data: stats.monthlyData.map((item) => item.new),
                          backgroundColor: TIER_COLORS.new.solid,
                          borderColor: TIER_COLORS.new.solid,
                          borderWidth: 2,
                          borderRadius: 6,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: {
                            color: "rgba(0,0,0,0.05)",
                          },
                        },
                        x: {
                          grid: {
                            display: false,
                          },
                        },
                      },
                      plugins: {
                        legend: {
                          position: "top",
                          labels: {
                            usePointStyle: true,
                            padding: 20,
                          },
                        },
                      },
                    }}
                  />
                ) : (
                  <div className="d-flex justify-content-center align-items-center h-100">
                    <div className="text-center text-muted">
                      <Activity size={48} className="mb-3 opacity-50" />
                      <p>No visit data available</p>
                    </div>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="h-100 border-0 shadow-sm">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="mb-1 fw-bold">Customer Overview</h5>
                  <p className="text-muted small mb-0">
                    Customer & visit statistics
                  </p>
                </div>
              </div>

              {stats.totalCustomers > 0 || stats.totalVisits > 0 ? (
                <>
                  <div style={{ height: "220px" }}>
                    <ChartComponent
                      type="donut"
                      data={{
                        labels: [
                          "Total Customers",
                          "New Customers",
                          "Returning",
                          "Total Visits",
                        ],
                        datasets: [
                          {
                            data: [
                              stats.totalCustomers || 0,
                              stats.newCustomers || 0,
                              stats.returningCustomers || 0,
                              stats.totalVisits || 0,
                            ],
                          },
                        ],
                      }}
                    />
                  </div>
                  <div className="mt-3">
                    <div className="d-flex flex-wrap gap-2 justify-content-center">
                      <div
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                        style={{ background: "rgba(78, 115, 223, 0.1)" }}
                      >
                        <div
                          className="rounded-circle"
                          style={{
                            width: "10px",
                            height: "10px",
                            background: "#4e73df",
                          }}
                        ></div>
                        <small
                          className="fw-medium"
                          style={{ color: "#4e73df" }}
                        >
                          Total: {stats.totalCustomers || 0}
                        </small>
                      </div>
                      <div
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                        style={{ background: "rgba(28, 200, 138, 0.1)" }}
                      >
                        <div
                          className="rounded-circle"
                          style={{
                            width: "10px",
                            height: "10px",
                            background: "#1cc88a",
                          }}
                        ></div>
                        <small
                          className="fw-medium"
                          style={{ color: "#13855c" }}
                        >
                          New: {stats.newCustomers || 0}
                        </small>
                      </div>
                      <div
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                        style={{ background: "rgba(246, 194, 62, 0.1)" }}
                      >
                        <div
                          className="rounded-circle"
                          style={{
                            width: "10px",
                            height: "10px",
                            background: "#f6c23e",
                          }}
                        ></div>
                        <small
                          className="fw-medium"
                          style={{ color: "#dda20a" }}
                        >
                          Returning: {stats.returningCustomers || 0}
                        </small>
                      </div>
                      <div
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                        style={{ background: "rgba(54, 185, 204, 0.1)" }}
                      >
                        <div
                          className="rounded-circle"
                          style={{
                            width: "10px",
                            height: "10px",
                            background: "#36b9cc",
                          }}
                        ></div>
                        <small
                          className="fw-medium"
                          style={{ color: "#258391" }}
                        >
                          Visits: {stats.totalVisits || 0}
                        </small>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="d-flex justify-content-center align-items-center h-100">
                  <div className="text-center text-muted">
                    <Activity size={48} className="mb-3 opacity-50" />
                    <p>No data available</p>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Activity Row */}
      <Row className="mb-4 g-3">
        <Col xs={12}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h5 className="mb-1 fw-bold">Recent Activity</h5>
                  <p className="text-muted small mb-0">
                    Latest customer visits
                  </p>
                </div>
                <Badge bg="primary" className="rounded-pill px-3 py-2">
                  <Clock size={12} className="me-1" />
                  Last 5
                </Badge>
              </div>

              {recentVisits.length > 0 ? (
                <div className="d-flex flex-wrap gap-3">
                  {recentVisits.map((visit, index) => (
                    <div
                      key={index}
                      className="d-flex align-items-center gap-3 p-3 rounded-3 flex-grow-1"
                      style={{
                        backgroundColor: "#f8f9fa",
                        minWidth: "320px",
                        maxWidth: "calc(25% - 12px)",
                      }}
                    >
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                          width: "48px",
                          height: "48px",
                          background:
                            TIER_COLORS[visit.tier]?.gradient ||
                            TIER_COLORS.new.gradient,
                          flexShrink: 0,
                        }}
                      >
                        <span
                          className="fw-bold"
                          style={{
                            color: TIER_COLORS[visit.tier]?.text || "#333",
                          }}
                        >
                          {visit.name?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                      </div>
                      <div className="flex-grow-1 overflow-hidden">
                        <p className="mb-0 fw-medium text-truncate">
                          {visit.name || "Unknown"}
                        </p>
                        <small className="text-muted">
                          #{visit.card_number} • {formatTime(visit.time)}
                        </small>
                      </div>
                      <Badge
                        className="text-capitalize"
                        style={{
                          background:
                            TIER_COLORS[visit.tier]?.gradient ||
                            TIER_COLORS.new.gradient,
                          color: TIER_COLORS[visit.tier]?.text || "#333",
                          border: "none",
                        }}
                      >
                        {visit.tier}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="d-flex justify-content-center align-items-center py-5">
                  <div className="text-center text-muted">
                    <Clock size={48} className="mb-3 opacity-50" />
                    <p className="mb-0">No recent activity</p>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="g-3">
        <Col xs={12}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="py-3">
              <h6 className="fw-semibold mb-3">Quick Actions</h6>
              <div className="d-flex flex-wrap gap-2">
                {sidebarItems.slice(1, 6).map((item, index) => (
                  <Button
                    key={index}
                    variant="light"
                    className="d-flex align-items-center gap-2 border"
                    onClick={() => navigate(item.path)}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </Button>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <style>{`
        .hover-lift {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .hover-lift:hover {
          transform: translateY(-4px);
          box-shadow: 0 0.5rem 1rem rgba(0,0,0,0.1) !important;
        }
        .react-datepicker-wrapper {
          width: auto;
        }
        .react-datepicker__input-container {
          width: auto;
        }
      `}</style>
    </Container>
  );
};

export default Dashboard;
