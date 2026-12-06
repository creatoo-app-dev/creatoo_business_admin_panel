import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  ProgressBar,
  Alert,
  OverlayTrigger,
  Tooltip,
  Button,
} from "react-bootstrap";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  People,
  Clock,
  Calendar,
  ArrowUp,
  Download,
  ArrowClockwise,
  Eye,
  Activity,
  GraphUp,
  PersonCheck,
  Shield,
  Award,
  Bullseye,
  ExclamationTriangle,
} from "react-bootstrap-icons";
import axios from "axios";

const StaffOperations = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [staffStats, setStaffStats] = useState({
    totalScans: 0,
    avgScansPerStaff: 0,
    peakScanHour: "",
    peakScanDay: "",
    scanGrowthRate: 0,
    staffPerformance: [],
  });
  const [scanTrends, setScanTrends] = useState([]);
  const [hourlyScanData, setHourlyScanData] = useState([]);
  const [dailyScanData, setDailyScanData] = useState([]);
  const [staffPerformance, setStaffPerformance] = useState([]);

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const response = await axios.get("/api/staff/scans");
        setScans(response.data);
      } catch (error) {
        console.error("Error fetching scans:", error);
        // Enhanced mock data for demo
        const mockScans = [
          { date: "2024-01-01", count: 45, peakHour: "14:00", staff: 3 },
          { date: "2024-01-02", count: 52, peakHour: "15:00", staff: 4 },
          { date: "2024-01-03", count: 38, peakHour: "13:00", staff: 3 },
          { date: "2024-01-04", count: 65, peakHour: "16:00", staff: 4 },
          { date: "2024-01-05", count: 48, peakHour: "14:00", staff: 3 },
          { date: "2024-01-06", count: 72, peakHour: "15:00", staff: 5 },
          { date: "2024-01-07", count: 58, peakHour: "13:00", staff: 4 },
          { date: "2024-01-08", count: 85, peakHour: "16:00", staff: 5 },
        ];
        setScans(mockScans);

        // Calculate comprehensive stats
        const totalScans = mockScans.reduce((sum, scan) => sum + scan.count, 0);
        const totalStaff = 5; // Mock staff count
        const avgScansPerStaff = Math.round(totalScans / totalStaff);
        const peakScanHour = "3:00 PM - 4:00 PM";
        const peakScanDay = "Saturday";
        const scanGrowthRate = 12.5; // Percentage

        setStaffStats({
          totalScans,
          avgScansPerStaff,
          peakScanHour,
          peakScanDay,
          scanGrowthRate,
          staffPerformance: [],
        });

        // Scan trends over time
        setScanTrends([
          { date: "Jan 1", scans: 45, target: 50, staff: 3 },
          { date: "Jan 2", scans: 52, target: 50, staff: 4 },
          { date: "Jan 3", scans: 38, target: 50, staff: 3 },
          { date: "Jan 4", scans: 65, target: 60, staff: 4 },
          { date: "Jan 5", scans: 48, target: 50, staff: 3 },
          { date: "Jan 6", scans: 72, target: 70, staff: 5 },
          { date: "Jan 7", scans: 58, target: 60, staff: 4 },
          { date: "Jan 8", scans: 85, target: 80, staff: 5 },
        ]);

        // Hourly scan patterns
        setHourlyScanData([
          { hour: "8 AM", scans: 15, customers: 12 },
          { hour: "9 AM", scans: 22, customers: 18 },
          { hour: "10 AM", scans: 35, customers: 28 },
          { hour: "11 AM", scans: 28, customers: 22 },
          { hour: "12 PM", scans: 45, customers: 38 },
          { hour: "1 PM", scans: 52, customers: 45 },
          { hour: "2 PM", scans: 68, customers: 58 },
          { hour: "3 PM", scans: 75, customers: 65 },
          { hour: "4 PM", scans: 62, customers: 52 },
          { hour: "5 PM", scans: 48, customers: 40 },
          { hour: "6 PM", scans: 35, customers: 28 },
          { hour: "7 PM", scans: 22, customers: 18 },
        ]);

        // Daily scan patterns
        setDailyScanData([
          { day: "Mon", scans: 145, customers: 125, staff: 4 },
          { day: "Tue", scans: 168, customers: 145, staff: 4 },
          { day: "Wed", scans: 152, customers: 130, staff: 4 },
          { day: "Thu", scans: 185, customers: 160, staff: 5 },
          { day: "Fri", scans: 225, customers: 195, staff: 5 },
          { day: "Sat", scans: 285, customers: 245, staff: 5 },
          { day: "Sun", scans: 195, customers: 165, staff: 4 },
        ]);

        // Staff performance data
        setStaffPerformance([
          {
            name: "John Smith",
            role: "Senior Staff",
            scans: 285,
            avgTime: "2.5 min",
            efficiency: 95,
            accuracy: 98,
            status: "Active",
          },
          {
            name: "Sarah Johnson",
            role: "Staff Member",
            scans: 220,
            avgTime: "3.2 min",
            efficiency: 88,
            accuracy: 95,
            status: "Active",
          },
          {
            name: "Mike Wilson",
            role: "Staff Member",
            scans: 195,
            avgTime: "2.8 min",
            efficiency: 92,
            accuracy: 96,
            status: "Active",
          },
          {
            name: "Emma Davis",
            role: "Junior Staff",
            scans: 165,
            avgTime: "3.5 min",
            efficiency: 85,
            accuracy: 92,
            status: "Active",
          },
          {
            name: "Tom Brown",
            role: "Junior Staff",
            scans: 140,
            avgTime: "4.1 min",
            efficiency: 78,
            accuracy: 88,
            status: "Training",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchScans();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setStaffStats((prev) => ({
      ...prev,
      totalScans: prev.totalScans + Math.floor(Math.random() * 50),
      scanGrowthRate: prev.scanGrowthRate + Math.random() * 2,
    }));
    setRefreshing(false);
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">Staff & Scan Operations</h2>
          <p className="text-muted mb-0">
            Total scans, peak times, and staff performance tracking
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
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-primary bg-opacity-10 rounded-circle p-3">
                    <Bullseye className="text-primary" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Total Scans Done</h6>
                  <h3 className="mb-0 fw-bold">{staffStats.totalScans}</h3>
                  <small className="text-muted">All time scans</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-success bg-opacity-10 rounded-circle p-3">
                    <People className="text-success" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Avg Scans Per Staff</h6>
                  <h3 className="mb-0 fw-bold">
                    {staffStats.avgScansPerStaff}
                  </h3>
                  <small className="text-muted">Per staff member</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-info bg-opacity-10 rounded-circle p-3">
                    <Clock className="text-info" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Peak Scan Time</h6>
                  <h3 className="mb-0 fw-bold">{staffStats.peakScanHour}</h3>
                  <small className="text-muted">
                    Busiest: {staffStats.peakScanDay}
                  </small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={3} md={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center">
                <div className="flex-shrink-0">
                  <div className="bg-warning bg-opacity-10 rounded-circle p-3">
                    <ArrowUp className="text-warning" size={24} />
                  </div>
                </div>
                <div className="flex-grow-1 ms-3">
                  <h6 className="text-muted mb-1">Scan Growth Rate</h6>
                  <h3 className="mb-0 fw-bold">
                    +{staffStats.scanGrowthRate}%
                  </h3>
                  <small className="text-muted">Monthly growth</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Scan Trends and Peak Times */}
      {/* <Row className="mb-4">
        <Col xl={8}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">Scan Trend Over Time</Card.Title>
              <small className="text-muted">Daily scan performance with growth tracking</small>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={scanTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="scans" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Actual Scans"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="target" 
                    stroke="#82ca9d" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Target"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={4}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">Peak Times Analysis</Card.Title>
              <small className="text-muted">Busiest hours and days</small>
            </Card.Header>
            <Card.Body>
              <h6 className="mb-3">Peak Hours</h6>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={hourlyScanData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <ChartTooltip />
                  <Area type="monotone" dataKey="scans" stroke="#8884d8" fill="#8884d8" />
                </AreaChart>
              </ResponsiveContainer>
              
              <h6 className="mb-3 mt-4">Peak Days</h6>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={dailyScanData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip />
                  <Bar dataKey="scans" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row> */}

      {/* Staff Performance Table */}
      <Row className="mb-4">
        <Col xl={12}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">
                Staff Performance Metrics
              </Card.Title>
              <small className="text-muted">
                Individual staff member scan tracking and efficiency
              </small>
            </Card.Header>
            <Card.Body>
              <div className="table-responsive">
                <Table hover>
                  <thead>
                    <tr>
                      <th>Staff Member</th>
                      <th>Role</th>
                      <th>Total Scans</th>
                      <th>Avg Time/Scan</th>
                      <th>Efficiency</th>
                      <th>Accuracy</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffPerformance.map((staff, index) => (
                      <tr key={index}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-2">
                              <PersonCheck size={16} className="text-primary" />
                            </div>
                            <div>
                              <div className="fw-bold">{staff.name}</div>
                              <small className="text-muted">
                                ID: STF{1000 + index}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge
                            bg={
                              staff.role === "Senior Staff"
                                ? "warning"
                                : staff.role === "Staff Member"
                                  ? "info"
                                  : "secondary"
                            }
                          >
                            {staff.role}
                          </Badge>
                        </td>
                        <td>
                          <strong>{staff.scans}</strong>
                          <div
                            className="progress mt-1"
                            style={{ height: "4px" }}
                          >
                            <div
                              className="progress-bar bg-primary"
                              style={{ width: `${(staff.scans / 300) * 100}%` }}
                            />
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <Clock size={14} className="me-1 text-muted" />
                            {staff.avgTime}
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <span className="me-2">{staff.efficiency}%</span>
                            <ProgressBar
                              now={staff.efficiency}
                              variant={
                                staff.efficiency >= 90
                                  ? "success"
                                  : staff.efficiency >= 80
                                    ? "warning"
                                    : "danger"
                              }
                              style={{ width: "60px", height: "8px" }}
                            />
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <span className="me-2">{staff.accuracy}%</span>
                            <ProgressBar
                              now={staff.accuracy}
                              variant={
                                staff.accuracy >= 95
                                  ? "success"
                                  : staff.accuracy >= 90
                                    ? "warning"
                                    : "danger"
                              }
                              style={{ width: "60px", height: "8px" }}
                            />
                          </div>
                        </td>
                        <td>
                          <Badge
                            bg={
                              staff.status === "Active"
                                ? "success"
                                : staff.status === "Training"
                                  ? "info"
                                  : "secondary"
                            }
                          >
                            {staff.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Visits by Day & Hour Analysis */}
      {/* <Row className="mb-4">
        <Col xl={12}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-bottom">
              <Card.Title className="mb-0">Visits by Day & Hour Analysis</Card.Title>
              <small className="text-muted">Detailed breakdown of customer visits and staff availability</small>
            </Card.Header>
            <Card.Body>
              <Alert variant="info" className="d-flex align-items-center mb-4">
                <Eye className="me-2" size={20} />
                <div className="flex-grow-1">
                  <strong>Peak Performance Insights:</strong> Highest scan activity occurs on {staffStats.peakScanDay} between {staffStats.peakScanHour}. Consider scheduling more staff during these peak hours to optimize customer service.
                </div>
              </Alert>
              
              <Row>
                <Col xl={6}>
                  <h6 className="mb-3">Hourly Scan Distribution</h6>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={hourlyScanData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <ChartTooltip />
                      <Legend />
                      <Bar dataKey="scans" fill="#8884d8" name="Scans" />
                      <Bar dataKey="customers" fill="#82ca9d" name="Customers" />
                    </BarChart>
                  </ResponsiveContainer>
                </Col>
                
                <Col xl={6}>
                  <h6 className="mb-3">Daily Performance Overview</h6>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={dailyScanData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <ChartTooltip />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="scans" 
                        stackId="1"
                        stroke="#8884d8" 
                        fill="#8884d8"
                        name="Total Scans"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="customers" 
                        stackId="2"
                        stroke="#ffc107" 
                        fill="#ffc107"
                        name="Unique Customers"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row> */}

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

export default StaffOperations;
