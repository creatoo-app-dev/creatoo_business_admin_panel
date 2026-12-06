"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import CityAreaSelector from "../components/CityAreaSelector";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Button,
  Form,
  Spinner,
  Alert,
  Modal,
} from "react-bootstrap";
import {
  Building,
  Envelope,
  Telephone,
  GeoAlt,
  Globe,
  Star,
  Clock,
  Image,
  Percent,
  Pencil,
  QrCode,
  CheckCircle,
  Person,
  InfoCircle,
  Shield,
  Scissors,
  Tree,
  CupHot,
  GenderTrans,
  People,
  CreditCard,
  Plus,
  Upload,
  ChevronRight,
  Gear,
} from "react-bootstrap-icons";
import { API_BASE_URL } from "../config/appConfig";
import { compressImage } from "../utils/imageCompressor";

const BASE_URL = API_BASE_URL;

const categoryConfig = {
  salon: {
    icon: Scissors,
    label: "Salon",
    color: "#667eea",
    bg: "#667eea15",
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  turf: {
    icon: Tree,
    label: "Turf",
    color: "#36b9cc",
    bg: "#36b9cc15",
    gradient: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
  },
  garage: {
    icon: Gear,
    label: "Garage",
    color: "#607D8B",
    bg: "#607D8B15",
    gradient: "linear-gradient(135deg, #607D8B 0%, #455A64 100%)",
  },
  restaurant: {
    icon: CupHot,
    label: "Restaurant",
    color: "#f6c23e",
    bg: "#f6c23e15",
    gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  },
};

const BusinessProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });

  const token = localStorage.getItem("token");
  const businessId =
    localStorage.getItem("businessId") || localStorage.getItem("userId");

  const [profile, setProfile] = useState(null);
  const [category, setCategory] = useState("");

  const [form, setForm] = useState({
    business_name: "",
    business_fullname: "",
    business_email: "",
    business_mobile: "",
    business_address: "",
    business_area: "",
    business_site_url: "",
    map_url: "",
    business_designation: "",
    gst_number: "",
    upi_id: "",
    time_from: "",
    time_to: "",
    pricing_range_text: "",
    set_regular_discount: 0,
    min_order: "",
    set_first_time_discount: "",
    latitude: "",
    longitude: "",
  });

  const [categoryAttrs, setCategoryAttrs] = useState({});
  const [businessImage, setBusinessImage] = useState(null);
  const [businessImages, setBusinessImages] = useState([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [menuCards, setMenuCards] = useState([null, null, null, null, null]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editStep, setEditStep] = useState(1);

  const fileInputRef = useRef(null);
  const [imageUploadTarget, setImageUploadTarget] = useState(null);

  const showAlertMsg = useCallback((type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token || !businessId) return;
      setLoading(true);
      try {
        const res = await fetch(`${BASE_URL}/api/auth/viewProfile`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role_id: 2, id: businessId, callInstaApi: 0 }),
        });
        const data = await res.json();
        if (data.status && data.data) {
          const d = data.data;
          setProfile(d);
          const cat = (d.business_category || "").toLowerCase();
          setCategory(cat);
          setForm({
            business_name: d.business_name || "",
            business_fullname: d.business_fullname || "",
            business_email: d.business_email || "",
            business_mobile: d.business_mobile || "",
            business_address: d.business_address || "",
            business_area: d.business_area || "",
            business_site_url: d.business_site_url || "",
            map_url: d.map_url || "",
            business_designation: d.business_designation || "",
            gst_number: d.gst_number || "",
            upi_id: d.upi_id || "",
            time_from: d.time_from || "",
            time_to: d.time_to || "",
            pricing_range_text: d.pricing_range_text || "",
            set_regular_discount: d.set_regular_discount || 0,
            set_first_time_discount: d.set_first_time_discount ?? "",
            min_order: d.min_order ?? "",
            latitude: d.latitude || "",
            longitude: d.longitude || "",
          });
          setCategoryAttrs(d.category_attributes || {});
          setBusinessImage(d.business_image || null);
          setBusinessImages([
            d.business_image_1 || null,
            d.business_image_2 || null,
            d.business_image_3 || null,
            d.business_image_4 || null,
            d.business_image_5 || null,
          ]);
          setMenuCards([
            d.menu_card_1 || null,
            d.menu_card_2 || null,
            d.menu_card_3 || null,
            d.menu_card_4 || null,
            d.menu_card_5 || null,
          ]);
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        showAlertMsg("danger", "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token, businessId]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (imageUploadTarget === "main") setBusinessImage(file);
    else if (imageUploadTarget?.startsWith("business_")) {
      const idx = parseInt(imageUploadTarget.split("_")[1]);
      const updated = [...businessImages];
      updated[idx] = file;
      setBusinessImages(updated);
    } else if (imageUploadTarget?.startsWith("menu_")) {
      const idx = parseInt(imageUploadTarget.split("_")[1]);
      const updated = [...menuCards];
      updated[idx] = file;
      setMenuCards(updated);
    }
  };

  const openImagePicker = (target) => {
    setImageUploadTarget(target);
    fileInputRef.current?.click();
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("id", businessId);
      fd.append("role_id", "2");
      fd.append("business_name", form.business_name);
      fd.append("business_fullname", form.business_fullname);
      fd.append("business_mobile", form.business_mobile);
      fd.append("business_email", form.business_email);
      fd.append("business_area", form.business_area);
      fd.append("business_address", form.business_address);
      fd.append("business_site_url", form.business_site_url);
      fd.append("map_url", form.map_url);
      fd.append("business_designation", form.business_designation);
      fd.append("gst_number", form.gst_number);
      fd.append("upi_id", form.upi_id);
      fd.append(
        "min_order",
        form.min_order !== undefined && form.min_order !== null
          ? String(form.min_order)
          : "",
      );
      fd.append("business_category", category);
      fd.append("category_attributes", JSON.stringify(categoryAttrs));
      fd.append("latitude", form.latitude);
      fd.append("longitude", form.longitude);
      if (businessImage instanceof File) {
        const compressed = await compressImage(businessImage);
        fd.append("business_image", compressed);
      } else if (businessImage === null) {
        fd.append("delete_business_image", "1");
      }

      const res = await fetch(`${BASE_URL}/api/auth/editBusinessProfile`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (data.status) {
        const descFd = new FormData();
        descFd.append("business_id", String(businessId));
        descFd.append("token", token);
        descFd.append("time_from", form.time_from);
        descFd.append("time_to", form.time_to);
        descFd.append("pricing_range_text", form.pricing_range_text);

        for (let i = 0; i < businessImages.length; i++) {
          const img = businessImages[i];
          if (img instanceof File) {
            const compressed = await compressImage(img);
            descFd.append(`business_image_${i + 1}`, compressed);
          } else if (img === null) {
            descFd.append(`delete_business_image_${i + 1}`, "1");
          }
        }

        for (let i = 0; i < menuCards.length; i++) {
          const img = menuCards[i];
          if (img instanceof File) {
            const compressed = await compressImage(img);
            descFd.append(`menu_card_${i + 1}`, compressed);
          } else if (img === null) {
            descFd.append(`delete_menu_card_${i + 1}`, "1");
          }
        }

        await fetch(`${BASE_URL}/api/business/businessDescription`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: descFd,
        }).catch(() => {});

        await fetch(`${BASE_URL}/api/business/setDiscount`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            business_id: Number(businessId),
            set_regular_discount: Number(form.set_regular_discount),
            set_first_time_discount: Number(form.set_first_time_discount),
            min_order:
              form.min_order !== undefined &&
              form.min_order !== null &&
              form.min_order !== ""
                ? Number(form.min_order)
                : null,
            platform_fee_rupees: 0,
            gateway_charges: 0,
            reverse_gateway_charges: 0,
          }),
        }).catch(() => {});

        showAlertMsg("success", "Profile saved successfully!");
        setShowEditModal(false);
        const refresh = await fetch(`${BASE_URL}/api/auth/viewProfile`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role_id: 2, id: businessId, callInstaApi: 0 }),
        });
        const refreshed = await refresh.json();
        if (refreshed.status && refreshed.data) {
          const d = refreshed.data;
          setProfile(d);
          setCategoryAttrs(d.category_attributes || {});
          setBusinessImage(d.business_image || null);
          setBusinessImages([
            d.business_image_1 || null,
            d.business_image_2 || null,
            d.business_image_3 || null,
            d.business_image_4 || null,
            d.business_image_5 || null,
          ]);
          setMenuCards([
            d.menu_card_1 || null,
            d.menu_card_2 || null,
            d.menu_card_3 || null,
            d.menu_card_4 || null,
            d.menu_card_5 || null,
          ]);
        }
      } else showAlertMsg("danger", data.message || "Failed to save");
    } catch (err) {
      showAlertMsg("danger", "Error saving profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container fluid className="px-4 pb-4">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading profile...</p>
        </div>
      </Container>
    );
  }

  const CatIcon = categoryConfig[category]?.icon || Building;
  const catColor = categoryConfig[category]?.color || "#667eea";
  const catGradient =
    categoryConfig[category]?.gradient ||
    "linear-gradient(135deg, #667eea, #764ba2)";

  const imgUrl = (path) =>
    path
      ? `https://creatoos3.blr1.digitaloceanspaces.com/images/${path.replace(/^images\//, "")}`
      : null;

  const getSlotSrc = (img) => {
    if (!img) return null;
    if (typeof img === "string") return imgUrl(img);
    return URL.createObjectURL(img);
  };

  const InfoRow = ({ label, value, icon, href }) => (
    <div
      className="d-flex align-items-start gap-3 py-2 px-0"
      style={{ transition: "background 0.2s" }}
    >
      <div
        className="pt-1 d-flex align-items-center justify-content-center rounded-2"
        style={{
          color: catColor,
          width: 28,
          height: 28,
          background: `${catColor}10`,
          minWidth: 28,
        }}
      >
        {icon}
      </div>
      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        <small
          className="text-muted d-block"
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 0.8,
            textTransform: "uppercase",
          }}
        >
          {label}
        </small>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="fw-medium text-decoration-none"
            style={{ color: catColor, fontSize: 14, wordBreak: "break-all" }}
          >
            {value || (
              <span className="text-muted" style={{ opacity: 0.4 }}>
                Not set
              </span>
            )}
          </a>
        ) : (
          <span
            className="fw-medium"
            style={{ fontSize: 14, color: "#2c3e50" }}
          >
            {value || (
              <span className="text-muted" style={{ opacity: 0.4 }}>
                Not set
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );

  const SectionHeader = ({ icon, title, subtitle }) => (
    <div
      className="d-flex align-items-center gap-3 mb-3 pb-2"
      style={{ borderBottom: "1px solid #f0f0f0" }}
    >
      <div
        className="p-2 rounded-3 d-flex align-items-center justify-content-center"
        style={{
          background: `${catColor}12`,
          color: catColor,
          width: 38,
          height: 38,
        }}
      >
        {icon}
      </div>
      <div>
        <h6 className="mb-0 fw-bold" style={{ fontSize: 15 }}>
          {title}
        </h6>
        {subtitle && (
          <small className="text-muted" style={{ fontSize: 12 }}>
            {subtitle}
          </small>
        )}
      </div>
    </div>
  );

  const PhotoSlot = ({ src, label, onClick, onRemove, size = "sm" }) => {
    const dim = size === "sm" ? "100%" : "100%";
    return (
      <div
        className="rounded-3 d-flex align-items-center justify-content-center overflow-hidden position-relative"
        style={{
          aspectRatio: "1",
          background: "#f8f9fc",
          cursor: "pointer",
          border: "2px dashed #e3e6f0",
          transition: "border-color 0.2s, transform 0.2s",
        }}
        onClick={onClick}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = catColor;
          e.currentTarget.style.transform = "scale(1.03)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "#e3e6f0";
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        {src ? (
          <>
            <img
              src={src}
              alt=""
              className="w-100 h-100"
              style={{ objectFit: "cover" }}
            />
            {onRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
                className="position-absolute border-0 rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  top: 5,
                  right: 5,
                  width: 20,
                  height: 20,
                  background: "rgba(220, 53, 69, 0.9)",
                  color: "white",
                  fontSize: 10,
                  padding: 0,
                  zIndex: 10,
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            )}
          </>
        ) : (
          <div className="text-center">
            <Plus
              size={size === "sm" ? 18 : 22}
              className="text-muted opacity-40 d-block mx-auto"
            />
            {label && (
              <small
                className="text-muted d-block mt-1"
                style={{ fontSize: 9, opacity: 0.6 }}
              >
                {label}
              </small>
            )}
          </div>
        )}
      </div>
    );
  };

  const openEditModalWithData = (step = 1) => {
    setEditStep(step);
    setBusinessImage(profile.business_image || null);
    setBusinessImages([
      profile.business_image_1 || null,
      profile.business_image_2 || null,
      profile.business_image_3 || null,
      profile.business_image_4 || null,
      profile.business_image_5 || null,
    ]);
    setMenuCards([
      profile.menu_card_1 || null,
      profile.menu_card_2 || null,
      profile.menu_card_3 || null,
      profile.menu_card_4 || null,
      profile.menu_card_5 || null,
    ]);
    setShowEditModal(true);
  };

  return (
    <Container fluid className="px-4 pb-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="d-none"
        onChange={handleImageSelect}
      />

      {alert.show && (
        <Alert
          variant={alert.type}
          dismissible
          onClose={() => setAlert({ show: false })}
          className="border-0 shadow-sm rounded-3"
        >
          {alert.message}
        </Alert>
      )}

      {!profile ? (
        <div className="text-center py-5">
          <div className="mb-3 d-flex justify-content-center">
            <div
              className="p-4 rounded-circle"
              style={{ background: `${catColor}15` }}
            >
              <Building size={40} style={{ color: catColor }} />
            </div>
          </div>
          <h5 className="fw-bold" style={{ color: "#2c3e50" }}>
            No Profile Data
          </h5>
          <p className="text-muted small">
            Unable to load your business profile.
          </p>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1 fw-bold" style={{ color: "#2c3e50" }}>
                Business Profile
              </h2>
              <p className="text-muted mb-0 small">
                View and manage your business information
              </p>
            </div>
            <Button
              className="rounded-pill px-4 d-flex align-items-center gap-2 shadow-sm border-0"
              style={{ background: catGradient }}
              onClick={() => openEditModalWithData(1)}
            >
              <Pencil size={15} /> Edit Profile
            </Button>
          </div>

          <Row className="g-4">
            <Col lg={4}>
              <Card
                className="border-0 shadow-sm text-center"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 110,
                    background: catGradient,
                    opacity: 0.85,
                  }}
                />
                <Card.Body className="px-4 pb-4" style={{ marginTop: -60 }}>
                  <div
                    className="rounded-circle mx-auto d-flex align-items-center justify-content-center overflow-hidden position-relative"
                    style={{
                      width: 110,
                      height: 110,
                      border: "4px solid white",
                      background: "#fff",
                      cursor: "pointer",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                    }}
                    onClick={() => openEditModalWithData(1)}
                  >
                    {profile.business_image ? (
                      <img
                        src={imgUrl(profile.business_image)}
                        alt=""
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <Building
                        size={40}
                        style={{ color: catColor, opacity: 0.6 }}
                      />
                    )}
                    <div
                      className="position-absolute bottom-0 end-0 p-1 rounded-circle"
                      style={{
                        background: catGradient,
                        transform: "translate(2px, 2px)",
                      }}
                    >
                      <Pencil size={10} className="text-white" />
                    </div>
                  </div>
                  <h5
                    className="fw-bold mt-3 mb-1"
                    style={{ color: "#2c3e50" }}
                  >
                    {profile.business_name || "Business Name"}
                  </h5>
                  <Badge
                    className="px-3 py-1 rounded-pill text-capitalize border-0 fw-normal"
                    style={{ background: catGradient, fontSize: 12 }}
                  >
                    <CatIcon size={11} className="me-1" />{" "}
                    {categoryConfig[category]?.label || category}
                  </Badge>
                </Card.Body>
              </Card>

              <Card
                className="border-0 shadow-sm mb-4"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <Card.Body className="p-4">
                  <SectionHeader
                    icon={<Percent size={16} />}
                    title="Discounts"
                  />
                  <div className="d-flex flex-wrap gap-3">
                    <div
                      className="flex-fill text-center p-3 rounded-3"
                      style={{
                        background: "#1cc88a08",
                        border: "1px solid #1cc88a15",
                        minWidth: "140px",
                      }}
                    >
                      <small
                        className="text-muted d-block fw-semibold"
                        style={{
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Show Discount on Business
                      </small>
                      <strong style={{ color: "#1cc88a", fontSize: 24 }}>
                        {profile.set_regular_discount || 0}%
                      </strong>
                      <small
                        className="text-muted d-block"
                        style={{ fontSize: 11 }}
                      >
                        OFF
                      </small>
                    </div>
                    <div
                      className="flex-fill text-center p-3 rounded-3"
                      style={{
                        background: "#f6c23e08",
                        border: "1px solid #f6c23e15",
                        minWidth: "140px",
                      }}
                    >
                      <small
                        className="text-muted d-block fw-semibold"
                        style={{
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        First Time Discount
                      </small>
                      <strong style={{ color: "#f6c23e", fontSize: 24 }}>
                        {profile.set_first_time_discount ?? 10}%
                      </strong>
                      <small
                        className="text-muted d-block"
                        style={{ fontSize: 11 }}
                      >
                        APPLIES 1ST VISIT
                      </small>
                    </div>
                    <div
                      className="flex-fill text-center p-3 rounded-3"
                      style={{
                        background: "#4e73df08",
                        border: "1px solid #4e73df15",
                        minWidth: "140px",
                      }}
                    >
                      <small
                        className="text-muted d-block fw-semibold"
                        style={{
                          fontSize: 10,
                          textTransform: "uppercase",
                          letterSpacing: 0.5,
                        }}
                      >
                        Min Payment
                      </small>
                      <strong style={{ color: "#4e73df", fontSize: 24 }}>
                        {profile.min_order ? `₹${profile.min_order}` : "None"}
                      </strong>
                      <small
                        className="text-muted d-block"
                        style={{ fontSize: 11 }}
                      >
                        Threshold
                      </small>
                    </div>
                  </div>
                </Card.Body>
              </Card>

              {profile.upi_id && (
                <Card
                  className="border-0 shadow-sm mb-4"
                  style={{ borderRadius: 16, overflow: "hidden" }}
                >
                  <Card.Body className="p-4">
                    <SectionHeader
                      icon={<QrCode size={16} />}
                      title="QR Code"
                    />
                    <div
                      className="text-center p-3 rounded-3"
                      style={{
                        background: "#f8f9fc",
                        border: "1px solid #e3e6f0",
                      }}
                    >
                      <QrCode size={96} style={{ color: "#2c3e50" }} />
                      <div
                        className="mt-2 px-3 py-1 rounded-pill d-inline-block"
                        style={{
                          background: `${catColor}10`,
                          color: catColor,
                          fontSize: 12,
                        }}
                      >
                        <CreditCard size={12} className="me-1" />{" "}
                        {profile.upi_id}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              )}

              <Card
                className="border-0 shadow-sm mb-4"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <Card.Body className="p-4">
                  <SectionHeader
                    icon={<Shield size={16} />}
                    title="Business Identity"
                    subtitle="GSTIN & UPI details"
                  />
                  <InfoRow
                    label="GSTIN"
                    value={profile.gst_number}
                    icon={<Shield size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="UPI ID"
                    value={profile.upi_id}
                    icon={<CreditCard size={13} />}
                  />
                </Card.Body>
              </Card>

              <Card
                className="border-0 shadow-sm mb-4"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <Card.Body className="p-4">
                  <SectionHeader
                    icon={<Clock size={16} />}
                    title="Shop Details"
                    subtitle="Operating hours"
                  />
                  <InfoRow
                    label="Opening Time"
                    value={profile.time_from}
                    icon={<Clock size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Closing Time"
                    value={profile.time_to}
                    icon={<Clock size={13} />}
                  />
                </Card.Body>
              </Card>
            </Col>

            <Col lg={8}>
              <div className="mb-4">
                <Row className="g-3">
                  <Col sm={6}>
                    <div
                      className="p-3 rounded-3 d-flex align-items-center gap-3 bg-white shadow-sm"
                      style={{ borderLeft: `3px solid ${catColor}` }}
                    >
                      <div
                        className="p-2 rounded-2"
                        style={{ background: `${catColor}10`, color: catColor }}
                      >
                        <Building size={20} />
                      </div>
                      <div>
                        <small
                          className="text-muted d-block"
                          style={{
                            fontSize: 10,
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                            fontWeight: 600,
                          }}
                        >
                          Business Name
                        </small>
                        <span
                          className="fw-medium"
                          style={{ fontSize: 14, color: "#2c3e50" }}
                        >
                          {profile.business_name || "-"}
                        </span>
                      </div>
                    </div>
                  </Col>
                  <Col sm={6}>
                    <div
                      className="p-3 rounded-3 d-flex align-items-center gap-3 bg-white shadow-sm"
                      style={{ borderLeft: `3px solid #1cc88a` }}
                    >
                      <div
                        className="p-2 rounded-2"
                        style={{ background: "#1cc88a10", color: "#1cc88a" }}
                      >
                        <Telephone size={20} />
                      </div>
                      <div>
                        <small
                          className="text-muted d-block"
                          style={{
                            fontSize: 10,
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                            fontWeight: 600,
                          }}
                        >
                          Mobile
                        </small>
                        <span
                          className="fw-medium"
                          style={{ fontSize: 14, color: "#2c3e50" }}
                        >
                          {profile.business_mobile || "-"}
                        </span>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              <Card
                className="border-0 shadow-sm mb-4"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <Card.Body className="p-4">
                  <SectionHeader
                    icon={<Building size={16} />}
                    title="Business Information"
                    subtitle="Basic business details"
                  />
                  <InfoRow
                    label="Business Name"
                    value={profile.business_name}
                    icon={<Building size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Category"
                    value={
                      categoryConfig[category]?.label ||
                      profile.business_category
                    }
                    icon={<InfoCircle size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Area"
                    value={profile.business_area}
                    icon={<GeoAlt size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Address"
                    value={profile.business_address}
                    icon={<GeoAlt size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Website"
                    value={profile.business_site_url}
                    icon={<Globe size={13} />}
                    href={profile.business_site_url}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Map Location"
                    value={profile.map_url}
                    icon={<GeoAlt size={13} />}
                    href={profile.map_url}
                  />
                </Card.Body>
              </Card>

              <Card
                className="border-0 shadow-sm mb-4"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <Card.Body className="p-4">
                  <SectionHeader
                    icon={<Person size={16} />}
                    title="Contact Person"
                    subtitle="Person responsible for this business"
                  />
                  <InfoRow
                    label="Full Name"
                    value={profile.business_fullname}
                    icon={<Person size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Designation"
                    value={profile.business_designation}
                    icon={<Shield size={13} />}
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Email"
                    value={profile.business_email}
                    icon={<Envelope size={13} />}
                    href={
                      profile.business_email
                        ? `mailto:${profile.business_email}`
                        : undefined
                    }
                  />
                  <div style={{ borderTop: "1px solid #f5f5f5" }} />
                  <InfoRow
                    label="Mobile"
                    value={profile.business_mobile}
                    icon={<Telephone size={13} />}
                    href={
                      profile.business_mobile
                        ? `tel:${profile.business_mobile}`
                        : undefined
                    }
                  />
                </Card.Body>
              </Card>

              {category === "garage" && categoryAttrs && (
                <Card
                  className="border-0 shadow-sm mb-4"
                  style={{ borderRadius: 16, overflow: "hidden" }}
                >
                  <Card.Body className="p-4">
                    <SectionHeader
                      icon={<Gear size={16} />}
                      title="Garage Details"
                      subtitle="Services, mechanics & vehicle types"
                    />
                    <InfoRow
                      label="Vehicle Type"
                      value={
                        categoryAttrs.vehicle_type
                          ? categoryAttrs.vehicle_type === "both"
                            ? "Cars & Bikes"
                            : categoryAttrs.vehicle_type === "car"
                              ? "Cars Only"
                              : "Bikes Only"
                          : ""
                      }
                      icon={<Gear size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Mechanics"
                      value={categoryAttrs.mechanics?.join(", ")}
                      icon={<People size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Services"
                      value={`${(categoryAttrs.services || []).length} services`}
                      icon={<Gear size={13} />}
                    />
                  </Card.Body>
                </Card>
              )}

              {category === "salon" && categoryAttrs && (
                <Card
                  className="border-0 shadow-sm mb-4"
                  style={{ borderRadius: 16, overflow: "hidden" }}
                >
                  <Card.Body className="p-4">
                    <SectionHeader
                      icon={<Scissors size={16} />}
                      title="Salon Details"
                      subtitle="Services, stylists & preferences"
                    />
                    <InfoRow
                      label="Gender Support"
                      value={
                        categoryAttrs.gender_support
                          ? categoryAttrs.gender_support
                              .charAt(0)
                              .toUpperCase() +
                            categoryAttrs.gender_support.slice(1)
                          : ""
                      }
                      icon={<GenderTrans size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Stylists"
                      value={categoryAttrs.stylists?.join(", ")}
                      icon={<People size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Services"
                      value={`${(categoryAttrs.services || []).length} services`}
                      icon={<Scissors size={13} />}
                    />
                  </Card.Body>
                </Card>
              )}

              {category === "turf" && categoryAttrs && (
                <Card
                  className="border-0 shadow-sm mb-4"
                  style={{ borderRadius: 16, overflow: "hidden" }}
                >
                  <Card.Body className="p-4">
                    <SectionHeader
                      icon={<Tree size={16} />}
                      title="Turf Details"
                      subtitle="Court size, sports & amenities"
                    />
                    <InfoRow
                      label="Court Size"
                      value={categoryAttrs.turf_size}
                      icon={<InfoCircle size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Ground Type"
                      value={categoryAttrs.ground_type}
                      icon={<InfoCircle size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Sports"
                      value={categoryAttrs.sport_types?.join(", ")}
                      icon={<People size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Amenities"
                      value={categoryAttrs.amenities?.join(", ")}
                      icon={<Building size={13} />}
                    />
                  </Card.Body>
                </Card>
              )}

              {category === "restaurant" && categoryAttrs && (
                <Card
                  className="border-0 shadow-sm mb-4"
                  style={{ borderRadius: 16, overflow: "hidden" }}
                >
                  <Card.Body className="p-4">
                    <SectionHeader
                      icon={<CupHot size={16} />}
                      title="Restaurant Details"
                      subtitle="Cuisines & seating"
                    />
                    <InfoRow
                      label="Seating Capacity"
                      value={
                        categoryAttrs.seating_capacity
                          ? `${categoryAttrs.seating_capacity} Seats`
                          : ""
                      }
                      icon={<People size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Type"
                      value={
                        categoryAttrs.is_veg_only
                          ? "Pure Vegetarian"
                          : "Veg & Non-Veg"
                      }
                      icon={<InfoCircle size={13} />}
                    />
                    <div style={{ borderTop: "1px solid #f5f5f5" }} />
                    <InfoRow
                      label="Cuisines"
                      value={categoryAttrs.cuisine_type?.join(", ")}
                      icon={<CupHot size={13} />}
                    />
                  </Card.Body>
                </Card>
              )}

              <Card
                className="border-0 shadow-sm mb-4"
                style={{ borderRadius: 16, overflow: "hidden" }}
              >
                <Card.Body className="p-4">
                  <SectionHeader
                    icon={<Image size={16} />}
                    title="Business Images"
                    subtitle="Tap to change"
                  />
                  <Row className="g-2">
                    {[null, ...businessImages].map((img, i) => (
                      <Col xs={4} md={2} key={i}>
                        <PhotoSlot
                          src={
                            img
                              ? typeof img === "string"
                                ? imgUrl(img)
                                : URL.createObjectURL(img)
                              : (
                                    i === 0
                                      ? profile.business_image
                                      : profile[`business_image_${i}`]
                                  )
                                ? imgUrl(
                                    i === 0
                                      ? profile.business_image
                                      : profile[`business_image_${i}`],
                                  )
                                : null
                          }
                          label={i === 0 ? "Main" : `${i}`}
                          onClick={() => openEditModalWithData(2)}
                        />
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>

              {category === "restaurant" && (
                <Card
                  className="border-0 shadow-sm mb-4"
                  style={{ borderRadius: 16, overflow: "hidden" }}
                >
                  <Card.Body className="p-4">
                    <SectionHeader
                      icon={<Image size={16} />}
                      title="Menu Cards"
                      subtitle="Restaurant menu images"
                    />
                    <Row className="g-2">
                      {menuCards.map((img, i) => (
                        <Col xs={4} md={2} key={i}>
                          <PhotoSlot
                            src={
                              img
                                ? typeof img === "string"
                                  ? imgUrl(img)
                                  : URL.createObjectURL(img)
                                : profile[`menu_card_${i + 1}`]
                                  ? imgUrl(profile[`menu_card_${i + 1}`])
                                  : null
                            }
                            label={`Menu ${i + 1}`}
                            onClick={() => openEditModalWithData(2)}
                          />
                        </Col>
                      ))}
                    </Row>
                  </Card.Body>
                </Card>
              )}
            </Col>
          </Row>

          <Modal
            show={showEditModal}
            onHide={() => setShowEditModal(false)}
            centered
            size="lg"
            backdrop="static"
          >
            <div style={{ borderRadius: 20, overflow: "hidden" }}>
              <div style={{ height: 5, background: catGradient }} />
              <Modal.Header
                closeButton
                className="border-0 pb-0"
                style={{ padding: "28px 28px 0" }}
              >
                <Modal.Title
                  className="fw-bold"
                  style={{ fontSize: 20, color: "#2c3e50" }}
                >
                  {editStep === 1
                    ? "Details"
                    : editStep === 2
                      ? "Shop"
                      : "Discount"}
                </Modal.Title>
              </Modal.Header>
              <Modal.Body
                style={{
                  padding: "24px 28px",
                  maxHeight: "70vh",
                  overflowY: "auto",
                }}
              >
                <div className="d-flex justify-content-center gap-3 mb-4">
                  {[
                    { num: 1, label: "Details", icon: Person },
                    { num: 2, label: "Shop", icon: Clock },
                    { num: 3, label: "Discount", icon: Percent },
                  ].map((s) => {
                    const StepIcon = s.icon;
                    return (
                      <div
                        key={s.num}
                        className="d-flex align-items-center gap-2"
                      >
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                          style={{
                            width: 36,
                            height: 36,
                            background:
                              editStep >= s.num ? catGradient : "#e9ecef",
                            color: editStep >= s.num ? "white" : "#adb5bd",
                            fontSize: 13,
                            transition: "all 0.3s",
                            boxShadow:
                              editStep >= s.num
                                ? `0 2px 8px ${catColor}40`
                                : "none",
                          }}
                        >
                          {editStep > s.num ? (
                            <CheckCircle size={18} />
                          ) : (
                            <StepIcon size={16} />
                          )}
                        </div>
                        <small
                          className="fw-semibold"
                          style={{
                            color: editStep >= s.num ? "#2c3e50" : "#adb5bd",
                            fontSize: 13,
                          }}
                        >
                          {s.label}
                        </small>
                        {s.num < 3 && (
                          <ChevronRight
                            size={14}
                            style={{
                              color: editStep > s.num ? catColor : "#dee2e6",
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                {editStep === 1 && (
                  <div>
                    <h6
                      className="fw-bold mb-3 d-flex align-items-center gap-2"
                      style={{ color: "#2c3e50", fontSize: 14 }}
                    >
                      <Building size={16} /> Business Information
                    </h6>
                    <div className="d-flex flex-column align-items-center mb-4">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden position-relative shadow-sm"
                        style={{
                          width: 100,
                          height: 100,
                          border: `2px dashed ${catColor}`,
                          cursor: "pointer",
                          background: "#f8f9fc",
                        }}
                        onClick={() => openImagePicker("main")}
                      >
                        {businessImage ? (
                          <>
                            <img
                              src={getSlotSrc(businessImage)}
                              alt="Logo"
                              className="w-100 h-100"
                              style={{ objectFit: "cover" }}
                            />
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setBusinessImage(null);
                              }}
                              className="position-absolute border-0 rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                              style={{
                                top: 5,
                                right: 5,
                                width: 22,
                                height: 22,
                                background: "rgba(220, 53, 69, 0.9)",
                                color: "white",
                                fontSize: 11,
                                cursor: "pointer",
                                zIndex: 10,
                              }}
                            >
                              ✕
                            </div>
                          </>
                        ) : (
                          <div className="text-center text-muted">
                            <Plus size={24} style={{ color: catColor }} />
                            <div style={{ fontSize: 10, fontWeight: "600" }}>
                              Logo
                            </div>
                          </div>
                        )}
                        <div
                          className="position-absolute bottom-0 end-0 p-1 rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            background: catGradient,
                            transform: "translate(-5px, -5px)",
                            border: "2px solid white",
                            width: 26,
                            height: 26,
                          }}
                        >
                          <Pencil size={11} className="text-white" />
                        </div>
                      </div>
                      <small
                        className="text-muted mt-2 fw-semibold"
                        style={{ fontSize: 11 }}
                      >
                        Business Logo
                      </small>
                    </div>
                    <Row className="g-3 mb-4">
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Business Name
                        </Form.Label>
                        <Form.Control
                          value={form.business_name}
                          onChange={(e) =>
                            setForm({ ...form, business_name: e.target.value })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Category
                        </Form.Label>
                        <Form.Control
                          value={categoryConfig[category]?.label || category}
                          disabled
                          style={{
                            borderRadius: 10,
                            padding: "10px 14px",
                            background: "#f8f9fc",
                          }}
                        />
                      </Col>
                      <Col md={12}>
                        <Form.Label className="small fw-semibold text-muted">
                          City &amp; Area
                        </Form.Label>
                        <CityAreaSelector
                          value={form.business_area}
                          onChange={(val) =>
                            setForm({ ...form, business_area: val })
                          }
                        />
                      </Col>
                      <Col md={12}>
                        <Form.Label className="small fw-semibold text-muted">
                          Complete Address
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={2}
                          value={form.business_address}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              business_address: e.target.value,
                            })
                          }
                          style={{
                            borderRadius: 10,
                            padding: "10px 14px",
                            resize: "none",
                          }}
                        />
                      </Col>
                      <Col md={12}>
                        <Form.Label className="small fw-semibold text-muted">
                          Website
                        </Form.Label>
                        <Form.Control
                          value={form.business_site_url}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              business_site_url: e.target.value,
                            })
                          }
                          placeholder="https://"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={12}>
                        <Form.Label className="small fw-semibold text-muted">
                          Map Location URL
                        </Form.Label>
                        <Form.Control
                          value={form.map_url}
                          onChange={(e) =>
                            setForm({ ...form, map_url: e.target.value })
                          }
                          placeholder="https://maps.google.com/..."
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Latitude
                        </Form.Label>
                        <Form.Control
                          value={form.latitude}
                          onChange={(e) =>
                            setForm({ ...form, latitude: e.target.value })
                          }
                          placeholder="e.g. 18.5204"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Longitude
                        </Form.Label>
                        <Form.Control
                          value={form.longitude}
                          onChange={(e) =>
                            setForm({ ...form, longitude: e.target.value })
                          }
                          placeholder="e.g. 73.8567"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                    </Row>
                    <div
                      style={{
                        borderTop: "1px solid #e9ecef",
                        margin: "16px 0",
                      }}
                    />
                    <h6
                      className="fw-bold mb-3 d-flex align-items-center gap-2"
                      style={{ color: "#2c3e50", fontSize: 14 }}
                    >
                      <Person size={16} /> Contact Person
                    </h6>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Full Name
                        </Form.Label>
                        <Form.Control
                          value={form.business_fullname}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              business_fullname: e.target.value,
                            })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Designation
                        </Form.Label>
                        <Form.Control
                          value={form.business_designation}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              business_designation: e.target.value,
                            })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Mobile Number
                        </Form.Label>
                        <Form.Control
                          value={form.business_mobile}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              business_mobile: e.target.value,
                            })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Email
                        </Form.Label>
                        <Form.Control
                          value={form.business_email}
                          onChange={(e) =>
                            setForm({ ...form, business_email: e.target.value })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                    </Row>
                  </div>
                )}

                {editStep === 2 && (
                  <div>
                    <h6
                      className="fw-bold mb-3 d-flex align-items-center gap-2"
                      style={{ color: "#2c3e50", fontSize: 14 }}
                    >
                      <Clock size={16} /> Shop Details
                    </h6>
                    <Row className="g-3 mb-4">
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Opening Time
                        </Form.Label>
                        <Form.Control
                          type="time"
                          value={form.time_from}
                          onChange={(e) =>
                            setForm({ ...form, time_from: e.target.value })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Closing Time
                        </Form.Label>
                        <Form.Control
                          type="time"
                          value={form.time_to}
                          onChange={(e) =>
                            setForm({ ...form, time_to: e.target.value })
                          }
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                    </Row>
                    <div
                      style={{
                        borderTop: "1px solid #e9ecef",
                        margin: "16px 0",
                      }}
                    />
                    <h6
                      className="fw-bold mb-3 d-flex align-items-center gap-2"
                      style={{ color: "#2c3e50", fontSize: 14 }}
                    >
                      <Shield size={16} /> Business Identity
                    </h6>
                    <Row className="g-3 mb-4">
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          GSTIN No.
                        </Form.Label>
                        <Form.Control
                          value={form.gst_number}
                          onChange={(e) =>
                            setForm({ ...form, gst_number: e.target.value })
                          }
                          placeholder="GSTIN123456"
                          style={{
                            borderRadius: 10,
                            padding: "10px 14px",
                            textTransform: "uppercase",
                          }}
                        />
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          UPI ID
                        </Form.Label>
                        <Form.Control
                          value={form.upi_id}
                          onChange={(e) =>
                            setForm({ ...form, upi_id: e.target.value })
                          }
                          placeholder="business@upi"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                    </Row>
                    <div
                      style={{
                        borderTop: "1px solid #e9ecef",
                        margin: "16px 0",
                      }}
                    />
                    <h6
                      className="fw-bold mb-3 d-flex align-items-center gap-2"
                      style={{ color: "#2c3e50", fontSize: 14 }}
                    >
                      <Upload size={16} /> Photos
                    </h6>
                    <Row className="g-2 mb-3">
                      {[0, 1, 2, 3, 4, 5].map((i) => {
                        const img =
                          i === 0 ? businessImage : businessImages[i - 1];
                        return (
                          <Col xs={4} md={2} key={i}>
                            <PhotoSlot
                              src={getSlotSrc(img)}
                              label={i === 0 ? "Logo" : `Photo ${i}`}
                              onClick={() =>
                                openImagePicker(
                                  i === 0 ? "main" : `business_${i - 1}`,
                                )
                              }
                              onRemove={
                                img
                                  ? () => {
                                      if (i === 0) {
                                        setBusinessImage(null);
                                      } else {
                                        const updated = [...businessImages];
                                        updated[i - 1] = null;
                                        setBusinessImages(updated);
                                      }
                                    }
                                  : null
                              }
                            />
                          </Col>
                        );
                      })}
                    </Row>
                    {category === "restaurant" && (
                      <>
                        <h6
                          className="fw-bold mb-3 d-flex align-items-center gap-2"
                          style={{ color: "#2c3e50", fontSize: 14 }}
                        >
                          <Image size={16} /> Menu Cards
                        </h6>
                        <Row className="g-2">
                          {menuCards.map((img, i) => (
                            <Col xs={4} md={2} key={i}>
                              <PhotoSlot
                                src={getSlotSrc(img)}
                                label={`Menu ${i + 1}`}
                                onClick={() => openImagePicker(`menu_${i}`)}
                                onRemove={
                                  img
                                    ? () => {
                                        const updated = [...menuCards];
                                        updated[i] = null;
                                        setMenuCards(updated);
                                      }
                                    : null
                                }
                              />
                            </Col>
                          ))}
                        </Row>
                      </>
                    )}
                  </div>
                )}

                {editStep === 3 && (
                  <div>
                    <h6
                      className="fw-bold mb-3 d-flex align-items-center gap-2"
                      style={{ color: "#2c3e50", fontSize: 14 }}
                    >
                      <Percent size={16} /> Discounts
                    </h6>
                    <Row className="g-3">
                      <Col md={12}>
                        <Form.Label className="small fw-semibold text-muted">
                          First Time Discount (%)
                        </Form.Label>
                        <Form.Control
                          type="number"
                          min="5"
                          max="100"
                          value={form.set_first_time_discount}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (val !== "" && Number(val) < 5) val = 5;
                            setForm({ ...form, set_first_time_discount: val });
                          }}
                          placeholder="e.g. 10"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                        <Form.Text
                          className="text-muted"
                          style={{ fontSize: 11 }}
                        >
                          Minimum allowed discount is 5%.
                        </Form.Text>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Show Discount on Business (%)
                        </Form.Label>
                        <Form.Control
                          type="number"
                          value={form.set_regular_discount}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              set_regular_discount: e.target.value,
                            })
                          }
                          placeholder="e.g. 10"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                        <Form.Text
                          className="text-muted"
                          style={{ fontSize: 11 }}
                        >
                          (For display only, does not apply to bills)
                        </Form.Text>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="small fw-semibold text-muted">
                          Minimum Payment Amount (₹)
                        </Form.Label>
                        <Form.Control
                          type="number"
                          value={form.min_order}
                          onChange={(e) =>
                            setForm({ ...form, min_order: e.target.value })
                          }
                          placeholder="Leave empty for no min"
                          style={{ borderRadius: 10, padding: "10px 14px" }}
                        />
                      </Col>
                    </Row>
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer
                className="border-0 pt-0"
                style={{ padding: "0 28px 28px" }}
              >
                <div className="d-flex gap-2 w-100">
                  {editStep > 1 && (
                    <Button
                      variant="outline-secondary"
                      className="rounded-pill px-4"
                      style={{ borderRadius: 12, padding: "10px 24px" }}
                      onClick={() => setEditStep(editStep - 1)}
                    >
                      Previous
                    </Button>
                  )}
                  <div className="flex-grow-1" />
                  {editStep < 3 ? (
                    <Button
                      className="rounded-pill px-4 d-flex align-items-center gap-2 border-0"
                      style={{
                        background: catGradient,
                        padding: "10px 28px",
                        borderRadius: 12,
                      }}
                      onClick={() => setEditStep(editStep + 1)}
                    >
                      Next <ChevronRight size={16} />
                    </Button>
                  ) : (
                    <Button
                      className="rounded-pill px-4 d-flex align-items-center gap-2 border-0"
                      style={{
                        background: catGradient,
                        padding: "10px 28px",
                        borderRadius: 12,
                      }}
                      onClick={handleSave}
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <Spinner size="sm" /> Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle size={16} /> Save All Changes
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </Modal.Footer>
            </div>
          </Modal>
        </>
      )}
    </Container>
  );
};

export default BusinessProfile;
