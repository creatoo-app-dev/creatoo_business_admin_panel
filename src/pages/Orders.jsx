/*

"use client"

import { useState, useEffect } from "react"
import { Container, Row, Col, Card, Badge, Spinner, Table, Form } from "react-bootstrap"
import { Cart3, Clock, Search, CurrencyRupee } from "react-bootstrap-icons"
import { API_BASE_URL } from "../config/appConfig"

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const token = localStorage.getItem("token")

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) return
      try {
        const res = await fetch(`${API_BASE_URL}/api/order/all`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setOrders(data.data || [])
        }
      } catch (err) {
        console.error("Orders fetch error:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [])

  const filtered = orders.filter(o => {
    if (!search) return true
    const q = search.toLowerCase()
    return (o.order_id?.toLowerCase().includes(q) ||
      o.business_name?.toLowerCase().includes(q) ||
      o.user_name?.toLowerCase().includes(q))
  })

  return (
    <Container fluid className="px-4 pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold">Orders</h2>
          <p className="text-muted mb-0 small">View all customer orders and transactions</p>
        </div>
        <Badge bg="primary" className="px-3 py-2 rounded-pill">
          <Cart3 className="me-1" /> {orders.length} Orders
        </Badge>
      </div>

      <Card className="border-0 shadow-sm mb-4">
        <Card.Body className="py-3">
          <div className="position-relative" style={{ maxWidth: 400 }}>
            <Search className="position-absolute top-50 translate-middle-y ms-3 text-muted" size={14} />
            <Form.Control size="sm" placeholder="Search by order ID, business, customer..." value={search} onChange={e => setSearch(e.target.value)} className="ps-5" />
          </div>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          <h5 className="fw-bold mb-4">All Orders</h5>
          {loading ? (
            <div className="text-center py-4"><Spinner animation="border" variant="primary" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <Cart3 size={48} className="mb-3 opacity-50" />
              <p>No orders found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Business</th>
                    <th className="text-end">Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o, i) => (
                    <tr key={o.id || i}>
                      <td><small className="fw-medium">{o.order_id || `#${o.id}`}</small></td>
                      <td><small>{o.user_name || o.customer_name || "N/A"}</small></td>
                      <td><small>{o.business_name || "N/A"}</small></td>
                      <td className="text-end">
                        <span className="fw-medium">₹{Number(o.final_bill_amount || o.amount || 0).toLocaleString()}</span>
                      </td>
                      <td>
                        <Badge bg={o.payment_status === "success" || o.payment_status === "paid" ? "success" : "warning"} className="rounded-pill">
                          {o.payment_status || o.status || "pending"}
                        </Badge>
                      </td>
                      <td><small className="text-muted">{o.created_at ? new Date(o.created_at).toLocaleDateString() : "N/A"}</small></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  )
}

export default Orders

*/
