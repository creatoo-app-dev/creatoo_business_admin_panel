import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const InactiveBusinessModal = () => {
  const [show, setShow] = useState(false);
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    const isActive = localStorage.getItem("is_active");
    if (isActive === "0") {
      setShow(true);
      fetchStatusAndContacts();
    }
  }, []);

  const fetchStatusAndContacts = async () => {
    // Try to get from session storage first
    try {
      const snapshot = sessionStorage.getItem("approval_data");
      if (snapshot) {
        const parsed = JSON.parse(snapshot);
        if (parsed.admin_contacts) {
          setContacts(parsed.admin_contacts);
        }
      }
    } catch (e) {
      console.error(e);
    }

    // Always fetch fresh from server
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get(
        `${API_BASE_URL}/api/auth/business/approval-status`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.data?.status && res.data?.data) {
        const b = res.data.data;
        if (b.admin_contacts) {
          setContacts(b.admin_contacts);
        }

        // If it was made active again, close the modal
        if (b.is_active === 1 || b.is_active === true) {
          localStorage.setItem("is_active", "1");
          setShow(false);
        } else {
          localStorage.setItem("is_active", "0");
        }
      }
    } catch (err) {
      console.error("Error fetching admin contacts:", err);
    }
  };

  const handleClose = () => setShow(false);

  return (
    <Modal show={show} onHide={handleClose} centered backdrop="static">
      <Modal.Header
        closeButton
        style={{
          backgroundColor: "#0A0A12",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Modal.Title style={{ color: "#fff" }}>
          <div className="d-flex align-items-center gap-2">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#DD5050"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
            </svg>
            Business Inactive
          </div>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ backgroundColor: "#0A0A12", color: "#B0B0B0" }}>
        <p>
          Admin has made your business inactive. Your business will not be shown
          to users.
        </p>

        {contacts.length > 0 && (
          <div className="mt-4">
            <p className="fw-bold mb-3" style={{ color: "#ffffff" }}>
              Need help? Contact our team
            </p>
            {contacts.map((contact, idx) => (
              <div
                key={idx}
                className="d-flex align-items-center p-3 mb-2 rounded-3"
                style={{
                  backgroundColor: "rgba(22, 22, 34, 0.6)",
                  border: "1px solid #2E2E3E",
                }}
              >
                <div
                  className="d-inline-flex align-items-center justify-content-center me-3"
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(221, 80, 80, 0.15)",
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#DD5050"
                    strokeWidth="2"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <div className="flex-grow-1">
                  <div className="fw-bold" style={{ color: "#ffffff" }}>
                    {contact.name || "Admin"}
                  </div>
                  {contact.designation && (
                    <div className="small" style={{ color: "#B0B0B0" }}>
                      {contact.designation}
                    </div>
                  )}
                </div>
                {contact.phone && (
                  <a
                    href={`tel:${contact.phone}`}
                    className="d-inline-flex align-items-center justify-content-center me-2"
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: "rgba(221, 80, 80, 0.12)",
                      color: "#DD5050",
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </a>
                )}
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="d-inline-flex align-items-center justify-content-center"
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: "rgba(221, 80, 80, 0.12)",
                      color: "#DD5050",
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer
        style={{
          backgroundColor: "#0A0A12",
          borderTop: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Button variant="outline-light" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default InactiveBusinessModal;
