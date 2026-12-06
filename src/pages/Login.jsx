"use client";

import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Form, Button, Card, Spinner, Alert } from "react-bootstrap";
import VerifyOtp from "./VerifyOtp";
import { Check } from "react-feather";
import authBg from "../assets/images/auth-bg.jpg";
import { API_BASE_URL } from "../config/appConfig";

const BusinessLogin = () => {
  const [phone, setPhone] = useState("");
  const [otpScreen, setOtpScreen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const BASE_URL = `${API_BASE_URL}/api/auth/businessLogin`;

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!phone) return setError("Please enter mobile number");
    if (phone.length !== 10)
      return setError("Please enter a valid 10-digit mobile number");

    setLoading(true);
    setError("");

    try {
      const res = await axios.post(
        BASE_URL,
        { business_mobile: phone },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (res.data.status) {
        setMessage(res.data.message);
        setOtpScreen(true);
      } else {
        setError(
          res.data.message || "Failed to send OTP. Please check the number.",
        );
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (otpScreen) return <VerifyOtp mobile={phone} />;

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
      {/* Dark overlay for better readability */}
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
                {/* Logo/Brand Section */}
                <div className="text-center mb-4">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                    style={{
                      width: "80px",
                      height: "80px",
                      overflow: "hidden",
                      boxShadow: "0 10px 30px rgba(102, 126, 234, 0.4)",
                    }}
                  >
                    <img
                      src="/images/logo.jpeg"
                      alt="Creatoo Logo"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                  <h3 className="fw-bold text-dark mb-1">Welcome Back</h3>
                  <p className="text-muted small mb-0">
                    Sign in to continue to your account
                  </p>
                </div>

                {message && (
                  <Alert
                    variant="success"
                    className="rounded-3 border-0 py-2 small"
                  >
                    {message}
                  </Alert>
                )}
                {error && (
                  <Alert
                    variant="danger"
                    className="rounded-3 border-0 py-2 small"
                  >
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSendOtp}>
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold text-dark small mb-2">
                      Mobile Number
                    </Form.Label>
                    <div
                      className="d-flex align-items-center border rounded-3 overflow-hidden"
                      style={{
                        backgroundColor: "#f8f9fa",
                        border: "2px solid #e9ecef !important",
                        transition: "all 0.3s ease",
                      }}
                    >
                      {/* Country Code Section */}
                      <div
                        className="d-flex align-items-center px-3 border-end bg-white"
                        style={{ height: "52px" }}
                      >
                        <div
                          className="me-2"
                          style={{
                            width: "24px",
                            height: "16px",
                            borderRadius: "2px",
                            overflow: "hidden",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          }}
                        >
                          <div
                            style={{
                              height: "33.33%",
                              backgroundColor: "#FF9933",
                            }}
                          ></div>
                          <div
                            style={{
                              height: "33.33%",
                              backgroundColor: "#FFFFFF",
                            }}
                          ></div>
                          <div
                            style={{
                              height: "33.33%",
                              backgroundColor: "#138808",
                            }}
                          ></div>
                        </div>
                        <span className="fw-semibold text-dark">+91</span>
                      </div>

                      {/* Input Field */}
                      <Form.Control
                        type="tel"
                        value={phone}
                        onChange={(e) =>
                          setPhone(
                            e.target.value.replace(/\D/g, "").slice(0, 10),
                          )
                        }
                        placeholder="Enter 10 digit number"
                        className="border-0 bg-transparent py-3 px-3"
                        style={{
                          fontSize: "16px",
                          boxShadow: "none",
                          height: "52px",
                        }}
                        required
                      />

                      {/* Validation Check Icon */}
                      {phone.length === 10 && (
                        <div className="pe-3">
                          <div
                            className="d-flex align-items-center justify-content-center rounded-circle"
                            style={{
                              width: "24px",
                              height: "24px",
                              backgroundColor: "#10b981",
                            }}
                          >
                            <Check size={14} color="white" />
                          </div>
                        </div>
                      )}
                    </div>
                  </Form.Group>

                  <Button
                    variant="primary"
                    type="submit"
                    disabled={loading || phone.length !== 10}
                    className="w-100 fw-semibold py-3 border-0"
                    style={{
                      borderRadius: "12px",
                      fontSize: "16px",
                      background:
                        phone.length === 10
                          ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                          : "#cbd5e1",
                      boxShadow:
                        phone.length === 10
                          ? "0 8px 20px rgba(102, 126, 234, 0.4)"
                          : "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {loading ? (
                      <>
                        <Spinner size="sm" className="me-2" />
                        Sending OTP...
                      </>
                    ) : (
                      "Get OTP"
                    )}
                  </Button>
                </Form>

                {/* Footer */}
                <div className="text-center mt-4 pt-3 border-top">
                  <p className="text-muted small mb-0">
                    By continuing, you agree to our{" "}
                    <a
                      href="#"
                      className="text-decoration-none fw-semibold"
                      style={{ color: "#667eea" }}
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="#"
                      className="text-decoration-none fw-semibold"
                      style={{ color: "#667eea" }}
                    >
                      Privacy Policy
                    </a>
                  </p>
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

export default BusinessLogin;
