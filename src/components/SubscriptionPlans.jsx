import React, { useState, useEffect } from "react";
import { Card, Button, Spinner, Alert, Row, Col, Badge } from "react-bootstrap";
import {
  CheckCircle,
  XCircle,
  LightningFill,
  ShieldCheck,
  Clock,
} from "react-bootstrap-icons";
import subscriptionService from "../api/subscriptionService";
import { toast } from "react-toastify";

const PlanCard = ({ plan, isCurrentPlan, onSubscribe, loading }) => {
  const features = [
    { name: "Duration", value: `${plan.duration} ${plan.duration_unit}` },
    { name: "Price", value: `₹${plan.price}` },
    { name: "Visits", value: plan.visits_limit || "Unlimited" },
    { name: "Support", value: plan.priority_support ? "Priority" : "Standard" },
    { name: "Analytics", value: plan.analytics ? "Advanced" : "Basic" },
  ];

  return (
    <Card
      className={`h-100 border-0 shadow-sm ${isCurrentPlan ? "border-primary border-2" : ""}`}
    >
      <Card.Body className="d-flex flex-column">
        <div className="text-center mb-4">
          {isCurrentPlan && (
            <Badge bg="success" className="mb-2">
              Current Plan
            </Badge>
          )}
          <h3 className="mb-1">{plan.name}</h3>
          <div className="d-flex justify-content-center align-baseline my-3">
            <span className="h1 mb-0">₹{plan.price}</span>
            <span className="text-muted">/{plan.duration_unit}</span>
          </div>
          <p className="text-muted">{plan.description}</p>
        </div>

        <div className="mb-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="d-flex justify-content-between py-2 border-bottom"
            >
              <span className="text-muted">{feature.name}</span>
              <span className="fw-medium">{feature.value}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto pt-3">
          <Button
            variant={isCurrentPlan ? "outline-primary" : "primary"}
            className="w-100"
            onClick={() => onSubscribe(plan)}
            disabled={loading || isCurrentPlan}
          >
            {loading ? (
              <Spinner
                as="span"
                size="sm"
                animation="border"
                role="status"
                className="me-2"
              />
            ) : isCurrentPlan ? (
              "Current Plan"
            ) : (
              "Choose Plan"
            )}
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

const SubscriptionPlans = ({ onPlanSelect }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPlan, setCurrentPlan] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [plansData, currentPlanData] = await Promise.all([
          subscriptionService.getSubscriptionPlans(),
          subscriptionService.getCurrentSubscription(),
        ]);

        // Filter to only show active plans
        const allPlans = Array.isArray(plansData?.plans)
          ? plansData.plans
          : Array.isArray(plansData)
            ? plansData
            : [];
        const activePlans = allPlans.filter(
          (plan) => plan.is_active === true || plan.is_active === 1,
        );
        setPlans(activePlans);
        setCurrentPlan(currentPlanData);
      } catch (error) {
        console.error("Error fetching subscription data:", error);
        setError("Failed to load subscription plans. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubscribe = async (plan) => {
    if (onPlanSelect) {
      onPlanSelect(plan);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading subscription plans...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
        <Button
          variant="outline-danger"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </Alert>
    );
  }

  if (plans.length === 0) {
    return (
      <Alert variant="info">
        No subscription plans available at the moment. Please check back later.
      </Alert>
    );
  }

  return (
    <Row className="g-4">
      {plans.map((plan) => (
        <Col key={plan.id} lg={4} md={6}>
          <PlanCard
            plan={plan}
            isCurrentPlan={currentPlan?.plan_id === plan.id}
            onSubscribe={handleSubscribe}
            loading={loading}
          />
        </Col>
      ))}
    </Row>
  );
};

export default SubscriptionPlans;
