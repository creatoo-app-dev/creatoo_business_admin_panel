"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import {
  People,
  ArrowClockwise,
  Search,
  Envelope,
  Telephone,
  GeoAlt,
  Building,
  CheckCircle,
  Eye,
  CalendarCheck,
} from "react-bootstrap-icons";
import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const Associate = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchBusinessTerm, setSearchBusinessTerm] = useState("");
  const [associateSummary, setAssociateSummary] = useState({
    total_associates: 0,
    total_network_visits: 0,
    total_network_customers: 0,
    avg_visits_per_associate: "0.00",
  });
  const [associateBusinesses, setAssociateBusinesses] = useState([]);
  const [filteredAssociateBusinesses, setFilteredAssociateBusinesses] =
    useState([]);

  const fetchAssociateSummary = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_BASE_URL}/api/business/getAssociateSummary`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.data.status) {
        if (response.data.summary) {
          setAssociateSummary(response.data.summary);
        }
        if (Array.isArray(response.data.associates)) {
          setAssociateBusinesses(response.data.associates);
          setFilteredAssociateBusinesses(response.data.associates);
        }
      } else {
        // Fallback to getAssociates if summary isn't returned
        const fallbackRes = await axios.post(
          `${API_BASE_URL}/api/business/getAssociates`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );
        if (fallbackRes.data.status && Array.isArray(fallbackRes.data.data)) {
          const formatted = fallbackRes.data.data.map((item) => ({
            association_id: item.id,
            parent_business_id: item.parent_business_id,
            associate_business_id: item.associate_business_id,
            business_details: item.associateBusiness || {},
            performance: {
              total_visits: 0,
              unique_customers: 0,
              avg_visits_per_customer: "0.00",
            },
          }));
          setAssociateBusinesses(formatted);
          setFilteredAssociateBusinesses(formatted);
          setAssociateSummary({
            total_associates: formatted.length,
            total_network_visits: 0,
            total_network_customers: 0,
            avg_visits_per_associate: "0.00",
          });
        }
      }
    } catch (err) {
      console.error("Error fetching associate summary:", err);
      setError("Failed to load associate branches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssociateSummary();
  }, [refreshing]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAssociateSummary();
    setRefreshing(false);
  };

  // Filter associate businesses based on search term
  useEffect(() => {
    if (associateBusinesses.length > 0) {
      let filtered = associateBusinesses;

      if (searchBusinessTerm.trim()) {
        const searchLower = searchBusinessTerm.toLowerCase().trim();
        filtered = filtered.filter((item) => {
          const details = item.business_details || {};
          const name = (
            details.business_name ||
            details.business_fullname ||
            ""
          ).toLowerCase();
          const email = (
            details.business_email ||
            details.email ||
            ""
          ).toLowerCase();
          const phone = (
            details.business_mobile ||
            details.mobile ||
            ""
          ).toString();
          const area = (
            details.business_area ||
            details.business_address ||
            ""
          ).toLowerCase();

          return (
            name.includes(searchLower) ||
            email.includes(searchLower) ||
            phone.includes(searchLower) ||
            area.includes(searchLower)
          );
        });
      }

      setFilteredAssociateBusinesses(filtered);
    } else {
      setFilteredAssociateBusinesses([]);
    }
  }, [associateBusinesses, searchBusinessTerm]);

  return (
    <Container fluid className="px-4 pb-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 pt-3">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#2c3e50" }}>
            Associate Branches
          </h2>
          <p className="text-muted mb-0">
            View all linked branches and their performance in your associate
            network
          </p>
        </div>
        <Button
          variant="light"
          className="d-flex align-items-center gap-2 border shadow-sm"
          onClick={handleRefresh}
          disabled={refreshing || loading}
        >
          <ArrowClockwise className={refreshing ? "spin" : ""} size={16} />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError(null)}
          className="mb-4 shadow-sm"
        >
          {error}
        </Alert>
      )}

      {/* Summary KPI Cards */}
      <Row className="g-3 mb-4">
        <Col md={3} sm={6}>
          <Card
            className="border-0 shadow-sm h-100"
            style={{ borderRadius: "14px" }}
          >
            <Card.Body className="d-flex align-items-center p-3">
              <div
                className="p-3 rounded-3 me-3 d-flex align-items-center justify-content-center"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "#fff",
                  width: "52px",
                  height: "52px",
                }}
              >
                <Building size={24} />
              </div>
              <div>
                <small
                  className="text-muted text-uppercase fw-semibold"
                  style={{ fontSize: "11px" }}
                >
                  Associate Branches
                </small>
                <h3 className="mb-0 fw-bold">
                  {associateSummary.total_associates}
                </h3>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6}>
          <Card
            className="border-0 shadow-sm h-100"
            style={{ borderRadius: "14px" }}
          >
            <Card.Body className="d-flex align-items-center p-3">
              <div
                className="p-3 rounded-3 me-3 d-flex align-items-center justify-content-center"
                style={{
                  background:
                    "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
                  color: "#0f5132",
                  width: "52px",
                  height: "52px",
                }}
              >
                <CalendarCheck size={24} />
              </div>
              <div>
                <small
                  className="text-muted text-uppercase fw-semibold"
                  style={{ fontSize: "11px" }}
                >
                  Network Visits
                </small>
                <h3 className="mb-0 fw-bold">
                  {associateSummary.total_network_visits}
                </h3>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6}>
          <Card
            className="border-0 shadow-sm h-100"
            style={{ borderRadius: "14px" }}
          >
            <Card.Body className="d-flex align-items-center p-3">
              <div
                className="p-3 rounded-3 me-3 d-flex align-items-center justify-content-center"
                style={{
                  background:
                    "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
                  color: "#fff",
                  width: "52px",
                  height: "52px",
                }}
              >
                <People size={24} />
              </div>
              <div>
                <small
                  className="text-muted text-uppercase fw-semibold"
                  style={{ fontSize: "11px" }}
                >
                  Network Customers
                </small>
                <h3 className="mb-0 fw-bold">
                  {associateSummary.total_network_customers}
                </h3>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6}>
          <Card
            className="border-0 shadow-sm h-100"
            style={{ borderRadius: "14px" }}
          >
            <Card.Body className="d-flex align-items-center p-3">
              <div
                className="p-3 rounded-3 me-3 d-flex align-items-center justify-content-center"
                style={{
                  background:
                    "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                  color: "#fff",
                  width: "52px",
                  height: "52px",
                }}
              >
                <CheckCircle size={24} />
              </div>
              <div>
                <small
                  className="text-muted text-uppercase fw-semibold"
                  style={{ fontSize: "11px" }}
                >
                  Avg Visits / Branch
                </small>
                <h3 className="mb-0 fw-bold">
                  {associateSummary.avg_visits_per_associate}
                </h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Associate Lists Table */}
      <Card className="border-0 shadow-sm" style={{ borderRadius: "14px" }}>
        <Card.Body className="p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="p-3 rounded-3"
                style={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                }}
              >
                <People className="text-white" size={24} />
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Associate Branches Directory</h5>
                <small className="text-muted">
                  List of all connected associate branches
                </small>
              </div>
            </div>
          </div>

          {/* Search Filter */}
          <div
            className="d-flex align-items-center gap-2 mb-4 p-3 rounded-3"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <Search size={16} className="text-muted" />
            <input
              type="text"
              className="form-control form-control-sm border-0 bg-white shadow-sm"
              placeholder="Search by branch name, location, email, or phone..."
              value={searchBusinessTerm}
              onChange={(e) => setSearchBusinessTerm(e.target.value)}
              style={{ width: "350px", borderRadius: "8px" }}
            />
            {searchBusinessTerm && (
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => setSearchBusinessTerm("")}
                style={{ borderRadius: "8px" }}
              >
                Clear
              </Button>
            )}
            <div className="ms-auto text-muted small">
              {filteredAssociateBusinesses.length} branch(es) found
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Loading associate branches...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0 align-middle">
                <thead style={{ backgroundColor: "#f8f9fa" }}>
                  <tr>
                    <th className="border-0 py-3">Branch Details</th>
                    <th className="border-0 py-3">Location / Area</th>
                    <th className="border-0 py-3">Contact</th>
                    <th className="border-0 py-3 text-center">Total Visits</th>
                    <th className="border-0 py-3 text-center">
                      Unique Customers
                    </th>
                    <th className="border-0 py-3 text-center">
                      Avg Visits / Cust.
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssociateBusinesses.length > 0 ? (
                    filteredAssociateBusinesses.map((item) => {
                      const details = item.business_details || {};
                      const perf = item.performance || {};
                      const branchName =
                        details.business_name ||
                        details.business_fullname ||
                        "Branch #" + item.associate_business_id;
                      const initial = (branchName || "B")
                        .charAt(0)
                        .toUpperCase();
                      const email =
                        details.business_email || details.email || "N/A";
                      const phone =
                        details.business_mobile || details.mobile || "N/A";
                      const area =
                        details.business_area ||
                        details.business_address ||
                        "N/A";

                      return (
                        <tr
                          key={
                            item.association_id || item.associate_business_id
                          }
                        >
                          <td className="py-3">
                            <div className="d-flex align-items-center">
                              <div
                                className="rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm"
                                style={{
                                  width: "42px",
                                  height: "42px",
                                  backgroundColor: "#e3f2fd",
                                  color: "#1976d2",
                                  fontWeight: "bold",
                                  fontSize: "16px",
                                }}
                              >
                                {initial}
                              </div>
                              <div>
                                <span className="fw-bold d-block text-dark">
                                  {branchName}
                                </span>
                                <small className="text-muted">
                                  ID: {item.associate_business_id}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td className="py-3">
                            <div className="d-flex align-items-center text-muted">
                              <GeoAlt size={15} className="me-2 text-danger" />
                              <span
                                style={{ maxWidth: "220px" }}
                                className="text-truncate"
                              >
                                {area}
                              </span>
                            </div>
                          </td>

                          <td className="py-3">
                            <div className="d-flex flex-column gap-1">
                              <div className="d-flex align-items-center text-muted small">
                                <Envelope
                                  size={13}
                                  className="me-2 text-primary"
                                />
                                <span>{email}</span>
                              </div>
                              <div className="d-flex align-items-center text-muted small">
                                <Telephone
                                  size={13}
                                  className="me-2 text-success"
                                />
                                <span>{phone}</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 text-center">
                            <Badge
                              bg="light"
                              text="dark"
                              className="border px-3 py-2 fw-bold"
                              style={{ borderRadius: "8px", fontSize: "13px" }}
                            >
                              {perf.total_visits ?? 0}
                            </Badge>
                          </td>

                          <td className="py-3 text-center">
                            <Badge
                              bg="info"
                              className="px-3 py-2 fw-semibold"
                              style={{ borderRadius: "8px", fontSize: "13px" }}
                            >
                              {perf.unique_customers ?? 0}
                            </Badge>
                          </td>

                          <td className="py-3 text-center">
                            <Badge
                              bg="secondary"
                              className="px-3 py-2 fw-semibold"
                              style={{ borderRadius: "8px", fontSize: "13px" }}
                            >
                              {perf.avg_visits_per_customer ?? "0.00"}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-5">
                        <div className="text-muted">
                          <Building
                            size={48}
                            className="mb-3 opacity-50 text-secondary"
                          />
                          <p className="mb-0 fw-medium">
                            No associate branches found
                          </p>
                          <small className="text-muted">
                            {searchBusinessTerm
                              ? "Try adjusting your search criteria"
                              : "No associate branches have been linked to your business yet"}
                          </small>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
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

export default Associate;
