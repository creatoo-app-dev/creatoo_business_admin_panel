"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Form,
  Button,
  Badge,
  InputGroup,
  Spinner,
} from "react-bootstrap";
import {
  People,
  Clock,
  Download,
  Search,
  CurrencyDollar,
  Calendar,
  Star,
} from "react-bootstrap-icons";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { API_BASE_URL } from "../config/appConfig";

const CustomerHistory = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          console.log("No token found");
          setLoading(false);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/business/customerSummary`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (response.status === 401) {
          localStorage.removeItem("token");
          setCustomers([]);
          return;
        }

        const result = await response.json();
        if (result.status && result.data) {
          setCustomers(result.data);
        }
      } catch (error) {
        console.error("Error fetching customers:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("Customer Summary Report", 14, 20);
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

    const tableData = customers.map((customer) => [
      customer.name || "N/A",
      customer.email || "N/A",
      customer.mobile || "N/A",
      customer.total_visits || 0,
      `₹${(customer.total_spent || 0).toFixed(2)}`,
      customer.points || 0,
      customer.member_since || "N/A",
    ]);

    autoTable(doc, {
      head: [
        [
          "Name",
          "Email",
          "Mobile",
          "Total Visits",
          "Total Spent",
          "Points",
          "Member Since",
        ],
      ],
      body: tableData,
      startY: 40,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 5 },
      headStyles: { fillColor: [102, 126, 234], textColor: 255 },
    });

    doc.save(`customer-summary-${new Date().toISOString().split("T")[0]}.pdf`);
  };

  const filteredCustomers = customers.filter((customer) => {
    const name = customer.name?.toLowerCase() || "";
    const email = customer.email?.toLowerCase() || "";
    const mobile = customer.mobile?.toLowerCase() || "";
    return (
      name.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase()) ||
      mobile.includes(search.toLowerCase())
    );
  });

  const totalCustomers = customers.length;
  const totalVisits = customers.reduce(
    (sum, c) => sum + (c.total_visits || 0),
    0,
  );
  const totalSpent = customers.reduce(
    (sum, c) => sum + (c.total_spent || 0),
    0,
  );
  const totalPoints = customers.reduce((sum, c) => sum + (c.points || 0), 0);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Container fluid className="px-4 pb-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#1a1a2e" }}>
            Customer History
          </h2>
          <p className="text-muted mb-0 small">
            Complete, individual customer-level insights
          </p>
        </div>
        <Button
          className="d-flex align-items-center gap-2 border-0"
          onClick={handleExportPDF}
          disabled={customers.length === 0}
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            padding: "8px 16px",
          }}
        >
          <Download size={16} />
          Export PDF
        </Button>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4 g-3">
        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #4e73df 0%, #224abe 100%)",
                  }}
                >
                  <People className="text-white" size={24} />
                </div>
                <div className="text-end">
                  <p className="text-muted mb-1 small">Total Customers</p>
                  <h3 className="mb-0 fw-bold">{totalCustomers}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #1cc88a 0%, #13855c 100%)",
                  }}
                >
                  <Clock className="text-white" size={24} />
                </div>
                <div className="text-end">
                  <p className="text-muted mb-1 small">Total Visits</p>
                  <h3 className="mb-0 fw-bold">{totalVisits}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)",
                  }}
                >
                  <CurrencyDollar className="text-white" size={24} />
                </div>
                <div className="text-end">
                  <p className="text-muted mb-1 small">Total Spent</p>
                  <h3 className="mb-0 fw-bold">₹{totalSpent.toFixed(0)}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div
                  className="p-3 rounded-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #36b9cc 0%, #258391 100%)",
                  }}
                >
                  <Star className="text-white" size={24} />
                </div>
                <div className="text-end">
                  <p className="text-muted mb-1 small">Total Points</p>
                  <h3 className="mb-0 fw-bold">{totalPoints}</h3>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Customer Table */}
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          {/* Table Header */}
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
                <h5 className="mb-0 fw-bold">Customer List</h5>
                <small className="text-muted">All registered customers</small>
              </div>
            </div>
            <Badge bg="light" text="dark" className="px-3 py-2">
              {filteredCustomers.length} customers
            </Badge>
          </div>

          {/* Search */}
          <div
            className="d-flex align-items-center gap-3 mb-4 p-3 rounded-3"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <div className="d-flex align-items-center gap-2">
              <Search size={16} className="text-muted" />
              <input
                type="text"
                className="form-control form-control-sm border-0 bg-white shadow-sm"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: "300px", borderRadius: "8px" }}
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="text-muted mt-3">Loading customers...</p>
            </div>
          ) : filteredCustomers.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead style={{ backgroundColor: "#f8f9fa" }}>
                  <tr>
                    <th className="border-0 py-3">Customer</th>
                    <th className="border-0 py-3">Email</th>
                    <th className="border-0 py-3">Mobile</th>
                    <th className="border-0 py-3 text-center">Visits</th>
                    <th className="border-0 py-3 text-center">Spent</th>
                    <th className="border-0 py-3 text-center">Points</th>
                    <th className="border-0 py-3">Member Since</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.user_id}>
                      <td className="py-3">
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                            style={{
                              width: "40px",
                              height: "40px",
                              background:
                                "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                              color: "#fff",
                              fontSize: "14px",
                            }}
                          >
                            {(customer.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <span className="fw-medium">
                            {customer.name || "Unknown"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 text-muted">
                        {customer.email || "N/A"}
                      </td>
                      <td className="py-3 text-muted">
                        {customer.mobile || "N/A"}
                      </td>
                      <td className="py-3 text-center">
                        <Badge
                          className="px-3 py-2"
                          style={{
                            background:
                              "linear-gradient(135deg, #4e73df 0%, #224abe 100%)",
                            fontSize: "12px",
                          }}
                        >
                          {customer.total_visits || 0}
                        </Badge>
                      </td>
                      <td
                        className="py-3 text-center fw-bold"
                        style={{ color: "#1cc88a" }}
                      >
                        ₹{(customer.total_spent || 0).toFixed(0)}
                      </td>
                      <td className="py-3 text-center">
                        <Badge
                          className="px-3 py-2"
                          style={{
                            background:
                              "linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)",
                            fontSize: "12px",
                          }}
                        >
                          {customer.points || 0}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="d-flex align-items-center gap-2 text-muted">
                          <Calendar size={14} />
                          <span>{formatDate(customer.member_since)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <People size={48} className="text-muted mb-3" />
              <p className="text-muted mb-0">
                {search
                  ? "No customers found matching your search"
                  : "No customers available"}
              </p>
            </div>
          )}
        </Card.Body>
      </Card>

      <style>{`
        tbody tr:hover {
          background-color: #f8f9fa !important;
        }
      `}</style>
    </Container>
  );
};

export default CustomerHistory;
