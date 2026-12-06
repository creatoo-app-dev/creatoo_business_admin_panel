import React, { useMemo, useState } from "react";

const qrContainerStyles = `
    .qr-page {
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        background: #f6f2fb;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        padding: 24px;
    }

    .qr-card {
        width: 100%;
        max-width: 480px;
        background: #fff;
        border-radius: 24px;
        padding: 32px;
        box-shadow: 0 30px 80px rgba(151, 89, 196, 0.15);
        text-align: center;
    }

    .qr-card h1 {
        color: #9759C4;
        margin-bottom: 12px;
        font-size: 28px;
    }

    .qr-card p {
        color: #6f6c76;
        margin-bottom: 24px;
    }

    .qr-input-wrapper {
        display: flex;
        gap: 12px;
        margin-bottom: 24px;
    }

    .qr-input-wrapper input {
        flex: 1;
        padding: 12px 16px;
        border-radius: 12px;
        border: 1px solid #d9d3e2;
        font-size: 16px;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    .qr-input-wrapper input:focus {
        border-color: #9759C4;
        box-shadow: 0 0 0 3px rgba(151, 89, 196, 0.15);
    }

    .qr-generate-btn {
        background: #9759C4;
        border: none;
        color: #fff;
        padding: 12px 20px;
        border-radius: 12px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease, background 0.2s ease;
    }

    .qr-generate-btn:disabled {
        background: #c3aed9;
        cursor: not-allowed;
    }

    .qr-generate-btn:not(:disabled):hover {
        transform: translateY(-1px);
    }

    .qr-preview {
        padding: 24px;
        border-radius: 20px;
        background: #f8f5fb;
        border: 1px dashed #d8c8ec;
    }

    .qr-url {
        margin-top: 16px;
        font-size: 14px;
        word-break: break-all;
        color: #4a4156;
    }

    .qr-hint {
        font-size: 14px;
        color: #d64545;
        margin-top: -12px;
        margin-bottom: 20px;
    }
`;

const getBaseOrigin = () => {
  if (typeof window === "undefined") {
    return "";
  }
  return window.location.origin;
};

const OPEN_APP_PATH = "/openapp";

const Generateqr = () => {
  const [restaurantId, setRestaurantId] = useState("");
  const [submittedId, setSubmittedId] = useState("");
  const [touched, setTouched] = useState(false);

  const isValidId = useMemo(
    () => /^\d+$/.test(restaurantId) && Number(restaurantId) > 0,
    [restaurantId],
  );

  const destinationUrl = useMemo(() => {
    if (!submittedId) {
      return "";
    }
    return `${getBaseOrigin()}${OPEN_APP_PATH}?id=${submittedId}`;
  }, [submittedId]);

  const qrSrc = useMemo(() => {
    if (!destinationUrl) {
      return "";
    }
    const encoded = encodeURIComponent(destinationUrl);
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encoded}`;
  }, [destinationUrl]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (!isValidId) {
      return;
    }
    setSubmittedId(restaurantId);
  };

  return (
    <div className="qr-page">
      <style>{qrContainerStyles}</style>
      <div className="qr-card">
        <h1>Creatoo QR Builder</h1>
        <p>
          Enter a restaurant ID to generate a QR that opens{" "}
          {`${OPEN_APP_PATH}?id=<id>`}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="qr-input-wrapper">
            <input
              type="text"
              inputMode="numeric"
              placeholder="e.g. 167"
              value={restaurantId}
              onChange={(e) => setRestaurantId(e.target.value.trim())}
            />
            <button
              type="submit"
              className="qr-generate-btn"
              disabled={!restaurantId}
            >
              Generate
            </button>
          </div>
        </form>

        {touched && !isValidId && (
          <div className="qr-hint">
            Please enter a valid positive numeric ID.
          </div>
        )}

        {qrSrc ? (
          <div className="qr-preview">
            <img
              src={qrSrc}
              alt={`QR for ${destinationUrl}`}
              width={240}
              height={240}
            />
            <div className="qr-url">{destinationUrl}</div>
          </div>
        ) : (
          <div className="qr-preview" style={{ color: "#9b8ab7" }}>
            QR preview will appear here
          </div>
        )}
      </div>
    </div>
  );
};

export default Generateqr;
