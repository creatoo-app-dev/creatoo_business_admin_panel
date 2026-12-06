import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Form,
  Button,
  Badge,
  ProgressBar,
  Alert,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import {
  People,
  PersonAdd,
  ArrowRepeat,
  Clock,
  Calendar,
  ArrowUp,
  Download,
  ArrowClockwise,
  Eye,
  Filter,
  Activity,
  PersonCheck,
  GraphUp,
} from "react-bootstrap-icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import axios from "axios";

const CustomerActivity = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [stats, setStats] = useState({
    totalUnique: 0,
    newCustomers: 0,
    returningCustomers: 0,
    activationRate: 0,
    avgActivationTime: 0,
  });
  const [activationData, setActivationData] = useState([]);
  const [customerTrends, setCustomerTrends] = useState([]);
  const [monthlyCustomerData, setMonthlyCustomerData] = useState([]);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await axios.get("/api/customers");
        setCustomers(response.data);
      } catch (error) {
        console.error("Error fetching customers:", error);
        // Mock data for demo with enhanced features
        const mockCustomers = [
          {
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            phone: "+1234567890",
            activationDate: "2024-01-15T10:30:00",
            activationTimestamp: "10:30 AM",
            totalVisits: 12,
            tier: "Premium",
            isNewCustomer: false,
            lastVisit: "2024-01-20T14:45:00",
            lastVisitDuration: "45 min",
            points: 450,
            firstVisitDate: "2024-01-15",
            daysSinceActivation: 5,
            activationStatus: "Active",
            visitFrequency: "Weekly",
            avgVisitDuration: "38 min",
          },
          {
            id: 2,
            name: "Jane Smith",
            email: "jane@example.com",
            phone: "+1234567891",
            activationDate: "2024-01-18T09:15:00",
            activationTimestamp: "9:15 AM",
            totalVisits: 8,
            tier: "Elite",
            isNewCustomer: true,
            lastVisit: "2024-01-22T11:20:00",
            lastVisitDuration: "25 min",
            points: 280,
            firstVisitDate: "2024-01-18",
            daysSinceActivation: 2,
            activationStatus: "Active",
            visitFrequency: "Bi-weekly",
            avgVisitDuration: "32 min",
          },
          {
            id: 3,
            name: "Mike Johnson",
            email: "mike@example.com",
            phone: "+1234567892",
            activationDate: "2024-01-10T16:45:00",
            activationTimestamp: "4:45 PM",
            totalVisits: 25,
            tier: "Premium",
            isNewCustomer: false,
            lastVisit: "2024-01-23T18:30:00",
            lastVisitDuration: "55 min",
            points: 850,
            firstVisitDate: "2024-01-10",
            daysSinceActivation: 10,
            activationStatus: "Active",
            visitFrequency: "Daily",
            avgVisitDuration: "42 min",
          },
          {
            id: 4,
            name: "Sarah Williams",
            email: "sarah@example.com",
            phone: "+1234567893",
            activationDate: "2024-01-20T13:00:00",
            activationTimestamp: "1:00 PM",
            totalVisits: 3,
            tier: "Core",
            isNewCustomer: true,
            lastVisit: "2024-01-23T12:30:00",
            lastVisitDuration: "20 min",
            points: 75,
            firstVisitDate: "2024-01-20",
            daysSinceActivation: 0,
            activationStatus: "New",
            visitFrequency: "Irregular",
            avgVisitDuration: "22 min",
          },
        ];
        setCustomers(mockCustomers);

        // Calculate stats
        const totalUnique = mockCustomers.length;
        const newCustomers = mockCustomers.filter(
          (c) => c.isNewCustomer,
        ).length;
        const returningCustomers = totalUnique - newCustomers;
        const activationRate = (totalUnique / (totalUnique + 10)) * 100; // Assuming 10 pending
        const avgActivationTime = 2.5; // Hours

        setStats({
          totalUnique,
          newCustomers,
          returningCustomers,
          activationRate,
          avgActivationTime,
        });

        // Activation data for chart
        setActivationData([
          { date: "Jan 15", activations: 3 },
          { date: "Jan 16", activations: 5 },
          { date: "Jan 17", activations: 2 },
          { date: "Jan 18", activations: 8 },
          { date: "Jan 19", activations: 4 },
          { date: "Jan 20", activations: 6 },
          { date: "Jan 21", activations: 7 },
          { date: "Jan 22", activations: 3 },
        ]);

        // Customer trends
        setCustomerTrends([
          { date: "Jan 15", new: 2, returning: 8 },
          { date: "Jan 16", new: 3, returning: 12 },
          { date: "Jan 17", new: 1, returning: 10 },
          { date: "Jan 18", new: 4, returning: 15 },
          { date: "Jan 19", new: 2, returning: 11 },
          { date: "Jan 20", new: 3, returning: 13 },
          { date: "Jan 21", new: 2, returning: 14 },
          { date: "Jan 22", new: 1, returning: 9 },
        ]);

        // Monthly customer data
        setMonthlyCustomerData([
          { month: "Jan", customers: 120 },
          { month: "Feb", customers: 150 },
          { month: "Mar", customers: 180 },
          { month: "Apr", customers: 210 },
          { month: "May", customers: 190 },
          { month: "Jun", customers: 230 },
          { month: "Jul", customers: 250 },
          { month: "Aug", customers: 270 },
          { month: "Sep", customers: 240 },
          { month: "Oct", customers: 260 },
          { month: "Nov", customers: 290 },
          { month: "Dec", customers: 320 },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    // Simulate data refresh
    setCustomers((prev) =>
      prev.map((customer) => ({
        ...customer,
        totalVisits: customer.totalVisits + Math.floor(Math.random() * 2),
      })),
    );
    setRefreshing(false);
  };

  const exportToCSV = () => {
    // Prepare CSV header
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Activation Date",
      "Total Visits",
      "Tier",
      "Status",
      "Points",
      "Visit Frequency",
      "Average Visit Duration",
      "Last Visit",
      "Last Visit Duration",
    ];

    // Prepare CSV rows
    const csvRows = [];
    csvRows.push(headers.join(","));

    // Add data rows
    filteredCustomers.forEach((customer) => {
      const row = [
        `"${customer.name}"`,
        `"${customer.email}"`,
        `"${customer.phone}"`,
        `"${customer.activationDate}"`,
        customer.totalVisits,
        `"${customer.tier}"`,
        `"${customer.activationStatus}"`,
        customer.points,
        `"${customer.visitFrequency}"`,
        `"${customer.avgVisitDuration}"`,
        `"${customer.lastVisit}"`,
        `"${customer.lastVisitDuration}"`,
      ];
      csvRows.push(row.join(","));
    });

    // Create CSV content
    const csvContent = csvRows.join("\n");

    // Create download link
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `customer_activity_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(search.toLowerCase()) ||
      customer.email.toLowerCase().includes(search.toLowerCase());

    if (filter === "new") return matchesSearch && customer.isNewCustomer;
    if (filter === "returning") return matchesSearch && !customer.isNewCustomer;
    return matchesSearch;
  });

  const totalCustomers = customers.length;
  const newCustomersCount = customers.filter((c) => c.isNewCustomer).length;
  const returningCustomersCount = totalCustomers - newCustomersCount;

  const pieData = [
    { name: "New Customers", value: newCustomersCount, color: "#8884d8" },
    {
      name: "Returning Customers",
      value: returningCustomersCount,
      color: "#82ca9d",
    },
  ];

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">Customer & Card Activity</h2>
          {/* <p className="text-muted mb-0">Track activation timestamps, unique customers, and visit patterns</p> */}
        </div>
        <div className="d-flex gap-2">
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Export data</Tooltip>}
          >
            <Button variant="outline-primary" size="sm">
              <Download className="me-2" size={16} />
              Export
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Refresh data</Tooltip>}
          >
            <Button
              variant="primary"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <ArrowClockwise
                className={`me-2 ${refreshing ? "spin" : ""}`}
                size={16}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </Button>
          </OverlayTrigger>
        </div>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col xl={4} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-primary bg-opacity-10 rounded-circle p-3">
                    <People className="text-primary" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Month-Wise Data.</h6>
                  <h3 className="mb-0 fw-bold">{stats.totalUnique}</h3>
                  <small className="text-muted">All time</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-success bg-opacity-10 rounded-circle p-3">
                    <PersonAdd className="text-success" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">New Customers</h6>
                  <h3 className="mb-0 fw-bold">{stats.newCustomers}</h3>
                  <small className="text-muted">Last 30 days</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-info bg-opacity-10 rounded-circle p-3">
                    <ArrowRepeat className="text-info" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Returning Customers</h6>
                  <h3 className="mb-0 fw-bold">{stats.returningCustomers}</h3>
                  <small className="text-muted">Active repeat visitors</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* <Col xl={3} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-warning bg-opacity-10 rounded-circle p-3">
                    <Clock className="text-warning" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Avg Activation Time</h6>
                  <h3 className="mb-0 fw-bold">{stats.avgActivationTime}h</h3>
                  <small className="text-muted">Time to first visit</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col> */}
      </Row>

      {/* Charts Row */}
      {/* <Row className="mb-4">
        <Col xl={8}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">Customer Activation Trends</Card.Title>
              <small className="text-muted">Daily customer activation timestamps</small>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={activationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="activations" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Customer Activations"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">New vs Returning</Card.Title>
              <small className="text-muted">Customer distribution</small>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row> */}

      {/* Customer Trends Chart */}
      {/* <Row className="mb-4">
        <Col xl={12}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">Customer Visit Trends</Card.Title>
              <small className="text-muted">New vs Returning customers over time</small>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={customerTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="new" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="New Customers"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="returning" 
                    stroke="#82ca9d" 
                    strokeWidth={2}
                    name="Returning Customers"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row> */}

      {/* Customer Table */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white border-bottom d-flex justify-content-between align-items-center">
          <div>
            <Card.Title className="mb-0">Customer Details</Card.Title>
            <small className="text-muted">
              Activation timestamps and visit information
            </small>
          </div>
          <div className="d-flex gap-2">
            <Form.Group className="mb-0">
              {/* <Form.Label className="me-2">Filter:</Form.Label> */}
              <Form.Select
                size="sm"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{ width: "auto" }}
              >
                <option value="all">All Customers</option>
                <option value="new">New Customers</option>
                <option value="returning">Returning Customers</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-0">
              <Form.Control
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="sm"
                style={{ width: "200px" }}
              />
            </Form.Group>
          </div>
        </Card.Header>
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Customer</th>
                    {/* <th>Activation Date</th> */}
                    {/* <th>Activation Time</th> */}
                    <th>Total Visits</th>
                    <th>Last Visit</th>
                    <th>Frequency</th>
                    <th>Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-2">
                            <PersonCheck size={16} className="text-primary" />
                          </div>
                          <div>
                            <div className="fw-bold">{customer.name}</div>
                            <small className="text-muted">
                              {customer.email}
                            </small>
                          </div>
                        </div>
                      </td>
                      {/* <td>
                        <div className="d-flex align-items-center">
                          <Calendar size={14} className="me-1 text-muted" />
                          {new Date(customer.activationDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Clock size={14} className="me-1 text-muted" />
                          {customer.activationTimestamp}
                        </div>
                      </td> */}
                      <td>
                        <strong>{customer.totalVisits}</strong>
                      </td>
                      <td>
                        <div>
                          <div>
                            {new Date(customer.lastVisit).toLocaleDateString()}
                          </div>
                          <small className="text-muted">
                            {customer.lastVisitDuration}
                          </small>
                        </div>
                      </td>
                      <td>{customer.visitFrequency}</td>
                      <td>
                        <Badge
                          bg={
                            customer.tier === "Premium"
                              ? "warning"
                              : customer.tier === "Elite"
                                ? "secondary"
                                : "success"
                          }
                        >
                          {customer.tier}
                        </Badge>
                      </td>
                    </tr>
                  ))}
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
      `}</style>
    </Container>
  );
  const newCustomers = customers.filter((c) => c.isNewCustomer).length;
  const returningCustomers = customers.filter((c) => !c.isNewCustomer).length;
  const avgVisitsPerCustomer =
    customers.length > 0
      ? Math.round(
          customers.reduce((sum, c) => sum + c.totalVisits, 0) /
            customers.length,
        )
      : 0;

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card className="border-0 shadow-sm h-100">
      <Card.Body className="p-4">
        <div className="d-flex align-items-center">
          <div className="flex-shrink-0">
            <div className={`${color} bg-opacity-10 rounded-circle p-3`}>
              {icon}
            </div>
          </div>
          <div className="flex-grow-1 ms-3">
            <h6 className="text-muted mb-1">{title}</h6>
            <h3 className="mb-0 fw-bold">{value}</h3>
            <small className="text-muted">{subtitle}</small>
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  const getTierBadge = (tier) => {
    const colors = {
      Premium: "warning",
      Elite: "secondary",
      Core: "success",
    };
    return <Badge bg={colors[tier] || "secondary"}>{tier}</Badge>;
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">Customer & Card Activity</h2>
          <p className="text-muted mb-0">
            Monitor customer lifecycle, growth, and card usage patterns
          </p>
        </div>
        <div className="d-flex gap-2">
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Export data</Tooltip>}
          >
            <Button variant="outline-primary" size="sm">
              <Download className="me-2" size={16} />
              Export
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Refresh data</Tooltip>}
          >
            <Button
              variant="primary"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <ArrowClockwise
                className={`me-2 ${refreshing ? "spin" : ""}`}
                size={16}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </Button>
          </OverlayTrigger>
        </div>
      </div>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col xl={3} md={6} className="mb-4">
          <Card className="h-100">
            <Card.Body className="p-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h6 className="text-muted mb-1">Monthly Customers</h6>
                  <h4 className="mb-0">{totalCustomers}</h4>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <People className="text-primary" size={24} />
                </div>
              </div>
              <div style={{ height: "80px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyCustomerData}
                    margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                  >
                    <Bar
                      dataKey="customers"
                      fill="#4e73df"
                      radius={[4, 4, 0, 0]}
                      barSize={6}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-muted mb-0 small">Monthly customer growth</p>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <StatCard
            title="New Customers"
            value={newCustomers}
            icon={<PersonAdd className="text-success" size={24} />}
            color="bg-success"
            subtitle="First-time visitors"
          />
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <StatCard
            title="Returning Customers"
            value={returningCustomers}
            icon={<ArrowRepeat className="text-info" size={24} />}
            color="bg-info"
            subtitle="Visited before"
          />
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <StatCard
            title="Avg Visits/Customer"
            value={avgVisitsPerCustomer}
            icon={<ArrowUp className="text-warning" size={24} />}
            color="bg-warning"
            subtitle="Average frequency"
          />
        </Col>
      </Row>

      {/* Alert */}
      <Alert variant="info" className="d-flex align-items-center mb-4">
        <Eye className="me-2" size={20} />
        <div className="flex-grow-1">
          <strong>Customer Insights:</strong> {newCustomers} new customers
          acquired this week. Retention rate:{" "}
          {totalCustomers > 0
            ? Math.round((returningCustomers / totalCustomers) * 100)
            : 0}
          %
        </div>
      </Alert>

      {/* Customer Table */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-white border-bottom">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <Card.Title className="mb-0">
                Customer Activity Details
              </Card.Title>
              <small className="text-muted">
                Complete customer lifecycle tracking
              </small>
            </div>
            <div className="d-flex gap-2">
              <Form.Group className="mb-0">
                <Form.Select
                  size="sm"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="d-inline-block w-auto"
                >
                  <option value="all">All Customers</option>
                  <option value="new">New Customers</option>
                  <option value="returning">Returning Customers</option>
                </Form.Select>
              </Form.Group>
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Activation Date</th>
                  <th>Total Visits</th>
                  <th>Tier</th>
                  <th>Last Visit</th>
                  <th>Points</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="bg-light rounded-circle p-2 me-2">
                            <People size={16} className="text-muted" />
                          </div>
                          <div>
                            <div className="fw-medium">{customer.name}</div>
                            <small className="text-muted">
                              {customer.email}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Calendar size={14} className="me-1 text-muted" />
                          {customer.activationDate}
                        </div>
                      </td>
                      <td>
                        <strong>{customer.totalVisits}</strong>
                      </td>
                      <td>{getTierBadge(customer.tier)}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Clock size={14} className="me-1 text-muted" />
                          {customer.lastVisit}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <span className="fw-bold me-2">
                            {customer.points}
                          </span>
                          <ProgressBar
                            now={(customer.points / 500) * 100}
                            style={{ height: "4px", width: "60px" }}
                          />
                        </div>
                      </td>
                      <td>
                        {customer.isNewCustomer ? (
                          <Badge bg="success">New</Badge>
                        ) : (
                          <Badge bg="info">Returning</Badge>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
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
      `}</style>
    </Container>
  );
};

export default CustomerActivity;
