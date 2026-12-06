"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Card,
  Table,
  Badge,
  Button,
  Form,
  Spinner,
  Alert,
  Dropdown,
} from "react-bootstrap";
import {
  Clock,
  Calendar,
  ArrowClockwise,
  Search,
  X,
  Building,
  Download,
} from "react-bootstrap-icons";
import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const AssociateVisitHistory = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [associateVisits, setAssociateVisits] = useState([]);
  const [filteredAssociateVisits, setFilteredAssociateVisits] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Tier colors - Gold, Silver, Bronze as provided
  const tierColors = {
    premium: {
      gradient: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
      text: "#B8860B",
      bg: "#FFF8DC",
    },
    elite: {
      gradient: "linear-gradient(135deg, #C0C0C0 0%, #808080 100%)",
      text: "#696969",
      bg: "#F5F5F5",
    },
    core: {
      gradient: "linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)",
      text: "#8B4513",
      bg: "#F4E4C1",
    },
    new: {
      gradient: "linear-gradient(135deg, #90EE90 0%, #228B22 100%)",
      text: "#228B22",
      bg: "#F0FFF0",
    },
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

  // Fetch associate visit history
  useEffect(() => {
    const fetchAssociateVisitHistory = async () => {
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
          const { days } = response.data;

          // Process associate visits only
          const associateVisitsData = [];
          days.forEach((day) => {
            day.visits.forEach((visit) => {
              // Only include visits that have business_name or business_id (associate visits)
              if (visit.business_name || visit.business_id) {
                associateVisitsData.push({
                  ...visit,
                  date: day.date,
                  time: visit.time,
                  card_number: visit.card_number || "N/A",
                  name: visit.name || "Unknown Customer",
                  business_name: visit.business_name || "Unknown Business",
                  business_id: visit.business_id || null,
                });
              }
            });
          });

          setAssociateVisits(associateVisitsData);
        }
      } catch (error) {
        console.error("Error fetching associate visit history:", error);
        setError(
          "Failed to load associate visit history. Please try again later.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssociateVisitHistory();
  }, [refreshing]);

  // Filter associate visits based on search term and date range
  useEffect(() => {
    if (associateVisits.length > 0) {
      let filtered = associateVisits;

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

      setFilteredAssociateVisits(filtered);
    }
  }, [associateVisits, searchTerm, startDate, endDate]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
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

  // Export data function
  const exportData = (format) => {
    if (filteredAssociateVisits.length === 0) {
      alert("No data available to export");
      return;
    }

    try {
      const processedVisits = filteredAssociateVisits.map((visit) => ({
        date: visit.time ? new Date(visit.time).toLocaleDateString() : "N/A",
        time: visit.time ? new Date(visit.time).toLocaleTimeString() : "N/A",
        name: visit.name || "N/A",
        tier: visit.tier || "N/A",
        card_number: visit.card_number || "N/A",
        business_name: visit.business_name || "N/A",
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
        `associate_visit_history_${new Date().toISOString().split("T")[0]}.csv`,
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

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAssociateVisits.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredAssociateVisits.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <Container fluid className="px-4 pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#2c3e50" }}>
            Associate Visit History
          </h2>
          <p className="text-muted mb-0">
            Visit history of customers who visited associate businesses
          </p>
        </div>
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

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {/* Associate Visit History Card */}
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
                <Building className="text-white" size={24} />
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Associate Visit History</h5>
                <small className="text-muted">
                  Complete record of customer visits to associate businesses
                </small>
              </div>
            </div>
            <Dropdown>
              <Dropdown.Toggle
                size="sm"
                className="d-flex align-items-center gap-2 border-0"
                disabled={filteredAssociateVisits.length === 0}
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
              <Form.Control
                type="text"
                placeholder="Search customer or business..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "250px" }}
              />
            </div>
            <div className="d-flex align-items-center gap-2">
              <Calendar size={16} className="text-muted" />
              <Form.Control
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{ width: "150px" }}
              />
            </div>
            <div className="d-flex align-items-center gap-2">
              <Calendar size={16} className="text-muted" />
              <Form.Control
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{ width: "150px" }}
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
              >
                <X size={16} />
              </Button>
            )}
          </div>

          {/* Table */}
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead style={{ backgroundColor: "#f8f9fa" }}>
                <tr>
                  <th className="border-0 py-3">Date</th>
                  <th className="border-0 py-3">Time</th>
                  <th className="border-0 py-3">Customer Name</th>
                  <th className="border-0 py-3">Tier</th>
                  <th className="border-0 py-3">Card Number</th>
                  <th className="border-0 py-3">Business Name</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div className="d-flex flex-column align-items-center">
                        <Spinner animation="border" className="mb-3" />
                        <span className="text-muted">
                          Loading associate visit history...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : currentItems.length > 0 ? (
                  currentItems.map((visit, index) => (
                    <tr key={`${visit.card_number}-${visit.time}-${index}`}>
                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          <Calendar size={16} className="me-2 text-muted" />
                          <span>
                            {visit.date ? formatDate(visit.date) : "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          <Clock size={16} className="me-2 text-muted" />
                          <span>
                            {visit.time ? formatTime(visit.time) : "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center me-3"
                            style={{
                              width: "32px",
                              height: "32px",
                              backgroundColor: "#e3f2fd",
                              color: "#1976d2",
                              fontSize: "14px",
                              fontWeight: "bold",
                            }}
                          >
                            {(visit.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <span className="fw-medium">{visit.name}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge style={getTierBadgeStyle(visit.tier)}>
                          {visit.tier || "new"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <span className="font-monospace">
                          {visit.card_number}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          <Building size={16} className="me-2 text-muted" />
                          <span className="fw-medium">
                            {visit.business_name}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div className="text-muted">
                        <Building size={48} className="mb-3 opacity-50" />
                        <p className="mb-0">No associate visit history found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>

          {/* Pagination */}
          {!loading && filteredAssociateVisits.length > itemsPerPage && (
            <div className="d-flex justify-content-between align-items-center mt-4">
              <div className="text-muted">
                Showing {indexOfFirstItem + 1} to{" "}
                {Math.min(indexOfLastItem, filteredAssociateVisits.length)} of{" "}
                {filteredAssociateVisits.length} entries
              </div>
              <div className="d-flex gap-1">
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                {[...Array(totalPages)].map((_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <Button
                      key={pageNumber}
                      variant={
                        currentPage === pageNumber
                          ? "primary"
                          : "outline-secondary"
                      }
                      size="sm"
                      onClick={() => paginate(pageNumber)}
                      style={{
                        background:
                          currentPage === pageNumber
                            ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                            : "",
                        border: "none",
                      }}
                    >
                      {pageNumber}
                    </Button>
                  );
                })}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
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

export default AssociateVisitHistory;
