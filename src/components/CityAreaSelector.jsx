import React, { useEffect, useMemo, useState } from "react";
import { Col, Form, Row } from "react-bootstrap";
import { API_BASE_URL } from "../config/appConfig";

/**
 * Reusable City & Area selector backed by `/api/smart-leads/locations`.
 * Stores `Area, City` in `value` so Smart Lead matching works for both area and city.
 */
const CityAreaSelector = ({ value = "", onChange }) => {
  const [locations, setLocations] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedArea, setSelectedArea] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/smart-leads/locations`)
      .then((r) => r.json())
      .then((res) => {
        if (active && res?.status && Array.isArray(res.data)) {
          setLocations(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const cities = useMemo(() => {
    const set = new Set();
    locations.forEach((loc) => {
      if (loc.city) set.add(loc.city);
    });
    return Array.from(set).sort();
  }, [locations]);

  useEffect(() => {
    if (!locations.length) return;
    const raw = String(value || "").trim();
    if (!raw) {
      setSelectedCity("");
      setSelectedArea("");
      return;
    }
    const lower = raw.toLowerCase();
    const exactMatch = locations.find(
      (l) => `${l.area}, ${l.city}`.toLowerCase() === lower,
    );
    if (exactMatch) {
      setSelectedCity(exactMatch.city);
      setSelectedArea(exactMatch.area);
      return;
    }
    const areaMatch = locations.find((l) => l.area.toLowerCase() === lower);
    if (areaMatch) {
      setSelectedCity(areaMatch.city);
      setSelectedArea(areaMatch.area);
    }
  }, [value, locations]);

  const areasForCity = useMemo(() => {
    if (!selectedCity) return [];
    return locations
      .filter((l) => l.city === selectedCity)
      .map((l) => l.area);
  }, [locations, selectedCity]);

  const handleCityChange = (city) => {
    setSelectedCity(city);
    const firstArea = locations.find((l) => l.city === city)?.area || "";
    setSelectedArea(firstArea);
    if (city && firstArea) {
      onChange?.(`${firstArea}, ${city}`);
    } else if (city) {
      onChange?.(city);
    } else {
      onChange?.("");
    }
  };

  const handleAreaChange = (area) => {
    setSelectedArea(area);
    if (selectedCity && area) {
      onChange?.(`${area}, ${selectedCity}`);
    } else {
      onChange?.(area);
    }
  };

  if (!locations.length) {
    return (
      <Form.Control
        placeholder="e.g. Baner, Pune"
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value)}
        style={{ borderRadius: 10, padding: "10px 14px" }}
      />
    );
  }

  return (
    <div>
      <Row className="g-2">
        <Col md={6}>
          <Form.Select
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
            style={{ borderRadius: 10, padding: "10px 14px" }}
          >
            <option value="">Select City</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={6}>
          <Form.Select
            value={selectedArea}
            disabled={!selectedCity}
            onChange={(e) => handleAreaChange(e.target.value)}
            style={{ borderRadius: 10, padding: "10px 14px" }}
          >
            <option value="">Select Area</option>
            {areasForCity.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>
      {value && !selectedArea && (
        <div className="form-text text-muted">Current value: {value}</div>
      )}
    </div>
  );
};

export default CityAreaSelector;
