import React from "react";
import { Modal, Row, Col, Button } from "react-bootstrap";
import { X } from "react-bootstrap-icons";
import PlanCard from "./PlanCard";
import "./PlanSelectionModal.css";

const PlanSelectionModal = ({ show, onHide, plans, onSelectPlan, loading }) => {
  const handlePlanSelect = (plan) => {
    onSelectPlan(plan);
    // Modal will close after successful purchase
  };

  // Sort plans by price (low to high)
  const sortedPlans = plans
    ? [...plans].sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
    : [];

  // Determine which plan is most popular (middle plan or the one with most features)
  const getPopularPlanIndex = () => {
    if (!sortedPlans || sortedPlans.length === 0) return -1;
    return sortedPlans.length - 1; // Last item (highest price after sorting)
  };

  const popularIndex = getPopularPlanIndex();

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="plan-selection-modal"
    >
      <Modal.Header className="border-0 pb-0">
        <div className="w-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="mb-0 fw-bold">Choose Your Plan</h3>
            <Button
              variant="light"
              className="rounded-circle p-2"
              onClick={onHide}
              style={{ width: "40px", height: "40px" }}
            >
              <X size={20} />
            </Button>
          </div>
          <p className="text-muted mb-0">
            Select the plan that best fits your business needs
          </p>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        {!sortedPlans || sortedPlans.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted">
              No subscription plans available at the moment.
            </p>
          </div>
        ) : (
          <Row className="g-4 justify-content-center">
            {sortedPlans.map((plan, index) => (
              <Col
                key={plan.id || index}
                xs={12}
                sm={6}
                lg={sortedPlans.length > 2 ? 3 : 4}
              >
                <PlanCard
                  plan={plan}
                  onSelect={handlePlanSelect}
                  loading={loading}
                  isPopular={index === popularIndex}
                />
              </Col>
            ))}
          </Row>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default PlanSelectionModal;
