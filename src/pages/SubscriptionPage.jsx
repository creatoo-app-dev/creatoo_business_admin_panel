import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Spinner,
  Alert,
  Button,
} from "react-bootstrap";
import { ArrowLeft, CheckCircle, XCircle } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import SubscriptionPlans from "../components/SubscriptionPlans";
import subscriptionService from "../api/subscriptionService";
import { toast } from "react-toastify";
import "./SubscriptionPage.css";

const SubscriptionPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [remainingDays, setRemainingDays] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const navigate = useNavigate();

  // Load subscription data
  useEffect(() => {
    const loadSubscriptionData = async () => {
      try {
        setLoading(true);
        const [subscription, days] = await Promise.all([
          subscriptionService.getCurrentSubscription(),
          subscriptionService.getRemainingDays(),
        ]);

        setCurrentPlan(subscription);
        setRemainingDays(days);
      } catch (error) {
        console.error("Error loading subscription data:", error);
        setError("Failed to load subscription information");
      } finally {
        setLoading(false);
      }
    };

    loadSubscriptionData();
  }, []);

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpay = () => {
      return new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => {
          resolve(window.Razorpay);
        };
        script.onerror = () => {
          throw new Error("Razorpay SDK failed to load");
        };
        document.body.appendChild(script);
      });
    };

    loadRazorpay().catch((error) => {
      console.error("Error loading Razorpay:", error);
      setError("Failed to load payment processor. Please refresh the page.");
    });
  }, []);

  const handlePlanSelect = async (plan) => {
    try {
      setPaymentProcessing(true);
      setSelectedPlan(plan);

      // Process subscription - pass complete plan object
      await subscriptionService.purchaseSubscription(plan);

      // Show success message
      toast.success("Subscription updated successfully!");

      // Auto refresh the page after successful payment
      window.location.reload();
    } catch (error) {
      console.error("Subscription error:", error);
      toast.error(
        error.message || "Failed to process subscription. Please try again.",
      );
    } finally {
      setPaymentProcessing(false);
    }
  };

  const renderCurrentPlan = () => {
    if (loading) {
      return (
        <div className="text-center py-3">
          <Spinner animation="border" size="sm" className="me-2" />
          Loading subscription details...
        </div>
      );
    }

    if (!currentPlan) {
      return (
        <Alert variant="warning" className="mb-0">
          <div className="d-flex align-items-center">
            <XCircle className="me-2" />
            <span>You don't have an active subscription.</span>
          </div>
        </Alert>
      );
    }

    return (
      <Card className="mb-4">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h4 className="mb-1">{currentPlan.plan_name}</h4>
              <p className="text-muted mb-2">
                {currentPlan.status === "active" ? (
                  <>
                    <span className="text-success">Active</span>
                    {remainingDays?.endDate && (
                      <span>
                        {" "}
                        • Expires in {remainingDays.remainingDays} days
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-danger">Inactive</span>
                )}
              </p>
              <p className="mb-0">
                <strong>Price:</strong> ₹{currentPlan.amount} /{" "}
                {currentPlan.billing_cycle}
              </p>
            </div>
            <Badge
              bg={currentPlan.status === "active" ? "success" : "secondary"}
              className="fs-6"
            >
              {currentPlan.status === "active" ? "Active" : "Inactive"}
            </Badge>
          </div>
        </Card.Body>
      </Card>
    );
  };

  return (
    <Container className="pb-4">
      <Button
        variant="link"
        onClick={() => navigate(-1)}
        className="mb-4 d-flex align-items-center px-0"
      >
        <ArrowLeft className="me-2" /> Back to Dashboard
      </Button>

      <h2 className="mb-4">Business Subscription</h2>

      <Row className="mb-5">
        <Col lg={8}>
          <h4 className="mb-3">Current Plan</h4>
          {renderCurrentPlan()}

          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="mb-0">Available Plans</h4>
            <small className="text-muted">
              Select a plan to get started or upgrade
            </small>
          </div>

          <SubscriptionPlans
            onPlanSelect={handlePlanSelect}
            currentPlanId={currentPlan?.plan_id}
          />
        </Col>

        <Col lg={4}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <h5 className="mb-3">Subscription Benefits</h5>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <CheckCircle className="text-success me-2" />
                  Access to all features
                </li>
                <li className="mb-2">
                  <CheckCircle className="text-success me-2" />
                  Priority customer support
                </li>
                <li className="mb-2">
                  <CheckCircle className="text-success me-2" />
                  Advanced analytics
                </li>
                <li className="mb-2">
                  <CheckCircle className="text-success me-2" />
                  No setup fees
                </li>
                <li className="mb-2">
                  <CheckCircle className="text-success me-2" />
                  Cancel anytime
                </li>
              </ul>

              <div className="mt-4 p-3 bg-light rounded">
                <h6>Need help?</h6>
                <p className="small mb-0">
                  Contact our support team for any questions about our plans or
                  features.
                </p>
                <Button variant="outline-primary" size="sm" className="mt-2">
                  Contact Support
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {paymentProcessing && (
        <div className="payment-processing-overlay">
          <div className="payment-processing-content">
            <Spinner animation="border" variant="primary" className="me-2" />
            <span>Processing your payment...</span>
          </div>
        </div>
      )}
    </Container>
  );
};

export default SubscriptionPage;
