import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Please enter your email address");
      return;
    }

    // Basic email validation
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Show success message
      setMessage(
        "Password reset instructions have been sent to your email address.",
      );
    } catch (err) {
      console.error("Error sending reset email:", err);
      setError("Failed to send reset email. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="container-fluid vh-100 d-flex"
      style={{
        background: "linear-gradient(135deg, #4b6cb7 0%, #182848 100%)",
      }}
    >
      {/* Left Side - Branding */}
      <div className="col-md-6 d-none d-md-flex flex-column justify-content-between p-5 text-white">
        <div>{/* <h3 className="mb-5">COMPANY LOGO</h3> */}</div>
        <div className="text-center">
          <h1 className="display-4 fw-bold mb-4">Reset Password</h1>
          <p className="lead">Get back to your account</p>
        </div>
        <div className="text-center">
          <p>
            Remember your password?{" "}
            <Link to="/login" className="text-white fw-bold">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right Side - Forgot Password Form */}
      <div className="col-12 col-md-6 d-flex align-items-center justify-content-center p-4 bg-white">
        <div className="w-100" style={{ maxWidth: "400px" }}>
          <div className="text-center mb-5">
            <h2 className="mb-3">Forgot Password</h2>
            <p className="text-muted">
              Enter your email to receive reset instructions
            </p>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {message ? (
            <div className="alert alert-success" role="alert">
              {message}
              <div className="mt-3">
                <Link to="/login" className="btn btn-primary">
                  Back to Login
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-4">
              <div className="mb-4">
                <label htmlFor="email" className="form-label fw-medium">
                  Email Address
                </label>
                <input
                  type="email"
                  className="form-control form-control-lg"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email address"
                  style={{ height: "48px" }}
                />
                <div className="form-text">
                  We'll send you a link to reset your password
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100 mb-3"
                disabled={isSubmitting}
                style={{ height: "48px" }}
              >
                {isSubmitting ? "Sending..." : "Send Reset Link"}
              </button>

              <div className="text-center mt-4">
                <p className="mb-0">
                  Remember your password?{" "}
                  <Link
                    to="/login"
                    className="text-primary fw-medium text-decoration-none"
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
