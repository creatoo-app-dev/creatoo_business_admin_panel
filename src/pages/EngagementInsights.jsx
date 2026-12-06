/*

"use client"

import { useState, useEffect, useCallback } from "react"
import { Container, Row, Col, Card, Badge, Spinner } from "react-bootstrap"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts"
import {
  ClockHistory,
  PersonX,
  CalendarCheck,
  CalendarX,
  People,
  TrophyFill,
  StarFill,
  ShieldFill,
  PersonPlusFill,
} from "react-bootstrap-icons"
import { getVisitHistory } from "../api/visitService"
import moment from "moment"

const TIER_COLORS = {
  premium: { gradient: ["#F4D98A", "#EBCB71"], solid: "#EBCB71", text: "#8B6914" },
  elite: { gradient: ["#E9E9EC", "#C9C9CE"], solid: "#C9C9CE", text: "#5A5A5A" },
  core: { gradient: ["#E9A171", "#C67C4E"], solid: "#C67C4E", text: "#6B3D1F" },
  new: { gradient: ["#A78BFA", "#7C3AED"], solid: "#7C3AED", text: "#ffffff" },
}

const EngagementInsights = () => {
  const [insights, setInsights] = useState({
    firstToNext: 0,
    neverReturned: 0,
    completed30Day: 0,
    inactive: 0,
    avgTimeGap: 0,
    peakEngagementDay: "",
    totalVisits: 0,
    uniqueCustomers: 0,
  })

  const [loading, setLoading] = useState(true)
  const [visitData, setVisitData] = useState({
    days: [],
    summary: { premium: 0, elite: 0, core: 0, new: 0 },
  })

  const analyzeVisitData = useCallback((visits) => {
    const visitsByCustomer = visits.reduce((acc, visit) => {
      if (!acc[visit.card_number]) {
        acc[visit.card_number] = []
      }
      acc[visit.card_number].push(visit)
      return acc
    }, {})

    let totalGap = 0
    let gapCount = 0
    let neverReturned = 0
    let completed30Day = 0
    let inactiveCustomers = 0
    const thirtyDaysAgo = moment().subtract(30, "days")

    Object.values(visitsByCustomer).forEach((customerVisits) => {
      const sortedVisits = [...customerVisits].sort((a, b) => new Date(a.time) - new Date(b.time))

      for (let i = 1; i < sortedVisits.length; i++) {
        const prevTime = moment(sortedVisits[i - 1].time)
        const currentTime = moment(sortedVisits[i].time)
        const gapDays = currentTime.diff(prevTime, "days")
        totalGap += gapDays
        gapCount++
      }

      if (sortedVisits.length === 1) {
        neverReturned++
      }

      if (sortedVisits.length >= 2) {
        const firstVisit = moment(sortedVisits[0].time)
        const lastVisit = moment(sortedVisits[sortedVisits.length - 1].time)
        if (lastVisit.diff(firstVisit, "days") <= 30) {
          completed30Day++
        }
      }

      const lastCustomerVisit = moment(sortedVisits[sortedVisits.length - 1].time)
      if (lastCustomerVisit.isBefore(thirtyDaysAgo)) {
        inactiveCustomers++
      }
    })

    const avgTimeGap = gapCount > 0 ? (totalGap / gapCount).toFixed(1) : 0

    const dayCounts = {}
    visits.forEach((visit) => {
      const day = moment(visit.time).format("dddd")
      dayCounts[day] = (dayCounts[day] || 0) + 1
    })
    const peakDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"

    return {
      avgTimeGap: Number.parseFloat(avgTimeGap),
      neverReturned,
      completed30Day,
      inactive: inactiveCustomers,
      peakEngagementDay: peakDay,
      totalVisits: visits.length,
      uniqueCustomers: Object.keys(visitsByCustomer).length,
    }
  }, [])

  const fetchVisitData = useCallback(async () => {
    try {
      setLoading(true)
      const response = await getVisitHistory()

      if (response.status && response.days) {
        const allVisits = response.days.flatMap((day) =>
          day.visits.map((visit) => ({
            ...visit,
            date: day.date,
          })),
        )

        const analytics = analyzeVisitData(allVisits)

        setInsights((prev) => ({
          ...prev,
          ...analytics,
          firstToNext: analytics.avgTimeGap,
        }))

        setVisitData({
          days: response.days,
          summary: response.summary || { premium: 0, elite: 0, core: 0, new: 0 },
        })
      }
    } catch (error) {
      console.error("Error fetching visit data:", error)
    } finally {
      setLoading(false)
    }
  }, [analyzeVisitData])

  useEffect(() => {
    fetchVisitData()
  }, [fetchVisitData])

  const pieChartData = [
    { name: "Premium", value: visitData.summary.premium || 0, color: TIER_COLORS.premium.solid },
    { name: "Elite", value: visitData.summary.elite || 0, color: TIER_COLORS.elite.solid },
    { name: "Core", value: visitData.summary.core || 0, color: TIER_COLORS.core.solid },
    { name: "New", value: visitData.summary.new || 0, color: TIER_COLORS.new.solid },
  ].filter((item) => item.value > 0)

  const totalVisits = pieChartData.reduce((sum, item) => sum + item.value, 0)

  const visitsChartData = visitData.days
    .slice(0, 7)
    .reverse()
    .map((day) => ({
      date: moment(day.date).format("DD MMM"),
      visits: day.visits.length,
    }))

  const allRecentVisits = visitData.days
    .flatMap((day) => day.visits.map((visit) => ({ ...visit, date: day.date })))
    .slice(0, 6)

  const getTierIcon = (tier) => {
    switch (tier) {
      case "premium":
        return <TrophyFill size={14} />
      case "elite":
        return <StarFill size={14} />
      case "core":
        return <ShieldFill size={14} />
      default:
        return <PersonPlusFill size={14} />
    }
  }

  return (
    <Container fluid className="pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#1a1a2e" }}>
            Engagement Insights
          </h2>
          <p className="text-muted mb-0 small">Customer visit patterns & engagement analytics</p>
        </div>
        <Badge
          bg="light"
          className="px-3 py-2 d-flex align-items-center gap-2"
          style={{ color: "#6c757d", border: "1px solid #e9ecef" }}
        >
          <People size={16} />
          <span>{insights.uniqueCustomers} Customers</span>
        </Badge>
      </div>

      <Row className="mb-4 g-3">
        <Col md={6} lg={3}>
          <Card className="border-0 h-100" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 p-2 d-flex align-items-center justify-content-center"
                  style={{ backgroundColor: "#EEF2FF", width: "48px", height: "48px" }}
                >
                  <ClockHistory className="text-primary" size={22} />
                </div>
                <div className="flex-grow-1">
                  <p className="text-muted mb-0 small">Avg Visit Gap</p>
                  {loading ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <h4 className="mb-0 fw-bold">{insights.avgTimeGap} days</h4>
                  )}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="border-0 h-100" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 p-2 d-flex align-items-center justify-content-center"
                  style={{ backgroundColor: "#FEF2F2", width: "48px", height: "48px" }}
                >
                  <PersonX className="text-danger" size={22} />
                </div>
                <div className="flex-grow-1">
                  <p className="text-muted mb-0 small">Never Returned</p>
                  {loading ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <h4 className="mb-0 fw-bold">{insights.neverReturned}</h4>
                  )}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="border-0 h-100" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 p-2 d-flex align-items-center justify-content-center"
                  style={{ backgroundColor: "#ECFDF5", width: "48px", height: "48px" }}
                >
                  <CalendarCheck className="text-success" size={22} />
                </div>
                <div className="flex-grow-1">
                  <p className="text-muted mb-0 small">30-Day Cycle</p>
                  {loading ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <h4 className="mb-0 fw-bold">{insights.completed30Day}</h4>
                  )}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3}>
          <Card className="border-0 h-100" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-3">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-3 p-2 d-flex align-items-center justify-content-center"
                  style={{ backgroundColor: "#FEF3C7", width: "48px", height: "48px" }}
                >
                  <CalendarX className="text-warning" size={22} />
                </div>
                <div className="flex-grow-1">
                  <p className="text-muted mb-0 small">Inactive (30+ days)</p>
                  {loading ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <h4 className="mb-0 fw-bold">{insights.inactive}</h4>
                  )}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4 g-3">
        {/* Engagement Metrics Donut Chart */}
        <Col lg={5}>
          <Card className="border-0 h-100" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Engagement Overview</h6>
                <Badge bg="light" text="dark" className="px-2 py-1">
                  {insights.uniqueCustomers} Customers
                </Badge>
              </div>
              <div style={{ height: "240px" }} className="d-flex align-items-center justify-content-center">
                {loading ? (
                  <Spinner animation="border" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Never Returned", value: insights.neverReturned || 0, color: "#e74a3b" },
                          { name: "30-Day Cycle", value: insights.completed30Day || 0, color: "#1cc88a" },
                          { name: "Inactive", value: insights.inactive || 0, color: "#f6c23e" },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        <Cell fill="#e74a3b" />
                        <Cell fill="#1cc88a" />
                        <Cell fill="#f6c23e" />
                      </Pie>
                      <ChartTooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
              {/* Legend */}
              <div className="d-flex flex-wrap justify-content-center gap-3 mt-2">
                <div className="d-flex align-items-center gap-2">
                  <div style={{ width: "12px", height: "12px", borderRadius: "3px", backgroundColor: "#e74a3b" }} />
                  <span className="small text-muted">Never Returned: {insights.neverReturned}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <div style={{ width: "12px", height: "12px", borderRadius: "3px", backgroundColor: "#1cc88a" }} />
                  <span className="small text-muted">30-Day Cycle: {insights.completed30Day}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <div style={{ width: "12px", height: "12px", borderRadius: "3px", backgroundColor: "#f6c23e" }} />
                  <span className="small text-muted">Inactive: {insights.inactive}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Visits Over Time Chart */}
        <Col lg={7}>
          <Card className="border-0 h-100" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Avg Visit Gap Trend</h6>
                <Badge bg="primary" className="px-2 py-1">
                  {insights.avgTimeGap} days avg
                </Badge>
              </div>
              <div style={{ height: "300px" }}>
                {loading ? (
                  <div className="d-flex align-items-center justify-content-center h-100">
                    <Spinner animation="border" />
                  </div>
                ) : visitsChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={visitsChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="visitGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12, fill: "#6c757d" }}
                        tickLine={false}
                        axisLine={{ stroke: "#e9ecef" }}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: "#6c757d" }}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <ChartTooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "none",
                          borderRadius: "8px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="visits"
                        stroke="#7C3AED"
                        strokeWidth={2}
                        fill="url(#visitGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100">
                    <p className="text-muted">No visit data available</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card className="border-0" style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h6 className="fw-bold mb-0">Recent Visits</h6>
                <Badge bg="light" text="dark" className="px-2 py-1">
                  {insights.totalVisits} Total Visits
                </Badge>
              </div>
              {loading ? (
                <div className="text-center py-4">
                  <Spinner animation="border" />
                </div>
              ) : allRecentVisits.length > 0 ? (
                <Row className="g-3">
                  {allRecentVisits.map((visit, index) => (
                    <Col md={6} lg={4} key={index}>
                      <div
                        className="d-flex align-items-center gap-3 p-3 rounded-3"
                        style={{ backgroundColor: "#f8f9fa" }}
                      >
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                          style={{
                            width: "45px",
                            height: "45px",
                            background: `linear-gradient(135deg, ${TIER_COLORS[visit.tier]?.gradient[0] || "#A78BFA"}, ${TIER_COLORS[visit.tier]?.gradient[1] || "#7C3AED"})`,
                            color: TIER_COLORS[visit.tier]?.text || "#fff",
                            fontSize: "14px",
                          }}
                        >
                          {visit.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div className="flex-grow-1 min-width-0">
                          <h6 className="mb-1 fw-semibold text-truncate">{visit.name}</h6>
                          <div className="d-flex align-items-center gap-2">
                            <Badge
                              className="d-flex align-items-center gap-1 px-2 py-1"
                              style={{
                                background: `linear-gradient(135deg, ${TIER_COLORS[visit.tier]?.gradient[0] || "#A78BFA"}, ${TIER_COLORS[visit.tier]?.gradient[1] || "#7C3AED"})`,
                                color: TIER_COLORS[visit.tier]?.text || "#fff",
                                fontSize: "10px",
                                textTransform: "capitalize",
                              }}
                            >
                              {getTierIcon(visit.tier)}
                              {visit.tier}
                            </Badge>
                            <span className="text-muted small">#{visit.card_number}</span>
                          </div>
                        </div>
                        <div className="text-end">
                          <small className="text-muted d-block">{moment(visit.time).format("DD MMM")}</small>
                          <small className="text-muted">{moment(visit.time).format("hh:mm A")}</small>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted mb-0">No recent visits found</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default EngagementInsights

*/
