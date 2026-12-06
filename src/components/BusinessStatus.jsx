import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Button, Spinner, Alert, Card } from "react-bootstrap";
import { API_BASE_URL } from "../config/appConfig";

const STATUS_API = `${API_BASE_URL}/api/auth/business/approval-status`;

const BusinessStatus = ({ type }) => {
  const isBlocked = type === "blocked";
  const navigate = useNavigate();

  // Initial snapshot passed from VerifyOtp (businessName, contacts, etc.)
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(type);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    const snapshot = sessionStorage.getItem("approval_data");
    let parsed = null;
    try {
      parsed = snapshot ? JSON.parse(snapshot) : null;
    } catch (err) {
      parsed = null;
    }

    if (parsed) {
      setData(parsed);
      setStatus(parsed.approval_status || type);
      setLoading(false);
    }

    // Always refresh from the server for up-to-date status + contacts
    fetchStatus(token, false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchStatus = async (
    authToken = localStorage.getItem("token"),
    showSpinner = true,
  ) => {
    if (showSpinner) setRefreshing(true);
    setError("");
    try {
      const res = await axios.get(STATUS_API, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (res.data.status && res.data.data) {
        const b = res.data.data;
        const nextStatus = b.approval_status || "approved";
        const nextData = {
          businessName:
            b.business_name ||
            b.business_fullname ||
            data?.businessName ||
            "Your business",
          approval_status: nextStatus,
          blocked_reason: b.blocked_reason || "",
          admin_contacts: b.admin_contacts || [],
        };
        localStorage.setItem("approval_status", nextStatus);
        sessionStorage.setItem("approval_data", JSON.stringify(nextData));
        setData(nextData);
        setStatus(nextStatus);

        if (nextStatus === "approved") {
          window.location.href = "/dashboard";
          return;
        }
      }
    } catch (err) {
      console.error("Approval status check error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to check status. Please try again.",
      );
    } finally {
      if (showSpinner) setRefreshing(false);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    try {
      if (token) {
        await axios.post(
          `${API_BASE_URL}/api/auth/logout`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
      }
    } catch (err) {
      // proceed with local logout
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("businessId");
      localStorage.removeItem("approval_status");
      sessionStorage.removeItem("approval_data");
      window.location.href = "/login";
    }
  };

  if (loading) {
    return (
      <div
        className="min-vh-100 d-flex align-items-center justify-content-center"
        style={{ backgroundColor: "#0A0A12" }}
      >
        <Spinner animation="border" style={{ color: "#9759C4" }} />
      </div>
    );
  }

  const contacts = data?.admin_contacts || [];
  const message = isBlocked
    ? data?.blocked_reason ||
      "Your account has been blocked. Please contact admin for more details."
    : "Your request is pending. Please wait for admin approval.";

  const accent = isBlocked ? "#DD5050" : "#9759C4";

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative"
      style={{
        backgroundColor: "#0A0A12",
        overflow: "hidden",
      }}
    >
      {/* Glow backgrounds */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "420px",
          height: "420px",
          top: "-120px",
          right: "-120px",
          backgroundColor: accent,
          opacity: 0.15,
          filter: "blur(100px)",
        }}
      ></div>
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "360px",
          height: "360px",
          bottom: "-120px",
          left: "-120px",
          backgroundColor: accent,
          opacity: 0.12,
          filter: "blur(90px)",
        }}
      ></div>

      <div className="container position-relative" style={{ zIndex: 1 }}>
        <div className="row justify-content-center">
          <div className="col-11 col-sm-10 col-md-8 col-lg-6 col-xl-5">
            <Card
              className="border-0 shadow-lg"
              style={{
                borderRadius: "24px",
                background: "rgba(255, 255, 255, 0.06)",
                backdropFilter: "blur(15px)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
              }}
            >
              <Card.Body className="p-4 p-md-5">
                {/* Icon Section */}
                <div className="text-center mb-4">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{
                      width: "90px",
                      height: "90px",
                      background: accent,
                      boxShadow: `0 10px 30px ${accent}66`,
                    }}
                  >
                    <svg
                      width="42"
                      height="42"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {isBlocked ? (
                        <>
                          <circle cx="12" cy="12" r="10" />
                          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                        </>
                      ) : (
                        <>
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </>
                      )}
                    </svg>
                  </div>
                  <h3 className="fw-bold mb-1" style={{ color: "#ffffff" }}>
                    {isBlocked ? "Account Blocked" : "Approval Pending"}
                  </h3>
                  {data?.businessName && (
                    <p
                      className="fw-semibold mb-0"
                      style={{ color: "#B0B0B0" }}
                    >
                      {data.businessName}
                    </p>
                  )}
                </div>

                {error && (
                  <Alert
                    variant="danger"
                    className="rounded-3 border-0 py-2 small text-center"
                  >
                    {error}
                  </Alert>
                )}

                {/* Message */}
                <div
                  className="d-flex align-items-start gap-2 mb-3 p-3 rounded-3"
                  style={{
                    backgroundColor: `${accent}1A`,
                    border: `1px solid ${accent}33`,
                  }}
                >
                  <span style={{ color: accent, marginTop: "2px" }}>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </span>
                  <span
                    className="small"
                    style={{ color: "#ffffff", opacity: 0.9 }}
                  >
                    {message}
                  </span>
                </div>

                {!isBlocked && (
                  <p className="small mb-4" style={{ color: "#B0B0B0" }}>
                    Your business will be visible to customers as soon as the
                    admin approves it. You can log in once the approval is
                    complete.
                  </p>
                )}

                {/* Admin Contacts */}
                {contacts.length > 0 && (
                  <div className="mb-4">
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
                            backgroundColor: `${accent}26`,
                          }}
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={accent}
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
                              backgroundColor: `${accent}1F`,
                              color: accent,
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
                              backgroundColor: `${accent}1F`,
                              color: accent,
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

                {/* Actions */}
                <Button
                  onClick={() => fetchStatus(undefined, true)}
                  disabled={refreshing}
                  className="w-100 fw-semibold py-3 border-0 mb-3"
                  style={{
                    borderRadius: "12px",
                    fontSize: "16px",
                    background: accent,
                    boxShadow: `0 8px 20px ${accent}66`,
                  }}
                >
                  {refreshing ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Checking...
                    </>
                  ) : isBlocked ? (
                    "Check Status"
                  ) : (
                    "Refresh Status"
                  )}
                </Button>

                <Button
                  onClick={handleLogout}
                  variant="outline-light"
                  className="w-100 fw-semibold py-3"
                  style={{ borderRadius: "12px", fontSize: "16px" }}
                >
                  Log Out
                </Button>
              </Card.Body>
            </Card>

            <p
              className="text-center text-white mt-4 small"
              style={{ opacity: 0.6 }}
            >
              Powered by <span className="fw-semibold">Creatoo</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessStatus;
