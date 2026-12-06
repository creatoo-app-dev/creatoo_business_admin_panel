import React, { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Button, Card, Spinner, Alert, Image } from "react-bootstrap";
import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";
import { compressImage } from "../utils/imageCompressor";

const Signup = () => {
  const [formData, setFormData] = useState({
    business_name: "",
    business_mobile: "",
    business_email: "",
    password: "",
    confirmPassword: "",
    business_logo: null,
  });
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "business_logo" && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }

    if (formData.password.length < 8) {
      return setError("Password must be at least 8 characters long");
    }

    // Check if image is uploaded
    if (!formData.business_logo) {
      return setError("Please upload a business logo");
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("business_name", formData.business_name);
      formDataToSend.append("business_mobile", formData.business_mobile);
      formDataToSend.append("business_email", formData.business_email);
      formDataToSend.append("password", formData.password);
      formDataToSend.append("device_id", "WEB_APP_001");
      const compressedLogo = await compressImage(formData.business_logo);
      formDataToSend.append("business_logo", compressedLogo);

      const response = await axios.post(
        `${API_BASE_URL}/api/auth/businessRegister`,
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.data.status) {
        setSuccess("Registration successful! Redirecting to login...");
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate("/login", {
            state: {
              registered: true,
              message:
                "Registration successful! Please login with your credentials.",
            },
          });
        }, 2000);
      }
    } catch (err) {
      console.error("Signup error:", {
        error: err,
        response: err.response?.data,
        status: err.response?.status,
        headers: err.response?.headers,
      });

      if (err.response?.data?.message) {
        setError(`Registration failed: ${err.response.data.message}`);
      } else if (err.response?.status === 500) {
        setError(
          "Server error. Please try again later or contact support if the problem persists.",
        );
      } else if (!navigator.onLine) {
        setError(
          "No internet connection. Please check your network and try again.",
        );
      } else if (err.message === "Network Error") {
        setError("Unable to connect to the server. Please try again later.");
      } else {
        setError(
          "Registration failed. Please check your details and try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <Card className="p-4 shadow" style={{ width: "100%", maxWidth: "400px" }}>
        <div className="text-center mb-4">
          <h3>Create Account</h3>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Business Name</Form.Label>
            <Form.Control
              type="text"
              name="business_name"
              value={formData.business_name}
              onChange={handleChange}
              required
              placeholder="Enter business name"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Mobile Number</Form.Label>
            <Form.Control
              type="tel"
              name="business_mobile"
              value={formData.business_mobile}
              onChange={handleChange}
              required
              placeholder="Enter mobile number"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              name="business_email"
              value={formData.business_email}
              onChange={handleChange}
              required
              placeholder="Enter business email"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              placeholder="Enter password"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Confirm Password</Form.Label>
            <Form.Control
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              minLength={8}
              placeholder="Confirm password"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Business Logo</Form.Label>
            <Form.Control
              type="file"
              name="business_logo"
              accept="image/*"
              onChange={handleChange}
              ref={fileInputRef}
              className="mb-2"
              required
            />
            {preview && (
              <div className="mt-2 text-center">
                <Image
                  src={preview}
                  alt="Business Logo Preview"
                  style={{ maxWidth: "200px", maxHeight: "200px" }}
                  className="img-thumbnail"
                />
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="ms-2"
                  onClick={(e) => {
                    e.preventDefault();
                    setPreview(null);
                    setFormData((prev) => ({ ...prev, business_logo: null }));
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                >
                  Remove
                </Button>
              </div>
            )}
            <Form.Text className="text-muted">
              Upload your business logo (JPG, PNG, etc.)
            </Form.Text>
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            className="w-100 mb-3"
            disabled={loading}
          >
            {loading ? <Spinner size="sm" /> : "Create Account"}
          </Button>

          <div className="text-center">
            <span className="text-muted">Already have an account? </span>
            <Link to="/login">Login</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Signup;
