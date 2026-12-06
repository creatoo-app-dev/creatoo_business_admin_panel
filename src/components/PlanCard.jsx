import React from "react";
import { Card, Button, Badge } from "react-bootstrap";
import { CheckCircleFill } from "react-bootstrap-icons";
import "./PlanCard.css";

const PlanCard = ({
  plan,
  onSelect,
  loading,
  isPopular = false,
  isSelected = false,
}) => {
  const formatCurrency = (amount) => {
    if (!amount) return "0";
    const num = parseFloat(amount);
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  };

  const getPlanDuration = (duration) => {
    if (!duration) return "Custom";
    const days = parseInt(duration);
    if (days === 30) return "1 Month";
    if (days === 90) return "3 Months";
    if (days === 180) return "6 Months";
    if (days === 365) return "1 Year";
    return `${days} Days`;
  };

  const getMonthlyPrice = (price, duration) => {
    const totalPrice = parseFloat(price);
    const days = parseInt(duration);
    const months = days / 30;
    return formatCurrency(totalPrice / months);
  };

  return (
    <Card
      className={`plan-card h-100 ${isSelected ? "plan-card-selected" : ""} ${isPopular ? "plan-card-popular" : ""}`}
      style={{
        transition: "all 0.3s ease",
        cursor: "pointer",
        position: "relative",
      }}
    >
      {isPopular && (
        <div className="popular-badge">
          <Badge bg="warning" text="dark" className="px-3 py-2 fw-bold">
            Most Popular
          </Badge>
        </div>
      )}

      <Card.Body className="d-flex flex-column p-4">
        {/* Plan Duration */}
        <div className="text-center mb-3">
          <h5
            className="fw-bold mb-2"
            style={{ color: isPopular ? "#f6c23e" : "#4e73df" }}
          >
            {getPlanDuration(plan.duration_days)}
          </h5>
          <div className="plan-duration-badge">
            <Badge bg="light" text="dark" className="px-3 py-1">
              {plan.duration_days} Days
            </Badge>
          </div>
        </div>

        {/* Pricing */}
        <div className="text-center mb-4">
          <div className="d-flex align-items-baseline justify-content-center">
            <span className="display-5 fw-bold text-dark">
              ₹{formatCurrency(plan.price)}
            </span>
          </div>
        </div>

        {/* Plan Name */}
        {plan.name && (
          <div className="text-center mb-3">
            <h6 className="fw-semibold text-primary">{plan.name}</h6>
          </div>
        )}

        {/* Features */}
        <div className="flex-grow-1 mb-4">
          {plan.description && (
            <div className="plan-features">
              {plan.description
                .split(/\r?\n/)
                .filter((line) => line.trim())
                .map((feature, index) => (
                  <div key={index} className="d-flex align-items-start mb-2">
                    <CheckCircleFill
                      className="text-success me-2 flex-shrink-0 mt-1"
                      size={14}
                    />
                    <span className="small">{feature}</span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Select Button */}
        <Button
          variant={isPopular ? "warning" : "primary"}
          className="w-100 py-2 fw-semibold"
          onClick={() => onSelect(plan)}
          disabled={loading}
          style={{
            background: isPopular
              ? "linear-gradient(135deg, #f6c23e 0%, #dda20a 100%)"
              : "linear-gradient(135deg, #4e73df 0%, #224abe 100%)",
            border: "none",
            transition: "transform 0.2s ease",
          }}
        >
          {loading ? "Processing..." : "Select Plan"}
        </Button>
      </Card.Body>
    </Card>
  );
};

export default PlanCard;
