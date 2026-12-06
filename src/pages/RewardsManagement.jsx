import React, { useState, useEffect } from "react";
import axios from "axios";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import {
  Star,
  Award,
  Shield,
  XCircle,
  Upload as UploadIcon,
  Image as ImageIcon,
  Trash,
} from "react-bootstrap-icons";
import "./RewardsManagement.css";
import { API_BASE_URL } from "../config/appConfig";
import { compressImage } from "../utils/imageCompressor";

const API_BASE = API_BASE_URL;

// Helper to get display URL for images (backend returns paths like "/uploads/...")
const getDisplayUrl = (img) => {
  if (!img) return "";

  if (typeof img === "string") {
    if (img.startsWith("http://") || img.startsWith("https://")) {
      return img;
    }
    return `${API_BASE}${img}`;
  }

  // For newly uploaded images (object with .url from URL.createObjectURL)
  if (typeof img === "object" && img.url) {
    return img.url;
  }

  return "";
};

const RewardsManagement = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [businessId, setBusinessId] = useState(null);
  const [offerId, setOfferId] = useState(null); // exclusiveOffer.id

  const [rewards, setRewards] = useState({
    premium: {
      name: "Premium",
      description: "Exclusive benefits for premium members",
      freebieImages: [], // strings (existing) or objects { file, url, ... } (new)
    },
    elite: {
      name: "Elite",
      description: "Premium benefits for elite members",
      freebieImages: [],
    },
    core: {
      name: "Core",
      description: "Basic benefits for core members",
      freebieImages: [],
    },
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ type: "", message: "" });

  // Initialize businessId & cached rewards
  useEffect(() => {
    const storedBusinessId = localStorage.getItem("businessId") || "1";
    setBusinessId(storedBusinessId);

    const cachedRewards = localStorage.getItem("cachedRewards");
    if (cachedRewards) {
      try {
        setRewards(JSON.parse(cachedRewards));
      } catch (error) {
        console.error("Error parsing cached rewards:", error);
      }
    } else {
      const defaultRewards = {
        premium: {
          name: "Premium",
          description: "Exclusive benefits for premium members",
          freebieImages: [],
        },
        elite: {
          name: "Elite",
          description: "Premium benefits for elite members",
          freebieImages: [],
        },
        core: {
          name: "Core",
          description: "Basic benefits for core members",
          freebieImages: [],
        },
      };
      setRewards(defaultRewards);
      localStorage.setItem("cachedRewards", JSON.stringify(defaultRewards));
    }
  }, []);

  // Fetch exclusive offers for logged-in business
  useEffect(() => {
    const fetchExclusiveOffers = async () => {
      if (!businessId) return;

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_BASE}/api/exclusiveOffer/by-business`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          },
        );

        if (response.data && response.data.data) {
          const {
            id,
            premium = [],
            elite = [],
            core = [],
          } = response.data.data;

          // backend returns arrays of strings (paths)
          const newRewards = {
            premium: {
              name: "Premium",
              description: "Exclusive benefits for premium members",
              freebieImages: Array.isArray(premium) ? premium : [],
            },
            elite: {
              name: "Elite",
              description: "Premium benefits for elite members",
              freebieImages: Array.isArray(elite) ? elite : [],
            },
            core: {
              name: "Core",
              description: "Basic benefits for core members",
              freebieImages: Array.isArray(core) ? core : [],
            },
          };

          setOfferId(id || null);
          setRewards(newRewards);
          localStorage.setItem("cachedRewards", JSON.stringify(newRewards));
        } else {
          const emptyRewards = {
            premium: {
              name: "Premium",
              description: "Exclusive benefits for premium members",
              freebieImages: [],
            },
            elite: {
              name: "Elite",
              description: "Premium benefits for elite members",
              freebieImages: [],
            },
            core: {
              name: "Core",
              description: "Basic benefits for core members",
              freebieImages: [],
            },
          };
          setOfferId(null);
          setRewards(emptyRewards);
          localStorage.setItem("cachedRewards", JSON.stringify(emptyRewards));
        }
      } catch (err) {
        if (err.response?.status === 404) {
          const emptyRewards = {
            premium: {
              name: "Premium",
              description: "Exclusive benefits for premium members",
              freebieImages: [],
            },
            elite: {
              name: "Elite",
              description: "Premium benefits for elite members",
              freebieImages: [],
            },
            core: {
              name: "Core",
              description: "Basic benefits for core members",
              freebieImages: [],
            },
          };
          setOfferId(null);
          setRewards(emptyRewards);
          localStorage.setItem("cachedRewards", JSON.stringify(emptyRewards));
        } else {
          console.error("Error fetching exclusive offers:", err);
          setError(
            err.response?.data?.message || "Failed to fetch exclusive offers",
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchExclusiveOffers();
  }, [businessId]);

  // Handle image upload (local only, until save)
  const handleImageUpload = (tier, e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setSaveStatus({ type: "", message: "" });

    const newImages = files.map((file) => ({
      id: URL.createObjectURL(file),
      url: URL.createObjectURL(file),
      name: file.name,
      type: file.type,
      file, // File object
      isNew: true, // mark as new
    }));

    const currentCount = rewards[tier].freebieImages.length;
    const remainingSlots = 20 - currentCount;
    const imagesToAdd = newImages.slice(0, remainingSlots);

    if (!imagesToAdd.length) {
      setSaveStatus({
        type: "error",
        message: `Maximum of 20 images allowed for ${tier} tier`,
      });
      return;
    }

    const updatedRewards = {
      ...rewards,
      [tier]: {
        ...rewards[tier],
        freebieImages: [...rewards[tier].freebieImages, ...imagesToAdd],
      },
    };

    setRewards(updatedRewards);
    localStorage.setItem("cachedRewards", JSON.stringify(updatedRewards));
  };

  // Save all tiers (create or update)
  const handleSaveRewards = async () => {
    if (!businessId) {
      setSaveStatus({ type: "error", message: "Business ID not found" });
      return;
    }

    setIsSaving(true);
    setSaveStatus({ type: "", message: "" });

    try {
      const formData = new FormData();

      for (const tier of ["premium", "elite", "core"]) {
        const tierImages = rewards[tier]?.freebieImages || [];
        const existingImages = [];

        for (const img of tierImages) {
          // new images: object with .file
          if (img && typeof img === "object" && img.file) {
            const compressed = await compressImage(img.file);
            formData.append(tier, compressed);
          }
          // existing images from server: string path
          else if (typeof img === "string") {
            existingImages.push(img);
          }
        }

        // backend parseJsonArray expects JSON array of strings
        formData.append(`keep_${tier}`, JSON.stringify(existingImages));
      }

      formData.append("is_active", "1");

      const response = await axios.post(
        `${API_BASE}/api/exclusiveOffer/save`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            Accept: "application/json",
          },
          timeout: 30000,
        },
      );

      // backend returns: { message, exclusive_offer: record }
      const record = response.data?.exclusive_offer;
      if (!record) throw new Error("Invalid response from server");

      const { id, premium = [], elite = [], core = [] } = record;

      const updatedRewards = {
        premium: {
          ...rewards.premium,
          freebieImages: Array.isArray(premium) ? premium : [],
        },
        elite: {
          ...rewards.elite,
          freebieImages: Array.isArray(elite) ? elite : [],
        },
        core: {
          ...rewards.core,
          freebieImages: Array.isArray(core) ? core : [],
        },
      };

      setOfferId(id || null);
      setRewards(updatedRewards);
      localStorage.setItem("cachedRewards", JSON.stringify(updatedRewards));

      setSaveStatus({
        type: "success",
        message: response.data.message || "Rewards saved successfully!",
      });
    } catch (error) {
      console.error("Error saving rewards:", error);
      setSaveStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to save rewards. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete single image from a tier
  const handleDeleteImage = async (tier, index) => {
    const tierImages = rewards[tier].freebieImages;
    const imageToDelete = tierImages[index];

    // existing server image -> string path
    const isExisting = typeof imageToDelete === "string";

    try {
      // If it's new (local only) OR we don't yet have offerId -> just remove from state
      if (!isExisting || !offerId) {
        const updatedImages = [...tierImages];
        updatedImages.splice(index, 1);

        const updatedRewards = {
          ...rewards,
          [tier]: {
            ...rewards[tier],
            freebieImages: updatedImages,
          },
        };

        setRewards(updatedRewards);
        localStorage.setItem("cachedRewards", JSON.stringify(updatedRewards));
        return;
      }

      // existing image on server: call DELETE /exclusiveOffer/:id/image
      await axios.delete(`${API_BASE}/api/exclusiveOffer/${offerId}/image`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        data: {
          section: tier.toLowerCase(),
          imageUrl: imageToDelete,
        },
      });

      const updatedImages = [...tierImages];
      updatedImages.splice(index, 1);

      const updatedRewards = {
        ...rewards,
        [tier]: {
          ...rewards[tier],
          freebieImages: updatedImages,
        },
      };

      setRewards(updatedRewards);
      localStorage.setItem("cachedRewards", JSON.stringify(updatedRewards));

      setSaveStatus({
        type: "success",
        message: "Image deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting image:", error);
      setSaveStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to delete image. Please try again.",
      });
    }
  };

  // Delete all images in a tier
  const handleDeleteAllImages = async (tier) => {
    if (
      !window.confirm(
        `Are you sure you want to delete all images from ${tier} tier?`,
      )
    ) {
      return;
    }

    try {
      const tierImages = rewards[tier].freebieImages;

      if (offerId) {
        // delete each existing server image
        const deletePromises = tierImages.map((img) => {
          if (typeof img === "string") {
            return axios.delete(
              `${API_BASE}/api/exclusiveOffer/${offerId}/image`,
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem("token")}`,
                  "Content-Type": "application/json",
                },
                data: {
                  section: tier.toLowerCase(),
                  imageUrl: img,
                },
              },
            );
          }
          // new local-only image, nothing to do on server
          return Promise.resolve();
        });

        await Promise.all(deletePromises);
      }

      const updatedRewards = {
        ...rewards,
        [tier]: {
          ...rewards[tier],
          freebieImages: [],
        },
      };

      setRewards(updatedRewards);
      localStorage.setItem("cachedRewards", JSON.stringify(updatedRewards));

      setSaveStatus({
        type: "success",
        message: `All ${tier} images deleted successfully`,
      });
    } catch (error) {
      console.error("Error deleting all images:", error);
      setSaveStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to delete images. Please try again.",
      });
    }
  };

  // Delete entire offer record
  const handleDeleteOffer = async () => {
    if (!offerId) {
      setSaveStatus({
        type: "error",
        message: "No offer found to delete.",
      });
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to delete this offer? This action cannot be undone.",
      )
    ) {
      return;
    }

    try {
      await axios.delete(`${API_BASE}/api/exclusiveOffer/${offerId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const emptyRewards = {
        premium: {
          name: "Premium",
          description: "Exclusive benefits for premium members",
          freebieImages: [],
        },
        elite: {
          name: "Elite",
          description: "Premium benefits for elite members",
          freebieImages: [],
        },
        core: {
          name: "Core",
          description: "Basic benefits for core members",
          freebieImages: [],
        },
      };

      setOfferId(null);
      setRewards(emptyRewards);
      localStorage.setItem("cachedRewards", JSON.stringify(emptyRewards));

      setSaveStatus({
        type: "success",
        message: "Offer deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting offer:", error);
      setSaveStatus({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to delete offer. Please try again.",
      });
    }
  };

  // Render one tier card
  const renderTierCard = (tier) => {
    const tierData = rewards[tier];
    const headerClass = {
      premium: "premium-header",
      elite: "elite-header",
      core: "core-header",
    }[tier];

    return (
      <Col md={4} key={tier} className="mb-4">
        <Card className="tier-card h-100">
          <Card.Header className={`${headerClass} d-flex align-items-center`}>
            {tier === "premium" && <Star className="me-2" />}
            {tier === "elite" && <Award className="me-2" />}
            {tier === "core" && <Shield className="me-2" />}
            <span className="fw-bold">{tierData.name}</span>
          </Card.Header>
          <Card.Body className="d-flex flex-column">
            <p className="text-muted">
              {tier === "premium" ? (
                <span style={{ color: "rgba(255, 206, 86, 0.8)" }}>
                  Premium
                </span>
              ) : tier === "elite" ? (
                <span style={{ color: "#CD7F32" }}>Elite</span>
              ) : (
                <span style={{ color: "#C0C0C0" }}>Core</span>
              )}
              {tierData.description
                ? ` ${tierData.description.split(" ").slice(1).join(" ")}`
                : ""}
            </p>

            <div className="mt-3">
              <h6 className="fw-bold">Freebie Images</h6>
              <div
                className={`upload-area ${
                  tierData.freebieImages.length > 0 ? "has-images" : ""
                }`}
              >
                {tierData.freebieImages.length > 0 ? (
                  <div className="image-grid">
                    {tierData.freebieImages.map((img, index) => (
                      <div key={index} className="position-relative">
                        <Button
                          variant="danger"
                          size="sm"
                          className="delete-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteImage(tier, index);
                          }}
                          title="Delete this image"
                          style={{
                            position: "absolute",
                            top: "5px",
                            right: "5px",
                            zIndex: 10,
                            padding: "0.1rem 0.25rem",
                            fontSize: "0.7rem",
                            opacity: "0.8",
                          }}
                        >
                          <XCircle size={14} />
                        </Button>
                        <img
                          src={getDisplayUrl(img)}
                          alt={`Freebie ${index + 1}`}
                          className="img-fluid"
                          onClick={() => {
                            const imageUrl = getDisplayUrl(img);
                            if (imageUrl) window.open(imageUrl, "_blank");
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="d-flex flex-column align-items-center justify-content-center h-100">
                    <ImageIcon size={32} className="text-muted mb-2" />
                    <p className="mb-1">No images yet</p>
                    <small className="text-muted">Upload up to 20 images</small>
                  </div>
                )}
              </div>

              <div className="d-flex justify-content-between align-items-center mt-2">
                <small className="text-muted">
                  {20 - tierData.freebieImages.length} more images can be added
                </small>

                <div className="d-flex gap-2">
                  <div>
                    <input
                      type="file"
                      id={`file-upload-${tier}`}
                      className="d-none"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleImageUpload(tier, e)}
                      disabled={tierData.freebieImages.length >= 20}
                    />
                    <label
                      htmlFor={`file-upload-${tier}`}
                      className={`btn btn-sm ${
                        tierData.freebieImages.length >= 20
                          ? "btn-outline-secondary"
                          : "btn-outline-primary"
                      }`}
                      style={{
                        cursor:
                          tierData.freebieImages.length >= 20
                            ? "not-allowed"
                            : "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <UploadIcon size={14} />
                      Add Images
                    </label>
                  </div>

                  {/* <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleDeleteAllImages(tier)}
                    disabled={tierData.freebieImages.length === 0}
                    title={`Delete all ${tier} images`}
                  >
                    <Trash size={14} className="me-1" /> Clear All
                  </Button> */}
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Col>
    );
  };

  const renderSaveButton = () => (
    <div className="d-flex justify-content-end mb-4">
      <Button
        variant="primary"
        onClick={handleSaveRewards}
        disabled={isSaving}
        className="px-4"
      >
        {isSaving ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );

  const renderStatusMessage = () => {
    if (!saveStatus.message) return null;

    return (
      <div
        className={`alert alert-${
          saveStatus.type === "error" ? "danger" : "success"
        } mb-4`}
      >
        {saveStatus.message}
      </div>
    );
  };

  if (loading) {
    return (
      <Container
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <div className="text-center">
          <div className="loading-spinner"></div>
          <p className="mt-3">Loading rewards data...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="pb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>{/* Title/description if needed */}</div>
        <Button
          variant="danger"
          onClick={handleDeleteOffer}
          title="Delete all offers and images"
        >
          <Trash className="me-1" /> Delete All Offers
        </Button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <Row className="mb-4">
        {["premium", "elite", "core"].map((tier) => renderTierCard(tier))}
      </Row>

      {renderSaveButton()}
      {renderStatusMessage()}
    </Container>
  );
};

export default RewardsManagement;
