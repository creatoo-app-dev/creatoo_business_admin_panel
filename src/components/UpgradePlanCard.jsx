import React from "react";
import { Button, Spinner, Alert } from "react-bootstrap";
import { CheckCircle, Check2Circle } from "react-bootstrap-icons";

const UpgradePlanCard = ({ onUpgrade, plan, loading, status }) => {
  const price = plan ? parseFloat(plan.price || 0).toFixed(2) : "0.00";
  const title = plan?.name || "Premium Plan";

  const isSuccess = status?.success === true;
  const isError = status?.success === false;

  return (
    <div className="col-md-5 bg-light p-4 d-flex flex-column">
      <div className="mb-4">
        <h3 className="h4 mb-3">{title}</h3>
        <div className="d-flex align-items-baseline mb-3">
          <span className="display-4 fw-bold text-primary">₹{price}</span>
          <span className="ms-2 text-muted">per 30 days</span>
        </div>
        <p className="text-muted mb-4">Updated description</p>

        <div className="d-grid gap-2">
          {isError && (
            <Alert variant="danger" className="mb-3">
              {status.message}
            </Alert>
          )}

          <Button
            variant="primary"
            size="lg"
            className="mb-4"
            onClick={onUpgrade}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Processing...
              </>
            ) : isSuccess ? (
              <>
                <Check2Circle className="me-2" /> Success!
              </>
            ) : (
              "Subscribe Now"
            )}
          </Button>

          {isSuccess && (
            <Alert variant="success" className="mb-3">
              {status.message || "Subscription successful!"}
            </Alert>
          )}
        </div>

        <div className="border-top pt-4">
          <h6 className="text-uppercase text-muted small mb-3">
            Plan Features
          </h6>
          <ul className="list-unstyled mb-0">
            <li className="mb-2 d-flex align-items-center">
              <CheckCircle className="text-success me-2" size={20} />
              <span>Full access to all features</span>
            </li>
            <li className="mb-2 d-flex align-items-center">
              <CheckCircle className="text-success me-2" size={20} />
              <span>30-day subscription</span>
            </li>
            <li className="mb-2 d-flex align-items-center">
              <CheckCircle className="text-success me-2" size={20} />
              <span>24/7 customer support</span>
            </li>
            <li className="mb-2 d-flex align-items-center">
              <CheckCircle className="text-success me-2" size={20} />
              <span>Regular updates</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UpgradePlanCard;
