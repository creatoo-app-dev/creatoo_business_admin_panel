"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Card,
  Table,
  Badge,
  Button,
  Spinner,
  Row,
  Col,
} from "react-bootstrap";
import {
  CheckCircle,
  LightningFill,
  ShieldCheck,
  BarChart,
  Download,
  CreditCard2Front,
  Clock,
  Calendar,
  Receipt,
  CalendarPlus,
} from "react-bootstrap-icons";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import { saveAs } from "file-saver";
import subscriptionService from "../api/subscriptionService";
import PlanCard from "../components/PlanCard";
import PlanSelectionModal from "../components/PlanSelectionModal";

// Feature Item Component
const FeatureItem = ({ icon, title, description }) => (
  <div className="d-flex mb-4">
    <div className="flex-shrink-0">
      <div className="bg-primary bg-opacity-10 p-3 rounded-circle text-primary">
        {icon}
      </div>
    </div>
    <div className="ms-4">
      <h5 className="mb-1 fw-bold">{title}</h5>
      <p className="text-muted mb-0">{description}</p>
    </div>
  </div>
);

const SubscriptionStatus = () => {
  const [subscription, setSubscription] = useState(null);
  const [remainingDays, setRemainingDays] = useState(null);
  const [plans, setPlans] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeStatus, setUpgradeStatus] = useState({
    success: null,
    message: "",
  });
  const [downloading, setDownloading] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchSubscriptionData();
    const params = new URLSearchParams(window.location.search);
    if (params.get("from") === "dashboard") {
      navigate("/dashboard", { replace: true });
    }
  }, []);

  useEffect(() => {
    if (subscription?.status === "active") {
      fetchInvoices();
    }
  }, [subscription?.status]);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);

      const [plansRes, subscriptionRes, remainingDaysRes, invoicesRes] =
        await Promise.all([
          subscriptionService.getSubscriptionPlans(),
          subscriptionService.getCurrentSubscription(),
          subscriptionService.getRemainingDays(),
          subscriptionService.getBusinessInvoices(),
        ]);

      // Set plans - only show active plans
      if (plansRes?.plans) {
        const allPlans = Array.isArray(plansRes.plans)
          ? plansRes.plans
          : [plansRes.plans];
        const activePlans = allPlans.filter(
          (plan) => plan.is_active === true || plan.is_active === 1,
        );
        setPlans(activePlans);
      }

      // Set subscription
      if (subscriptionRes?.subscription) {
        setSubscription(subscriptionRes.subscription);
      } else {
        setSubscription(null);
      }

      // Set remaining days
      if (remainingDaysRes?.remainingDays !== undefined) {
        setRemainingDays(remainingDaysRes.remainingDays);
      } else {
        setRemainingDays(null);
      }

      // Set invoices
      if (invoicesRes?.invoices) {
        setInvoices(invoicesRes.invoices);
      } else if (Array.isArray(invoicesRes)) {
        setInvoices(invoicesRes);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      toast.error("Failed to load subscription details");
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoices = async () => {
    try {
      const data = await subscriptionService.getBusinessInvoices();
      setInvoices(data);
    } catch (error) {
      console.error("Error fetching invoices:", error);
    }
  };

  const handlePlanSelect = async (plan) => {
    try {
      setUpgrading(true);
      setUpgradeStatus({ success: null, message: "" });

      const result = await subscriptionService.purchaseSubscription(plan);

      setUpgradeStatus({
        success: true,
        message: result?.message || "Subscription activated successfully!",
      });

      toast.success("Subscription activated successfully!");

      // Close modal and refresh data
      setShowPlanModal(false);

      // Auto refresh the page after successful payment
      window.location.reload();
    } catch (error) {
      console.error("Upgrade error:", error);
      setUpgradeStatus({
        success: false,
        message: error.message || "Payment failed",
      });
      toast.error(error.message || "Payment failed. Please try again.");
    } finally {
      setUpgrading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    if (!amount) return "0";
    const num = parseFloat(amount);
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  };

  const handleDownloadCSV = () => {
    setDownloading(true);
    try {
      const headers = [
        "Invoice",
        "Date",
        "Description",
        "Amount (₹)",
        "Status",
      ];
      const csvRows = [
        headers.join(","),
        ...invoices.map((invoice) => {
          const row = [
            `"${invoice.id}"`,
            `"${formatDate(invoice.createdAt)}"`,
            `"Subscription Payment"`,
            `"${formatCurrency(invoice.amount)}"`,
            `"${invoice.status}"`,
          ];
          return row.join(",");
        }),
      ];

      const csvContent = csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const fileName = `billing_history_${new Date().toISOString().split("T")[0]}.csv`;

      saveAs(blob, fileName);
      toast.success("Downloaded successfully");
    } catch (error) {
      console.error("Error generating CSV:", error);
      toast.error("Failed to download");
    } finally {
      setDownloading(false);
    }
  };

  // Sort plans by price (low to high) and determine which is most popular (highest price)
  const sortedPlans = [...plans].sort(
    (a, b) => parseFloat(a.price) - parseFloat(b.price),
  );

  // Most popular is the one with highest price (last in sorted array)
  const getPopularPlanIndex = () => {
    if (!sortedPlans || sortedPlans.length === 0) return -1;
    return sortedPlans.length - 1; // Last item (highest price)
  };

  const popularIndex = getPopularPlanIndex();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const isActive = subscription?.status === "active";

  return (
    <div className="subscription-status-page bg-light pb-5 ps-4">
      {/* Hero Header Section */}
      <div
        className="text-white py-5 mb-5 position-relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #4e73df 0%, #224abe 100%)",
          marginBottom: "-40px",
          borderRadius: "0 0 50px 50px",
          boxShadow: "0 10px 30px rgba(78, 115, 223, 0.3)",
        }}
      >
        {/* Decorative Circles */}
        <div
          style={{
            position: "absolute",
            top: "-50px",
            right: "-50px",
            width: "200px",
            height: "200px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.1)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "-30px",
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.1)",
          }}
        />

        <Container className="text-center pb-5 position-relative">
          <div className="d-flex justify-content-center mb-3">
            <Badge
              bg="white"
              text="primary"
              className="px-3 py-2 fw-normal rounded-pill shadow-sm d-flex align-items-center gap-2"
            >
              {isActive ? (
                <CheckCircle size={14} />
              ) : (
                <LightningFill size={14} />
              )}
              <span>
                {isActive ? "Active Membership" : "Premium Subscription"}
              </span>
            </Badge>
          </div>

          <h1 className="display-4 fw-bold mb-3">
            {isActive
              ? "Your Business is Premium!"
              : "Choose the Plan That's Right for You"}
          </h1>
          <p
            className="lead mb-4 opacity-75 mx-auto"
            style={{ maxWidth: "600px" }}
          >
            {isActive
              ? `Enjoy exclusive access to all premium features. Your plan expires in ${remainingDays !== null ? remainingDays + " days" : "some time"}.`
              : "Unlock unlimited customers, advanced analytics, and priority support to scale faster."}
          </p>
        </Container>
      </div>

      {/* Main Content */}
      <Container style={{ marginTop: "-60px" }}>
        <Row className="justify-content-center">
          <Col lg={10}>
            {/* ACTIVE SUBSCRIPTION - Show Details */}
            {isActive && (
              <Card className="border-0 shadow-lg overflow-hidden mb-5">
                <Row className="g-0">
                  <Col
                    md={5}
                    className="bg-light p-4 d-flex flex-column border-end position-relative"
                  >
                    <div className="mb-4 text-center text-md-start">
                      <h3 className="h4 mb-3 fw-bold text-primary">
                        Subscription Active
                      </h3>
                      <div className="d-flex align-items-baseline justify-content-center justify-content-md-start mb-3">
                        <span className="display-4 fw-bold text-dark">
                          ₹{formatCurrency(subscription.price)}
                        </span>
                        <span className="ms-2 text-muted">
                          / {subscription.duration} days
                        </span>
                      </div>
                      {/* Buy New Subscription button - commented out for now
                      <div className="d-grid gap-2">
                        <Button
                          variant="primary"
                          size="lg"
                          className="mb-4 shadow-sm w-100 d-flex align-items-center justify-content-center gap-2"
                          onClick={() => setShowPlanModal(true)}
                          disabled={upgrading}
                          style={{
                            background: "linear-gradient(135deg, #4e73df 0%, #224abe 100%)",
                            border: "none",
                          }}
                        >
                          {upgrading ? (
                            <>
                              <Spinner size="sm" animation="border" className="me-2" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CalendarPlus size={20} />
                              Buy New Subscription
                            </>
                          )}
                        </Button>
                      </div>
                      */}
                      {/* Plan Features - show active plan description */}
                      {plans.find((p) => p.id === subscription.plan_id)
                        ?.description && (
                        <div className="border-top pt-4">
                          <h6 className="text-uppercase text-muted small mb-3 fw-bold">
                            Plan Features
                          </h6>
                          <ul className="list-unstyled mb-0">
                            {(
                              plans.find((p) => p.id === subscription.plan_id)
                                ?.description || ""
                            )
                              .split(/\r?\n/)
                              .filter((line) => line.trim() !== "")
                              .map((line, index) => (
                                <li
                                  key={index}
                                  className="mb-2 d-flex align-items-start"
                                >
                                  <CheckCircle
                                    className="text-success me-2 flex-shrink-0 mt-1"
                                    size={16}
                                  />
                                  <span>{line}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </Col>

                  <Col md={7}>
                    <Card.Body className="p-4 h-100">
                      <h3 className="h4 mb-4 fw-bold">Subscription Details</h3>

                      <div className="mb-4">
                        <h5 className="text-muted mb-1 small text-uppercase">
                          Status
                        </h5>
                        <Badge
                          bg={
                            subscription.status === "active"
                              ? "success"
                              : "secondary"
                          }
                          className="px-3 py-2 text-capitalize"
                        >
                          {subscription.status}
                        </Badge>
                      </div>

                      <Row className="g-4">
                        <Col sm={6}>
                          <h5 className="text-muted mb-1 small text-uppercase">
                            Price
                          </h5>
                          <p className="h6 fw-bold">
                            ₹{formatCurrency(subscription.price)}
                          </p>
                        </Col>
                        <Col sm={6}>
                          <h5 className="text-muted mb-1 small text-uppercase">
                            Duration
                          </h5>
                          <p className="h6 fw-bold">
                            {subscription.duration} Days
                          </p>
                        </Col>
                        <Col sm={6}>
                          <h5 className="text-muted mb-1 small text-uppercase">
                            Start Date
                          </h5>
                          <p className="h6 fw-bold">
                            {formatDate(subscription.start_date)}
                          </p>
                        </Col>
                        <Col sm={6}>
                          <h5 className="text-muted mb-1 small text-uppercase">
                            End Date
                          </h5>
                          <p className="h6 fw-bold text-danger">
                            {formatDate(subscription.end_date)}
                          </p>
                        </Col>
                        <Col sm={6}>
                          <h5 className="text-muted mb-1 small text-uppercase">
                            Payment Method
                          </h5>
                          <p className="h6 fw-bold text-capitalize">
                            {subscription.payment_method || "N/A"}
                          </p>
                        </Col>
                        <Col sm={6}>
                          <h5 className="text-muted mb-1 small text-uppercase">
                            Transaction ID
                          </h5>
                          <p className="h6 fw-bold font-monospace small">
                            {subscription.transaction_id || "N/A"}
                          </p>
                        </Col>
                        {remainingDays !== null && (
                          <Col sm={12}>
                            <div className="p-3 rounded bg-light border d-flex align-items-center">
                              <Clock className="text-primary me-3" size={24} />
                              <div>
                                <h6 className="mb-0 fw-bold text-primary">
                                  {remainingDays} Days Remaining
                                </h6>
                                <small className="text-muted">
                                  Your plan will expire on{" "}
                                  {formatDate(subscription.end_date)}
                                </small>
                              </div>
                            </div>
                          </Col>
                        )}
                      </Row>
                    </Card.Body>
                  </Col>
                </Row>
              </Card>
            )}

            {/* INACTIVE SUBSCRIPTION - Show All Plans */}
            {!isActive && (
              <Card className="border-0 shadow-lg mb-5 p-4">
                <div className="mb-4 text-center">
                  <h3 className="h4 fw-bold mb-2">
                    Select Your Subscription Plan
                  </h3>
                  <p className="text-muted">
                    Choose the plan that works best for your business
                  </p>
                </div>

                {plans.length === 0 ? (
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
                          loading={upgrading}
                          isPopular={index === popularIndex}
                        />
                      </Col>
                    ))}
                  </Row>
                )}
              </Card>
            )}

            {/* Feature Items */}
            <Row className="mt-4 g-4">
              <Col md={4}>
                <FeatureItem
                  icon={<LightningFill size={24} />}
                  title="Lightning Fast"
                  description="Optimized performance for your business operations"
                />
              </Col>
              <Col md={4}>
                <FeatureItem
                  icon={<ShieldCheck size={24} />}
                  title="Secure & Private"
                  description="Enterprise-grade security for your customer data"
                />
              </Col>
              <Col md={4}>
                <FeatureItem
                  icon={<BarChart size={24} />}
                  title="Advanced Analytics"
                  description="Deep insights into customer behavior and trends"
                />
              </Col>
            </Row>

            {/* Billing History */}
            {invoices.length > 0 && (
              <Card className="mt-5 border-0 shadow-lg overflow-hidden">
                <Card.Header className="bg-white py-4 border-bottom-0">
                  <div className="d-flex justify-content-between align-items-center w-100">
                    <div className="d-flex align-items-center gap-3">
                      <div className="p-3 rounded-circle bg-light text-primary">
                        <Receipt size={24} />
                      </div>
                      <div>
                        <h5 className="mb-0 fw-bold text-dark">
                          Billing & Invoices
                        </h5>
                        <small className="text-muted">
                          Track all your subscription payments
                        </small>
                      </div>
                    </div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={handleDownloadCSV}
                      disabled={downloading}
                      className="d-flex align-items-center gap-2 rounded-pill px-3"
                    >
                      <Download size={16} />
                      {downloading ? "Exporting..." : "Export CSV"}
                    </Button>
                  </div>
                </Card.Header>
                <div
                  className="table-responsive"
                  style={{ maxHeight: "500px", overflowY: "auto" }}
                >
                  <Table
                    className="align-middle mb-0"
                    hover
                    style={{ minWidth: "800px" }}
                  >
                    <thead className="bg-light">
                      <tr>
                        <th className="py-3 ps-4 border-0 text-uppercase text-muted small fw-bold">
                          Invoice ID
                        </th>
                        <th className="py-3 border-0 text-uppercase text-muted small fw-bold">
                          Date
                        </th>
                        <th className="py-3 border-0 text-uppercase text-muted small fw-bold">
                          Amount
                        </th>
                        <th className="py-3 border-0 text-uppercase text-muted small fw-bold">
                          Method
                        </th>
                        <th className="py-3 border-0 text-uppercase text-muted small fw-bold text-center">
                          Status
                        </th>
                        <th className="py-3 border-0 text-uppercase text-muted small fw-bold text-end pe-4">
                          Transaction ID
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((invoice) => (
                        <tr key={invoice.id} style={{ transition: "all 0.2s" }}>
                          <td className="ps-4 py-3">
                            <span className="fw-bold text-dark">
                              {invoice.id}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="d-flex align-items-center text-muted">
                              <Calendar size={14} className="me-2" />
                              {formatDate(invoice.createdAt)}
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="fw-bold text-success">
                              ₹{formatCurrency(invoice.amount)}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="text-capitalize badge bg-light text-dark border">
                              <CreditCard2Front size={12} className="me-1" />
                              {invoice.payment_method || "Online"}
                            </span>
                          </td>
                          <td className="text-center py-3">
                            <Badge
                              bg={
                                invoice.status === "paid"
                                  ? "success"
                                  : invoice.status === "pending"
                                    ? "warning"
                                    : "danger"
                              }
                              className="text-uppercase px-2 py-1 shadow-sm"
                              style={
                                invoice.status === "paid"
                                  ? {
                                      background:
                                        "linear-gradient(135deg, #1cc88a 0%, #13855c 100%)",
                                    }
                                  : {}
                              }
                            >
                              {invoice.status}
                            </Badge>
                          </td>
                          <td className="text-end pe-4 py-3">
                            <span className="font-monospace text-muted small bg-light px-2 py-1 rounded">
                              {invoice.transaction_id ||
                                invoice.razorpay_order_id ||
                                "N/A"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card>
            )}
          </Col>
        </Row>
      </Container>

      {/* Plan Selection Modal */}
      <PlanSelectionModal
        show={showPlanModal}
        onHide={() => setShowPlanModal(false)}
        plans={plans}
        onSelectPlan={handlePlanSelect}
        loading={upgrading}
      />
    </div>
  );
};

export default SubscriptionStatus;
