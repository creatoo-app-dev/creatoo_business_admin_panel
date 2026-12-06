/*

"use client"

import { useState, useEffect } from "react"
import { Container, Row, Col, Card, Badge, Button, Form, Modal, Spinner, Table } from "react-bootstrap"
import { Bell, Send, Clock, CheckCircle } from "react-bootstrap-icons"
import { API_BASE_URL } from "../config/appConfig"

const Notifications = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [sending, setSending] = useState(false)
  const [alert, setAlert] = useState({ show: false, type: "", message: "" })
  const [form, setForm] = useState({ title: "", description: "", type: "promotional" })

  const token = localStorage.getItem("token")

  const fetchLogs = async () => {
    if (!token) return
    try {
      const res = await fetch(`${API_BASE_URL}/api/notification/logs`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setLogs(data.data || data || [])
      }
    } catch (err) {
      console.error("Logs fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchLogs() }, [])

  const handleSend = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/notification/send-all`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: form.title, description: form.description, type: form.type }),
      })
      const data = await res.json()
      if (data.success || data.status) {
        setShowModal(false)
        setForm({ title: "", description: "", type: "promotional" })
        fetchLogs()
        setAlert({ show: true, type: "success", message: "Notification sent successfully!" })
        setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000)
      }
    } catch (err) {
      console.error("Send error:", err)
    } finally {
      setSending(false)
    }
  }

  return (
    <Container fluid className="px-4 pb-4">
      {alert.show && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
          {alert.message}
          <button type="button" className="btn-close" onClick={() => setAlert({ show: false })} />
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold">Notifications</h2>
          <p className="text-muted mb-0 small">Send and manage push notifications</p>
        </div>
        <Button
          className="d-flex align-items-center gap-2 rounded-pill px-4"
          style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}
          onClick={() => setShowModal(true)}
        >
          <Send /> Send Notification
        </Button>
      </div>

      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body className="p-4 text-center">
              <div className="p-3 rounded-3 d-inline-flex mb-3" style={{ background: "linear-gradient(135deg, #4e73df 0%, #224abe 100%)" }}>
                <Bell className="text-white" size={24} />
              </div>
              <h3 className="fw-bold mb-0">{logs.length}</h3>
              <p className="text-muted small mb-0">Notifications Sent</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          <h5 className="fw-bold mb-4">Notification History</h5>
          {loading ? (
            <div className="text-center py-4"><Spinner animation="border" variant="primary" /></div>
          ) : logs.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <Bell size={48} className="mb-3 opacity-50" />
              <p>No notifications sent yet</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Type</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, i) => (
                    <tr key={log.id || i}>
                      <td className="text-muted">{i + 1}</td>
                      <td><span className="fw-medium">{log.notification_subject || log.title || "N/A"}</span></td>
                      <td><small className="text-muted">{log.notification_text || log.description || ""}</small></td>
                      <td><Badge bg="light" text="dark">{log.type || log.is_redeemed || "push"}</Badge></td>
                      <td><small className="text-muted">{log.created_at ? new Date(log.created_at).toLocaleDateString() : "N/A"}</small></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Send Notification</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSend}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Title</Form.Label>
              <Form.Control value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium">Description</Form.Label>
              <Form.Control as="textarea" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            </Form.Group>
            <Form.Group>
              <Form.Label className="small fw-medium">Type</Form.Label>
              <Form.Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="promotional">Promotional</option>
                <option value="festival">Festival</option>
                <option value="custom">Custom</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" disabled={sending}
              style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}>
              {sending ? <><Spinner size="sm" className="me-1" /> Sending...</> : <><Send className="me-1" /> Send</>}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  )
}

export default Notifications

*/
