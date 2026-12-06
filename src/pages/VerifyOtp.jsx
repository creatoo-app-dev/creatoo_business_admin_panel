"use client";

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Card, Button, Spinner, Alert } from "react-bootstrap";
import authBg from "../assets/images/auth-bg.jpg";
import "./VerifyOtp.css";
import { API_BASE_URL } from "../config/appConfig";

const VerifyOtp = ({ mobile: propMobile }) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const mobile = propMobile || location.state?.mobile;

  const VERIFY_URL = `${API_BASE_URL}/api/auth/verifyBusinessOtp`;
  const RESEND_URL = `${API_BASE_URL}/api/auth/resendBusinessOtp`;

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (value, index) => {
    if (value && !/^\d*$/.test(value)) return;
    if (value.length > 1) return;

    const otpArray = [...otp];
    otpArray[index] = value;
    setOtp(otpArray);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the full 6-digit OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await axios.post(
        VERIFY_URL,
        {
          business_mobile: mobile,
          otp: code,
          device_id: "WEB_APP_001",
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        },
      );

      if (res.data.status) {
        const businessData = res.data.data;
        const approvalStatus = businessData.approval_status || "approved";

        // Persist token/session so the approval-status page can refresh it
        localStorage.setItem("token", res.data.data.token);
        if (res.data.data.id) {
          localStorage.setItem("businessId", res.data.data.id);
        }
        localStorage.setItem("approval_status", approvalStatus);

        const statusSnapshot = {
          businessName:
            businessData.business_name ||
            businessData.business_fullname ||
            "Your business",
          approval_status: approvalStatus,
          blocked_reason: businessData.blocked_reason || "",
          admin_contacts: businessData.admin_contacts || [],
        };

        // Pending approval flow
        if (approvalStatus === "pending") {
          sessionStorage.setItem(
            "approval_data",
            JSON.stringify(statusSnapshot),
          );
          window.location.href = "/approval-pending";
          return;
        }

        // Blocked flow
        if (approvalStatus === "blocked") {
          sessionStorage.setItem(
            "approval_data",
            JSON.stringify(statusSnapshot),
          );
          window.location.href = "/account-blocked";
          return;
        }

        // Store is_active status for showing dialog later
        localStorage.setItem(
          "is_active",
          businessData.is_active === false || businessData.is_active === 0
            ? "0"
            : "1",
        );
        // Update approval_data with contacts so inactive dialog can use it
        sessionStorage.setItem("approval_data", JSON.stringify(statusSnapshot));

        window.location.href = "/dashboard";
      }
    } catch (error) {
      console.error("Verification error:", error);
      setError(
        error.response?.data?.message ||
          "Verification failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (!canResend) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await axios.post(
        RESEND_URL,
        { business_mobile: mobile },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        },
      );

      setMessage("OTP resent successfully!");
      setCanResend(false);
      setCountdown(30);
    } catch (error) {
      console.error("Resend OTP error:", error);
      setError("Failed to resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!mobile) {
    navigate("/login", { replace: true });
    return null;
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center position-relative"
      style={{
        backgroundImage: `url(${authBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Dark overlay */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.2)" }}
      ></div>

      <div className="container position-relative" style={{ zIndex: 1 }}>
        <div className="row justify-content-center">
          <div className="col-11 col-sm-10 col-md-8 col-lg-5 col-xl-4">
            <Card
              className="border-0 shadow-lg"
              style={{
                borderRadius: "20px",
                backdropFilter: "blur(10px)",
                backgroundColor: "rgba(255, 255, 255, 0.95)",
              }}
            >
              <Card.Body className="p-4 p-md-5">
                {/* Icon Section */}
                <div className="text-center mb-4">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3 position-relative"
                    style={{
                      width: "90px",
                      height: "90px",
                      background:
                        "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      boxShadow: "0 10px 30px rgba(16, 185, 129, 0.4)",
                    }}
                  >
                    <svg
                      width="44"
                      height="44"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                    {/* Badge */}
                    <div
                      className="position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        top: "-5px",
                        right: "-5px",
                        width: "28px",
                        height: "28px",
                        backgroundColor: "#667eea",
                        borderRadius: "50%",
                        border: "3px solid white",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                      }}
                    >
                      <span
                        className="text-white fw-bold"
                        style={{ fontSize: "12px" }}
                      >
                        6
                      </span>
                    </div>
                  </div>
                  <h3 className="fw-bold text-dark mb-1">Verify OTP</h3>
                  <p className="text-muted small mb-0">
                    Enter the 6-digit code sent to
                  </p>
                  <p className="fw-semibold" style={{ color: "#667eea" }}>
                    +91 {mobile}
                  </p>
                </div>

                {error && (
                  <Alert
                    variant="danger"
                    className="rounded-3 border-0 py-2 small text-center"
                  >
                    {error}
                  </Alert>
                )}
                {message && (
                  <Alert
                    variant="success"
                    className="rounded-3 border-0 py-2 small text-center"
                  >
                    {message}
                  </Alert>
                )}

                {/* OTP Input Boxes */}
                <div className="d-flex justify-content-center gap-2 gap-md-3 mb-4">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, index)}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      autoFocus={index === 0}
                      className="form-control text-center fw-bold border-2"
                      style={{
                        width: "48px",
                        height: "56px",
                        fontSize: "22px",
                        borderRadius: "12px",
                        borderColor: digit ? "#667eea" : "#e2e8f0",
                        backgroundColor: digit ? "#f0f4ff" : "#f8fafc",
                        transition: "all 0.2s ease",
                        boxShadow: digit
                          ? "0 0 0 3px rgba(102, 126, 234, 0.15)"
                          : "none",
                      }}
                    />
                  ))}
                </div>

                {/* Verify Button */}
                <Button
                  onClick={handleVerify}
                  disabled={loading || otp.some((digit) => digit === "")}
                  className="w-100 fw-semibold py-3 border-0 mb-3"
                  style={{
                    borderRadius: "12px",
                    fontSize: "16px",
                    background: otp.every((digit) => digit !== "")
                      ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                      : "#cbd5e1",
                    boxShadow: otp.every((digit) => digit !== "")
                      ? "0 8px 20px rgba(102, 126, 234, 0.4)"
                      : "none",
                    transition: "all 0.3s ease",
                  }}
                >
                  {loading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Verifying...
                    </>
                  ) : (
                    "Verify OTP"
                  )}
                </Button>

                {/* Resend Section */}
                <div className="text-center">
                  <p className="text-muted small mb-2">
                    Didn't receive the code?
                  </p>
                  <button
                    onClick={resendOtp}
                    disabled={!canResend || loading}
                    className="btn btn-link p-0 text-decoration-none fw-semibold"
                    style={{
                      color: canResend ? "#667eea" : "#94a3b8",
                      fontSize: "14px",
                    }}
                  >
                    {canResend ? (
                      "Resend OTP"
                    ) : (
                      <span className="d-flex align-items-center justify-content-center gap-1">
                        <span>Resend in</span>
                        <span
                          className="d-inline-flex align-items-center justify-content-center rounded-circle"
                          style={{
                            width: "24px",
                            height: "24px",
                            backgroundColor: "#f1f5f9",
                            fontSize: "12px",
                            fontWeight: "bold",
                            color: "#64748b",
                          }}
                        >
                          {countdown}
                        </span>
                        <span>sec</span>
                      </span>
                    )}
                  </button>
                </div>

                {/* Change Number Link */}
                <div className="text-center mt-4 pt-3 border-top">
                  <button
                    onClick={() => window.location.reload()}
                    className="btn btn-link p-0 text-decoration-none small"
                    style={{ color: "#64748b" }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="me-1"
                    >
                      <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Change Phone Number
                  </button>
                </div>
              </Card.Body>
            </Card>

            {/* Bottom Text */}
            <p
              className="text-center text-white mt-4 small"
              style={{ opacity: 0.8 }}
            >
              Powered by <span className="fw-semibold">Creatoo</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
