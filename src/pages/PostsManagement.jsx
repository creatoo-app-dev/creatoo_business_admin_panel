/*

"use client"

import { useState, useEffect } from "react"
import { Container, Row, Col, Card, Badge, Button, Form, Modal, Spinner, Table } from "react-bootstrap"
import { Plus, Eye, Clock, CurrencyRupee, People, Pencil, XCircle } from "react-bootstrap-icons"
import { API_BASE_URL } from "../config/appConfig"

const PostsManagement = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: "", description: "", duration: "", deliverable: "",
    followers_required: "", work_mode: "remote", creator_required: "",
    per_creator_amount: "", post_status: "1"
  })

  const token = localStorage.getItem("token")
  const userId = localStorage.getItem("businessId") || localStorage.getItem("userId")

  const fetchPosts = async () => {
    if (!token || !userId) return
    try {
      const res = await fetch(`${API_BASE_URL}/api/post/myPost`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ user_id: userId }),
      })
      const data = await res.json()
      if (data.status) setPosts(data.data)
    } catch (err) {
      console.error("Posts fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPosts() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/api/post/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.status) {
        setShowModal(false)
        setForm({ name: "", description: "", duration: "", deliverable: "", followers_required: "", work_mode: "remote", creator_required: "", per_creator_amount: "", post_status: "1" })
        fetchPosts()
      }
    } catch (err) {
      console.error("Post create error:", err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Container fluid className="px-4 pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold">Posts & Opportunities</h2>
          <p className="text-muted mb-0 small">Create and manage job posts for creators</p>
        </div>
        <Button
          className="d-flex align-items-center gap-2 rounded-pill px-4"
          style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}
          onClick={() => setShowModal(true)}
        >
          <Plus /> New Post
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
      ) : posts.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <Card.Body className="text-center py-5">
            <Eye size={48} className="text-muted mb-3 opacity-50" />
            <h5 className="text-muted">No Posts Yet</h5>
            <p className="text-muted small">Create your first post to attract creators</p>
            <Button
              className="rounded-pill px-4"
              style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}
              onClick={() => setShowModal(true)}
            >
              <Plus className="me-1" /> Create Post
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {posts.map(post => {
            const budget = Number(post.per_creator_amount || 0) * Number(post.creator_required || 0)
            return (
              <Col md={6} lg={4} key={post.id}>
                <Card className="border-0 shadow-sm h-100">
                  <Card.Body className="p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <h6 className="fw-bold mb-0">{post.name}</h6>
                      <Badge bg={post.post_status === "1" ? "success" : "secondary"} className="rounded-pill">
                        {post.post_status === "1" ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-muted small mb-3" style={{ lineHeight: 1.5 }}>{post.description}</p>
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <Badge bg="light" text="dark" className="d-flex align-items-center gap-1">
                        <CurrencyRupee /> ₹{Number(post.per_creator_amount || 0).toLocaleString()}/creator
                      </Badge>
                      <Badge bg="light" text="dark" className="d-flex align-items-center gap-1">
                        <People /> {post.creator_required} creators
                      </Badge>
                      <Badge bg="light" text="dark" className="d-flex align-items-center gap-1">
                        <Clock /> {post.duration}d
                      </Badge>
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                      <small className="text-muted">Budget: <strong>₹{budget.toLocaleString()}</strong></small>
                      <small className="text-muted">
                        {post.post_interest_count || 0} applications
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            )
          })}
        </Row>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Create New Post</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Post Title</Form.Label>
                  <Form.Control value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Description</Form.Label>
                  <Form.Control as="textarea" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Duration (days)</Form.Label>
                  <Form.Control type="number" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} required />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Creators Required</Form.Label>
                  <Form.Control type="number" value={form.creator_required} onChange={e => setForm({ ...form, creator_required: e.target.value })} required />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Per Creator Amount (₹)</Form.Label>
                  <Form.Control type="number" value={form.per_creator_amount} onChange={e => setForm({ ...form, per_creator_amount: e.target.value })} required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Followers Required</Form.Label>
                  <Form.Control type="number" value={form.followers_required} onChange={e => setForm({ ...form, followers_required: e.target.value })} required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Work Mode</Form.Label>
                  <Form.Select value={form.work_mode} onChange={e => setForm({ ...form, work_mode: e.target.value })}>
                    <option value="remote">Remote</option>
                    <option value="onsite">On-site</option>
                    <option value="hybrid">Hybrid</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group>
                  <Form.Label className="small fw-medium">Deliverable</Form.Label>
                  <Form.Control value={form.deliverable} onChange={e => setForm({ ...form, deliverable: e.target.value })} placeholder="e.g., 2 Reels, 5 Photos" required />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}
              style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", border: "none" }}>
              {saving ? <><Spinner size="sm" className="me-1" /> Creating...</> : "Create Post"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  )
}

export default PostsManagement

*/
