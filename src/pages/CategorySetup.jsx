"use client";

import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
  Gear,
  Plus,
  Trash,
  CheckCircle,
  Pencil,
  Clock,
  CurrencyRupee,
  People,
  Scissors,
  CupHot,
  Tree,
  X,
  Star,
  App,
} from "react-bootstrap-icons";
import { API_BASE_URL } from "../config/appConfig";
import { ArrowClockwise } from "react-bootstrap-icons";

const Services = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });
  const [category, setCategory] = useState("");

  const [services, setServices] = useState([]);

  const [cuisineTypes, setCuisineTypes] = useState("");
  const [seatingCapacity, setSeatingCapacity] = useState("");
  const [isVegOnly, setIsVegOnly] = useState(false);

  const [genderSupport, setGenderSupport] = useState("unisex");
  const [stylists, setStylists] = useState([]);
  const [newStylist, setNewStylist] = useState("");

  const [vehicleType, setVehicleType] = useState("both");
  const [mechanics, setMechanics] = useState([]);
  const [newMechanic, setNewMechanic] = useState("");

  const [turfSize, setTurfSize] = useState("");
  const [groundType, setGroundType] = useState("");
  const [sportTypes, setSportTypes] = useState([]);
  const [newSport, setNewSport] = useState("");
  const [amenities, setAmenities] = useState([]);
  const [newAmenity, setNewAmenity] = useState("");

  const [turfOptions, setTurfOptions] = useState(null);

  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: "",
    duration_minutes: "",
    add_ons: [],
  });

  const token = localStorage.getItem("token");
  const userId =
    localStorage.getItem("businessId") || localStorage.getItem("userId");

  const showAlert = useCallback((type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token || !userId) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/viewProfile`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role_id: 2, id: userId, callInstaApi: 0 }),
        });
        const data = await res.json();
        if (data.status && data.data) {
          setProfile(data.data);
          const cat = (data.data.business_category || "").toLowerCase();
          setCategory(cat);
          const attrs = data.data.category_attributes || {};
          if (cat === "salon") {
            setServices(attrs.services || []);
            setGenderSupport(attrs.gender_support || "unisex");
            setStylists(attrs.stylists || []);
          } else if (cat === "restaurant") {
            setCuisineTypes(
              Array.isArray(attrs.cuisine_type)
                ? attrs.cuisine_type.join(", ")
                : attrs.cuisine_type || "",
            );
            setSeatingCapacity(attrs.seating_capacity || "");
            setIsVegOnly(attrs.is_veg_only || false);
          } else if (cat === "garage") {
            const existing = Array.isArray(attrs.services) ? attrs.services : [];
            try {
              const svcRes = await fetch(`${API_BASE_URL}/api/services/business/${userId}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "x-business-id": userId,
                },
              });
              const svcJson = await svcRes.json();
              if (svcJson?.status && Array.isArray(svcJson.data) && svcJson.data.length > 0) {
                setServices(
                  svcJson.data.map((s) => ({
                    id: s.id,
                    name: s.name,
                    description: s.description || "",
                    price: s.price != null ? String(s.price) : "",
                    duration_minutes:
                      s.duration_minutes != null ? String(s.duration_minutes) : "",
                    add_ons: Array.isArray(s.add_ons) ? s.add_ons : [],
                  })),
                );
              } else {
                setServices(existing);
              }
            } catch {
              setServices(existing);
            }
            setVehicleType(attrs.vehicle_type || "both");
            setMechanics(attrs.mechanics || []);
          } else if (cat === "turf") {
            setTurfSize(attrs.turf_size || "");
            setGroundType(attrs.ground_type || "");
            setSportTypes(attrs.sport_types || []);
            setAmenities(attrs.amenities || []);
            setServices(attrs.services || []);
          }
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token, userId]);

  // Redirect restaurant users away from Services page
  useEffect(() => {
    if (category === "restaurant") {
      // Redirect to dashboard or business profile
      navigate("/dashboard");
    }
  }, [category, navigate]);

  useEffect(() => {
    const fetchTurfOptions = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/turf/options`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.status) setTurfOptions(data.data);
      } catch (err) {
        console.error("Turf options fetch error:", err);
      }
    };
    if (category === "turf") fetchTurfOptions();
  }, [category, token]);

  const buildAttributes = () => {
    if (category === "salon") {
      return {
        services: services.filter((s) => s.name),
        gender_support: genderSupport,
        stylists: stylists.filter((s) => s),
      };
    } else if (category === "restaurant") {
      return {
        cuisine_type: cuisineTypes
          .split(",")
          .map((c) => c.trim())
          .filter((c) => c),
        seating_capacity: seatingCapacity ? Number(seatingCapacity) : null,
        is_veg_only: isVegOnly,
      };
    } else if (category === "garage") {
      return {
        services: services.filter((s) => s.name),
        vehicle_type: vehicleType,
        mechanics: mechanics.filter((m) => m),
      };
    } else if (category === "turf") {
      return {
        turf_size: turfSize,
        ground_type: groundType,
        sport_types: sportTypes,
        amenities: amenities,
        services: services.filter((s) => s.name),
      };
    }
    return {};
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/editBusinessProfile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: userId,
          category_attributes: JSON.stringify(buildAttributes()),
        }),
      });
      const data = await res.json();
      if (data.status) {
        showAlert("success", "Services saved successfully!");
      } else {
        showAlert("danger", data.message || "Failed to save");
      }
    } catch (err) {
      showAlert("danger", "Error saving services");
    } finally {
      setSaving(false);
    }
  };

  const openAddService = () => {
    setEditingIndex(null);
    setServiceForm({
      name: "",
      description: "",
      price: "",
      duration_minutes: "",
      add_ons: [],
    });
    setShowServiceModal(true);
  };

  const openEditService = (index) => {
    setEditingIndex(index);
    setServiceForm({ ...services[index] });
    setShowServiceModal(true);
  };

  const deleteService = (index) => {
    setServices(services.filter((_, i) => i !== index));
  };

  const addAddon = () => {
    setServiceForm({
      ...serviceForm,
      add_ons: [...serviceForm.add_ons, { name: "", price: "" }],
    });
  };

  const removeAddon = (index) => {
    setServiceForm({
      ...serviceForm,
      add_ons: serviceForm.add_ons.filter((_, i) => i !== index),
    });
  };

  const updateAddon = (index, field, value) => {
    const add_ons = [...serviceForm.add_ons];
    add_ons[index] = { ...add_ons[index], [field]: value };
    setServiceForm({ ...serviceForm, add_ons });
  };

  const saveService = () => {
    if (!serviceForm.name || !serviceForm.price) return;
    const cleaned = {
      ...serviceForm,
      add_ons: serviceForm.add_ons.filter((a) => a.name),
    };
    if (editingIndex !== null) {
      const updated = [...services];
      updated[editingIndex] = cleaned;
      setServices(updated);
    } else {
      setServices([...services, cleaned]);
    }
    setShowServiceModal(false);
  };

  const toggleSportType = (sport) => {
    if (sportTypes.includes(sport)) {
      setSportTypes(sportTypes.filter((s) => s !== sport));
    } else {
      setSportTypes([...sportTypes, sport]);
    }
  };

  const toggleAmenity = (amenity) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter((a) => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const updateTurfServicePricing = (name, field, value) => {
    const existing = services.find((s) => s.name === name);
    if (existing) {
      setServices(
        services.map((s) => (s.name === name ? { ...s, [field]: value } : s)),
      );
    } else {
      setServices([
        ...services,
        {
          name,
          price: value,
          duration_minutes: "",
          description: "",
          add_ons: [],
        },
      ]);
    }
  };

  const removeTurfService = (name) => {
    setServices(services.filter((s) => s.name !== name));
  };

  if (loading) {
    return (
      <Container fluid className="px-4 pb-4">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading services...</p>
        </div>
      </Container>
    );
  }

  if (!category) {
    return (
      <Container fluid className="px-4 pb-4">
        <div className="text-center py-5">
          <Gear size={48} className="text-muted mb-3 opacity-50" />
          <h5 className="text-muted">No Category Set</h5>
          <p className="text-muted small">
            Please set your business category first in your profile settings.
          </p>
        </div>
      </Container>
    );
  }

  const catIcons = {
    salon: <Scissors size={18} />,
    turf: <Tree size={18} />,
    restaurant: <CupHot size={18} />,
    garage: <Gear size={18} />,
  };
  const catColors = {
    salon: "#667eea",
    turf: "#36b9cc",
    restaurant: "#f6c23e",
    garage: "#607D8B",
  };
  const catLabels = {
    salon: "Salon",
    turf: "Turf",
    restaurant: "Restaurant",
    garage: "Garage",
  };
  const accentColor = catColors[category] || "#667eea";

  const totalServices = services.filter((s) => s.name).length;

  return (
    <Container fluid className="px-4 pb-4">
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

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold" style={{ color: "#2c3e50" }}>
            Services
          </h2>
          <p className="text-muted mb-0 small">
            Manage your {catLabels[category].toLowerCase()} services catalog
          </p>
        </div>
        <Badge
          className="px-3 py-2 rounded-pill d-flex align-items-center gap-1 border-0 text-capitalize"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, ${category === "salon" ? "#764ba2" : category === "turf" ? "#11998e" : category === "garage" ? "#455A64" : "#f5576c"})`,
          }}
        >
          {catIcons[category]} {catLabels[category]}
        </Badge>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={6} md={3}>
          <Card
            className="border-0 shadow-sm h-100 text-white"
            style={{
              borderRadius: 14,
              overflow: "hidden",
              background: `linear-gradient(135deg, ${accentColor}, ${category === "salon" ? "#764ba2" : category === "turf" ? "#11998e" : category === "garage" ? "#455A64" : "#f5576c"})`,
            }}
          >
            <Card.Body className="p-3 d-flex align-items-center gap-3">
              <div
                className="p-2 rounded-2 d-flex"
                style={{ background: "rgba(255,255,255,0.2)" }}
              >
                {catIcons[category]}
              </div>
              <div>
                <h3 className="fw-bold mb-0">{totalServices}</h3>
                <small className="text-white-50 text-capitalize">
                  Services
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
        {category === "salon" && (
          <>
            <Col xs={6} md={3}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #f093fb, #f5576c)",
                  }}
                />
                <Card.Body className="p-3 d-flex align-items-center gap-3">
                  <div
                    className="p-2 rounded-2"
                    style={{ background: "#f093fb15" }}
                  >
                    <People size={20} style={{ color: "#f5576c" }} />
                  </div>
                  <div>
                    <h3 className="fw-bold mb-0" style={{ color: "#2c3e50" }}>
                      {stylists.length}
                    </h3>
                    <small className="text-muted text-capitalize">
                      Stylists
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #11998e, #38ef7d)",
                  }}
                />
                <Card.Body className="p-3 d-flex align-items-center gap-3">
                  <div
                    className="p-2 rounded-2"
                    style={{ background: "#11998e15" }}
                  >
                    <Star size={20} style={{ color: "#11998e" }} />
                  </div>
                  <div>
                    <h3 className="fw-bold mb-0" style={{ color: "#2c3e50" }}>
                      {genderSupport}
                    </h3>
                    <small className="text-muted text-capitalize">Gender</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </>
        )}
      </Row>

      {category === "salon" && (
        <>
          <Card
            className="border-0 shadow-sm mb-4"
            style={{ borderRadius: 14, overflow: "hidden" }}
          >
            <div
              style={{
                height: 4,
                background: `linear-gradient(90deg, ${accentColor}, #764ba2)`,
              }}
            />
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="p-3 rounded-3 d-flex"
                    style={{
                      background: `linear-gradient(135deg, ${accentColor}, #764ba2)`,
                    }}
                  >
                    <Scissors size={22} className="text-white" />
                  </div>
                  <div>
                    <h5 className="mb-0 fw-bold">Service Catalog</h5>
                    <small className="text-muted">
                      Add, edit or remove salon services with pricing and
                      add-ons
                    </small>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="rounded-pill d-flex align-items-center gap-1 px-3 border-0"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, #764ba2)`,
                  }}
                  onClick={openAddService}
                >
                  <Plus /> Add New
                </Button>
              </div>

              {services.length === 0 ? (
                <div className="text-center py-5">
                  <Scissors size={32} className="text-muted mb-2 opacity-50" />
                  <p className="text-muted mb-0">No services added yet</p>
                  <Button
                    variant="link"
                    className="p-0 mt-1"
                    onClick={openAddService}
                    style={{ color: accentColor }}
                  >
                    Add your first service
                  </Button>
                </div>
              ) : (
                <Row className="g-3">
                  {services.map((s, i) => (
                    <Col md={6} xl={4} key={i}>
                      <div
                        className="p-3 rounded-3 h-100 border"
                        style={{
                          backgroundColor: "white",
                          borderColor: "#e3e6f0",
                          transition: "transform 0.2s, box-shadow 0.2s",
                          cursor: "default",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.boxShadow =
                            "0 8px 20px rgba(0,0,0,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "none";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <strong
                              className="d-block"
                              style={{ color: "#2c3e50" }}
                            >
                              {s.name}
                            </strong>
                            {s.description && (
                              <small
                                className="text-muted d-block"
                                style={{ fontSize: 12 }}
                              >
                                {s.description}
                              </small>
                            )}
                          </div>
                          <div className="d-flex gap-1">
                            <Button
                              variant="link"
                              size="sm"
                              className="p-1"
                              onClick={() => openEditService(i)}
                              style={{ color: accentColor }}
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button
                              variant="link"
                              size="sm"
                              className="p-1 text-danger"
                              onClick={() => deleteService(i)}
                            >
                              <Trash size={14} />
                            </Button>
                          </div>
                        </div>
                        <div className="d-flex gap-2 mb-2">
                          <Badge
                            bg="light"
                            text="dark"
                            className="d-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                            style={{
                              fontSize: 12,
                              background: `${accentColor}12`,
                              color: accentColor,
                              border: `1px solid ${accentColor}20`,
                            }}
                          >
                            <CurrencyRupee size={11} /> {s.price}
                          </Badge>
                          {s.duration_minutes && (
                            <Badge
                              bg="light"
                              text="dark"
                              className="d-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                              style={{ fontSize: 12 }}
                            >
                              <Clock size={11} /> {s.duration_minutes} min
                            </Badge>
                          )}
                        </div>
                        {s.add_ons?.filter((a) => a.name).length > 0 && (
                          <div
                            className="mt-2 pt-2"
                            style={{ borderTop: "1px solid #e3e6f0" }}
                          >
                            <small
                              className="text-muted fw-medium"
                              style={{ fontSize: 11 }}
                            >
                              Add-ons
                            </small>
                            <div className="d-flex flex-wrap gap-1 mt-1">
                              {s.add_ons
                                .filter((a) => a.name)
                                .map((a, ai) => (
                                  <Badge
                                    key={ai}
                                    bg="white"
                                    text="dark"
                                    className="d-flex align-items-center gap-1 px-2 py-1"
                                    style={{
                                      fontSize: 11,
                                      border: "1px solid #e3e6f0",
                                    }}
                                  >
                                    {a.name}{" "}
                                    <span style={{ color: accentColor }}>
                                      +₹{a.price}
                                    </span>
                                  </Badge>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </Card.Body>
          </Card>

          <Row className="g-3 mb-4">
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #f093fb, #f5576c)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #f093fb, #f5576c)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <Gear size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Gender Support</h6>
                      <small className="text-muted">
                        Select which genders your salon supports
                      </small>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    {["men", "women", "unisex"].map((g) => (
                      <Button
                        key={g}
                        variant={
                          genderSupport === g ? "primary" : "outline-secondary"
                        }
                        size="sm"
                        className="text-capitalize rounded-pill px-3"
                        style={
                          genderSupport === g
                            ? {
                                background:
                                  "linear-gradient(135deg, #f093fb, #f5576c)",
                                border: "none",
                              }
                            : {}
                        }
                        onClick={() => setGenderSupport(g)}
                      >
                        {g}
                      </Button>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #11998e, #38ef7d)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #11998e, #38ef7d)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <People size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Stylists</h6>
                      <small className="text-muted">
                        Manage your salon team members
                      </small>
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {stylists.map((s, i) => (
                      <Badge
                        key={i}
                        bg="light"
                        text="dark"
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                        style={{
                          fontSize: 13,
                          background: "#f8f9fc",
                          border: "1px solid #e3e6f0",
                        }}
                      >
                        <Star size={12} style={{ color: "#f6c23e" }} /> {s}
                        <X
                          size={12}
                          style={{ cursor: "pointer", color: "#dc3545" }}
                          onClick={() =>
                            setStylists(stylists.filter((_, j) => j !== i))
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                  <div className="d-flex gap-2">
                    <Form.Control
                      placeholder="Add stylist name"
                      value={newStylist}
                      onChange={(e) => setNewStylist(e.target.value)}
                      size="sm"
                      style={{ borderRadius: 10 }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newStylist) {
                          setStylists([...stylists, newStylist]);
                          setNewStylist("");
                        }
                      }}
                    />
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="rounded-pill px-3"
                      onClick={() => {
                        if (newStylist) {
                          setStylists([...stylists, newStylist]);
                          setNewStylist("");
                        }
                      }}
                      style={{ borderColor: accentColor, color: accentColor }}
                    >
                      <Plus /> Add
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {category === "garage" && (
        <>
          <Card
            className="border-0 shadow-sm mb-4"
            style={{ borderRadius: 14, overflow: "hidden" }}
          >
            <div
              style={{
                height: 4,
                background: `linear-gradient(90deg, ${accentColor}, #455A64)`,
              }}
            />
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="p-3 rounded-3 d-flex"
                    style={{
                      background: `linear-gradient(135deg, ${accentColor}, #455A64)`,
                    }}
                  >
                    <Gear size={22} className="text-white" />
                  </div>
                  <div>
                    <h5 className="mb-0 fw-bold">Service Catalog</h5>
                    <small className="text-muted">
                      Add, edit or remove garage services with pricing and
                      add-ons
                    </small>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="rounded-pill d-flex align-items-center gap-1 px-3 border-0"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, #455A64)`,
                  }}
                  onClick={openAddService}
                >
                  <Plus /> Add New
                </Button>
              </div>
              {services.length === 0 ? (
                <div className="text-center py-4">
                  <Gear size={32} className="text-muted mb-2 opacity-50" />
                  <p className="text-muted mb-0">No services added yet</p>
                  <Button
                    variant="link"
                    className="p-0 mt-1"
                    onClick={openAddService}
                    style={{ color: accentColor }}
                  >
                    Add your first service
                  </Button>
                </div>
              ) : (
                <Row className="g-3">
                  {services.map((s, i) => (
                    <Col md={6} xl={4} key={i}>
                      <div
                        className="p-3 rounded-3 h-100 border"
                        style={{
                          backgroundColor: "white",
                          borderColor: "#e3e6f0",
                          transition: "transform 0.2s, box-shadow 0.2s",
                          cursor: "default",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-2px)";
                          e.currentTarget.style.boxShadow =
                            "0 8px 20px rgba(0,0,0,0.08)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "none";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <strong
                              className="d-block"
                              style={{ color: "#2c3e50" }}
                            >
                              {s.name}
                            </strong>
                            {s.description && (
                              <small
                                className="text-muted d-block"
                                style={{ fontSize: 12 }}
                              >
                                {s.description}
                              </small>
                            )}
                          </div>
                          <div className="d-flex gap-1">
                            <Button
                              variant="link"
                              size="sm"
                              className="p-1"
                              onClick={() => openEditService(i)}
                              style={{ color: accentColor }}
                            >
                              <Pencil size={14} />
                            </Button>
                            <Button
                              variant="link"
                              size="sm"
                              className="p-1 text-danger"
                              onClick={() => deleteService(i)}
                            >
                              <Trash size={14} />
                            </Button>
                          </div>
                        </div>
                        <div className="d-flex gap-2 mb-2">
                          <Badge
                            bg="light"
                            text="dark"
                            className="d-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                            style={{
                              fontSize: 12,
                              background: `${accentColor}12`,
                              color: accentColor,
                              border: `1px solid ${accentColor}20`,
                            }}
                          >
                            <CurrencyRupee size={11} /> {s.price}
                          </Badge>
                          {s.duration_minutes && (
                            <Badge
                              bg="light"
                              text="dark"
                              className="d-flex align-items-center gap-1 px-2 py-1 rounded-pill"
                              style={{ fontSize: 12 }}
                            >
                              <Clock size={11} />{" "}
                              {category === "garage"
                                ? `${Math.round(Number(s.duration_minutes) / 60)} hrs`
                                : `${s.duration_minutes} min`}
                            </Badge>
                          )}
                        </div>
                        {s.add_ons?.filter((a) => a.name).length > 0 && (
                          <div
                            className="mt-2 pt-2"
                            style={{ borderTop: "1px solid #e3e6f0" }}
                          >
                            <small
                              className="text-muted fw-medium"
                              style={{ fontSize: 11 }}
                            >
                              Add-ons
                            </small>

                            <div className="d-flex flex-wrap gap-1 mt-1">
                              {s.add_ons
                                .filter((a) => a.name)
                                .map((a, ai) => (
                                  <Badge
                                    key={ai}
                                    bg="white"
                                    text="dark"
                                    className="d-flex align-items-center gap-1 px-2 py-1"
                                    style={{
                                      fontSize: 11,
                                      border: "1px solid #e3e6f0",
                                    }}
                                  >
                                    {a.name}{" "}
                                    <span style={{ color: accentColor }}>
                                      +₹{a.price}
                                    </span>
                                  </Badge>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </Card.Body>
          </Card>

          <Row className="g-3 mb-4">
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #607D8B, #455A64)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #607D8B, #455A64)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <Gear size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Vehicle Type</h6>
                      <small className="text-muted">
                        Select which vehicle types your garage supports
                      </small>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    {["car", "bike", "both"].map((v) => (
                      <Button
                        key={v}
                        variant={
                          vehicleType === v ? "primary" : "outline-secondary"
                        }
                        size="sm"
                        className="text-capitalize rounded-pill px-3"
                        style={
                          vehicleType === v
                            ? {
                                background:
                                  "linear-gradient(135deg, #607D8B, #455A64)",
                                border: "none",
                              }
                            : {}
                        }
                        onClick={() => setVehicleType(v)}
                      >
                        {v === "both"
                          ? "Cars & Bikes"
                          : v === "car"
                            ? "Cars Only"
                            : "Bikes Only"}
                      </Button>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #11998e, #38ef7d)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #11998e, #38ef7d)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <People size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Mechanics</h6>
                      <small className="text-muted">
                        Manage your garage team members
                      </small>
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {mechanics.map((m, i) => (
                      <Badge
                        key={i}
                        bg="light"
                        text="dark"
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                        style={{
                          fontSize: 13,
                          background: "#f8f9fc",
                          border: "1px solid #e3e6f0",
                        }}
                      >
                        <Star size={12} style={{ color: "#f6c23e" }} /> {m}
                        <X
                          size={12}
                          style={{ cursor: "pointer", color: "#dc3545" }}
                          onClick={() =>
                            setMechanics(mechanics.filter((_, j) => j !== i))
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                  <div className="d-flex gap-2">
                    <Form.Control
                      placeholder="Add mechanic name"
                      value={newMechanic}
                      onChange={(e) => setNewMechanic(e.target.value)}
                      size="sm"
                      style={{ borderRadius: 10 }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newMechanic) {
                          setMechanics([...mechanics, newMechanic]);
                          setNewMechanic("");
                        }
                      }}
                    />
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="rounded-pill px-3"
                      onClick={() => {
                        if (newMechanic) {
                          setMechanics([...mechanics, newMechanic]);
                          setNewMechanic("");
                        }
                      }}
                      style={{ borderColor: accentColor, color: accentColor }}
                    >
                      <Plus /> Add
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {category === "turf" && (
        <>
          <Row className="g-3 mb-4">
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #11998e, #38ef7d)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #11998e, #38ef7d)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <Tree size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Turf Details</h6>
                      <small className="text-muted">
                        Basic turf information
                      </small>
                    </div>
                  </div>
                  <Row className="g-3">
                    <Col md={6}>
                      <Form.Label className="small fw-medium text-muted">
                        Turf Size
                      </Form.Label>
                      <Form.Select
                        value={turfSize}
                        onChange={(e) => setTurfSize(e.target.value)}
                        size="sm"
                        style={{ borderRadius: 8 }}
                      >
                        <option value="">Select size</option>
                        {(
                          turfOptions?.court_size || [
                            "5v5",
                            "6v6",
                            "7v7",
                            "11v11",
                          ]
                        ).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col md={6}>
                      <Form.Label className="small fw-medium text-muted">
                        Ground Type
                      </Form.Label>
                      <Form.Select
                        value={groundType}
                        onChange={(e) => setGroundType(e.target.value)}
                        size="sm"
                        style={{ borderRadius: 8 }}
                      >
                        <option value="">Select type</option>
                        {(
                          turfOptions?.ground_type || [
                            "Artificial Grass",
                            "Natural Grass",
                            "Hard Court",
                            "Clay",
                          ]
                        ).map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #4facfe, #00f2fe)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #4facfe, #00f2fe)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <Gear size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Sports</h6>
                      <small className="text-muted">
                        Select sports offered at your turf
                      </small>
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {(
                      turfOptions?.sport || [
                        "Football",
                        "Cricket",
                        "Badminton",
                        "Basketball",
                        "Tennis",
                        "Volleyball",
                        "Pickle Ball",
                      ]
                    ).map((sport) => {
                      const selected = sportTypes.includes(sport);
                      return (
                        <Button
                          key={sport}
                          variant={selected ? "primary" : "outline-secondary"}
                          size="sm"
                          className="rounded-pill px-3 text-capitalize"
                          style={
                            selected
                              ? {
                                  background:
                                    "linear-gradient(135deg, #11998e, #38ef7d)",
                                  border: "none",
                                }
                              : {}
                          }
                          onClick={() => toggleSportType(sport)}
                        >
                          {sport}
                        </Button>
                      );
                    })}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row className="g-3 mb-4">
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: "linear-gradient(90deg, #f093fb, #f5576c)",
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: "linear-gradient(135deg, #f093fb, #f5576c)",
                        width: 50,
                        height: 50,
                      }}
                    >
                      <Gear size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">Amenities</h6>
                      <small className="text-muted">
                        Select amenities available at your turf
                      </small>
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {(
                      turfOptions?.amenity || [
                        "Parking",
                        "Floodlights",
                        "Changing Room",
                        "Washroom",
                        "Drinking Water",
                        "Seating Area",
                        "Cafeteria",
                        "First Aid",
                      ]
                    ).map((amenity) => {
                      const selected = amenities.includes(amenity);
                      return (
                        <Button
                          key={amenity}
                          variant={selected ? "primary" : "outline-secondary"}
                          size="sm"
                          className="rounded-pill px-3"
                          style={
                            selected
                              ? {
                                  background:
                                    "linear-gradient(135deg, #f093fb, #f5576c)",
                                  border: "none",
                                }
                              : {}
                          }
                          onClick={() => toggleAmenity(amenity)}
                        >
                          {amenity}
                        </Button>
                      );
                    })}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card
                className="border-0 shadow-sm h-100"
                style={{ borderRadius: 14, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 4,
                    background: `linear-gradient(90deg, ${accentColor}, ${category === "salon" ? "#764ba2" : "#11998e"})`,
                  }}
                />
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        background: `linear-gradient(135deg, ${accentColor}, ${category === "salon" ? "#764ba2" : "#11998e"})`,
                        width: 50,
                        height: 50,
                      }}
                    >
                      <CurrencyRupee size={22} className="text-white" />
                    </div>
                    <div>
                      <h6 className="mb-0 fw-bold">
                        Configure Pricing & Duration
                      </h6>
                      <small className="text-muted">
                        Set price and time for each sport/amenity
                      </small>
                    </div>
                  </div>
                  {sportTypes.length === 0 && amenities.length === 0 ? (
                    <div className="text-center py-4">
                      <small className="text-muted">
                        Select sports or amenities above to configure pricing
                      </small>
                    </div>
                  ) : (
                    [...sportTypes, ...amenities].map((item, i) => {
                      const svc = services.find((s) => s.name === item);
                      return (
                        <div
                          key={i}
                          className="d-flex align-items-center gap-2 mb-2 p-2 rounded-3"
                          style={{
                            backgroundColor: "#f8f9fc",
                            transition: "background-color 0.2s",
                          }}
                        >
                          <div className="flex-grow-1">
                            <small
                              className="fw-medium d-block"
                              style={{ fontSize: 13, color: "#2c3e50" }}
                            >
                              {item}
                            </small>
                          </div>
                          <Form.Control
                            type="number"
                            placeholder="Price"
                            value={svc?.price || ""}
                            onChange={(e) =>
                              updateTurfServicePricing(
                                item,
                                "price",
                                e.target.value,
                              )
                            }
                            size="sm"
                            style={{
                              maxWidth: 90,
                              borderRadius: 8,
                              fontSize: 12,
                            }}
                          />
                          <Form.Control
                            type="number"
                            placeholder="Min"
                            value={svc?.duration_minutes || ""}
                            onChange={(e) =>
                              updateTurfServicePricing(
                                item,
                                "duration_minutes",
                                e.target.value,
                              )
                            }
                            size="sm"
                            style={{
                              maxWidth: 70,
                              borderRadius: 8,
                              fontSize: 12,
                            }}
                          />
                          {svc && (
                            <Button
                              variant="link"
                              size="sm"
                              className="p-0 text-danger"
                              onClick={() => removeTurfService(item)}
                            >
                              <Trash size={14} />
                            </Button>
                          )}
                        </div>
                      );
                    })
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {category === "restaurant" && (
        <Card
          className="border-0 shadow-sm mb-4"
          style={{ borderRadius: 14, overflow: "hidden" }}
        >
          <div
            style={{
              height: 4,
              background: "linear-gradient(90deg, #f093fb, #f5576c)",
            }}
          />
          <Card.Body className="p-4">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div
                className="p-3 rounded-3 d-flex align-items-center justify-content-center"
                style={{
                  background: "linear-gradient(135deg, #f093fb, #f5576c)",
                  width: 50,
                  height: 50,
                }}
              >
                <CupHot size={22} className="text-white" />
              </div>
              <div>
                <h5 className="mb-0 fw-bold">Restaurant Settings</h5>
                <small className="text-muted">
                  Cuisine types, seating capacity and dietary preferences
                </small>
              </div>
            </div>
            <Row className="g-4">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="small fw-medium text-muted">
                    Cuisine Types
                  </Form.Label>
                  <Form.Control
                    value={cuisineTypes}
                    onChange={(e) => setCuisineTypes(e.target.value)}
                    placeholder="e.g., Indian, Chinese, Italian"
                    style={{ borderRadius: 10, padding: "10px 14px" }}
                  />
                  <Form.Text className="text-muted" style={{ fontSize: 11 }}>
                    Separate multiple cuisines with commas
                  </Form.Text>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label className="small fw-medium text-muted">
                    Seating Capacity
                  </Form.Label>
                  <Form.Control
                    type="number"
                    value={seatingCapacity}
                    onChange={(e) => setSeatingCapacity(e.target.value)}
                    placeholder="e.g., 50"
                    style={{ borderRadius: 10, padding: "10px 14px" }}
                  />
                </Form.Group>
              </Col>
              <Col md={3} className="d-flex align-items-end">
                <div
                  className="p-3 rounded-3 w-100 d-flex align-items-center gap-3"
                  style={{
                    backgroundColor: "#f8f9fc",
                    border: "1px solid #e3e6f0",
                  }}
                >
                  <Form.Check
                    type="switch"
                    id="veg-switch"
                    checked={isVegOnly}
                    onChange={(e) => setIsVegOnly(e.target.checked)}
                    style={{ cursor: "pointer" }}
                  />
                  <div>
                    <label
                      htmlFor="veg-switch"
                      className="fw-medium d-block"
                      style={{
                        cursor: "pointer",
                        fontSize: 14,
                        color: "#2c3e50",
                      }}
                    >
                      Vegetarian Only
                    </label>
                    <small className="text-muted" style={{ fontSize: 11 }}>
                      Toggle if pure-veg restaurant
                    </small>
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      <div className="d-flex justify-content-end mt-4">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="px-5 rounded-pill d-flex align-items-center gap-2 shadow-sm border-0"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, ${category === "salon" ? "#764ba2" : category === "turf" ? "#11998e" : category === "garage" ? "#455A64" : "#f5576c"})`,
            padding: "10px 32px",
            fontSize: 15,
            transition: "transform 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.02)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          {saving ? (
            <>
              <Spinner size="sm" /> Saving...
            </>
          ) : (
            <>
              <CheckCircle size={18} /> Save All
            </>
          )}
        </Button>
      </div>

      <Modal
        show={showServiceModal}
        onHide={() => setShowServiceModal(false)}
        centered
        size="md"
      >
        <div style={{ borderRadius: 20, overflow: "hidden" }}>
          <div
            style={{
              height: 4,
              background: `linear-gradient(90deg, ${accentColor}, #764ba2)`,
            }}
          />
          <Modal.Header
            closeButton
            className="border-0 pb-0"
            style={{ padding: "24px 24px 0" }}
          >
            <Modal.Title
              className="fw-bold d-flex align-items-center gap-2"
              style={{ fontSize: 18 }}
            >
              <Gear size={18} style={{ color: accentColor }} />
              {editingIndex !== null ? "Edit Service" : "Add New Service"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ padding: "20px 24px" }}>
            <p className="text-muted mb-3" style={{ fontSize: 14 }}>
              {editingIndex !== null
                ? "Update the service details below"
                : "Fill in the details for the new service"}
            </p>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium text-muted">
                Service Name *
              </Form.Label>
              <Form.Control
                placeholder={
                  category === "garage"
                    ? "e.g. Oil Change, Tire Rotation, Brake Service"
                    : "e.g. Haircut, Facial, Manicure"
                }
                value={serviceForm.name}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, name: e.target.value })
                }
                style={{ borderRadius: 10, padding: "10px 14px" }}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-medium text-muted">
                Description
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Brief description of the service..."
                value={serviceForm.description}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    description: e.target.value,
                  })
                }
                style={{
                  borderRadius: 10,
                  padding: "10px 14px",
                  resize: "none",
                }}
              />
            </Form.Group>
            <Row className="g-2 mb-3">
              <Col>
                <Form.Label className="small fw-medium text-muted">
                  Price (₹) *
                </Form.Label>
                <Form.Control
                  type="number"
                  placeholder="500"
                  value={serviceForm.price}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, price: e.target.value })
                  }
                  style={{
                    borderRadius: 10,
                    padding: "10px 14px",
                    borderColor: accentColor,
                  }}
                />
              </Col>
              <Col>
                <Form.Label className="small fw-medium text-muted">
                  {category === "garage" ? "Duration (hrs)" : "Duration (min)"}
                </Form.Label>
                <Form.Control
                  type="number"
                  placeholder={category === "garage" ? "2" : "60"}
                  value={
                    category === "garage"
                      ? serviceForm.duration_minutes
                        ? String(
                            Math.round(
                              Number(serviceForm.duration_minutes) / 60,
                            ),
                          )
                        : ""
                      : serviceForm.duration_minutes
                  }
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      duration_minutes:
                        category === "garage"
                          ? e.target.value
                            ? String(Math.round(Number(e.target.value) * 60))
                            : ""
                          : e.target.value,
                    })
                  }
                  style={{ borderRadius: 10, padding: "10px 14px" }}
                />
              </Col>
            </Row>
            <div className="pt-2" style={{ borderTop: "1px solid #e3e6f0" }}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label className="small fw-medium text-muted mb-0">
                  Add-ons
                </Form.Label>
                <Button
                  variant="link"
                  size="sm"
                  className="p-0 text-decoration-none d-flex align-items-center gap-1"
                  style={{ color: accentColor, fontSize: 13 }}
                  onClick={addAddon}
                >
                  <Plus size={14} /> Add Add-on
                </Button>
              </div>
              {serviceForm.add_ons.length === 0 ? (
                <small className="text-muted" style={{ fontSize: 12 }}>
                  No add-ons yet
                </small>
              ) : (
                serviceForm.add_ons.map((a, i) => (
                  <div key={i} className="d-flex align-items-center gap-2 mb-2">
                    <Form.Control
                      placeholder="Name"
                      value={a.name}
                      onChange={(e) => updateAddon(i, "name", e.target.value)}
                      size="sm"
                      style={{ borderRadius: 8, fontSize: 13 }}
                    />
                    <Form.Control
                      type="number"
                      placeholder="Price"
                      value={a.price}
                      onChange={(e) => updateAddon(i, "price", e.target.value)}
                      size="sm"
                      style={{ borderRadius: 8, fontSize: 13, maxWidth: 100 }}
                    />
                    <Button
                      variant="link"
                      size="sm"
                      className="p-0 text-danger"
                      onClick={() => removeAddon(i)}
                    >
                      <X size={16} />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </Modal.Body>
          <Modal.Footer
            className="border-0 pt-0"
            style={{ padding: "0 24px 24px" }}
          >
            <div className="d-flex gap-2 w-100">
              <Button
                variant="outline-secondary"
                className="flex-fill rounded-pill"
                onClick={() => setShowServiceModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-fill rounded-pill d-flex align-items-center justify-content-center gap-2 border-0"
                style={{
                  background: `linear-gradient(135deg, ${accentColor}, #764ba2)`,
                  opacity: serviceForm.name && serviceForm.price ? 1 : 0.5,
                }}
                onClick={saveService}
                disabled={!serviceForm.name || !serviceForm.price}
              >
                <CheckCircle size={16} />
                {editingIndex !== null ? "Save Changes" : "Add Service"}
              </Button>
            </div>
          </Modal.Footer>
        </div>
      </Modal>
    </Container>
  );
};

export default Services;
