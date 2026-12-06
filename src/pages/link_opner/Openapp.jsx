import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const PACKAGE_NAME = "com.creatoo.app";
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`;

const RESTAURANT_NAMES = {
  167: "Goldfarms",
  184: "FATOUSH",
  476: "Sarovarr Multicuisine Restaurant",
};

const pageStyles = `
    .openapp-root {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: linear-gradient(135deg, #9759C4 0%, #E1BEE7 100%);
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 20px;
    }

    .openapp-root * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    .openapp-card {
        background: white;
        border-radius: 24px;
        padding: 40px 30px;
        max-width: 400px;
        width: 100%;
        text-align: center;
        box-shadow: 0 20px 60px rgba(151, 89, 196, 0.3);
        animation: openapp-fade-in 0.5s ease-in;
    }

    @keyframes openapp-fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .openapp-logo {
        font-size: 80px;
        margin-bottom: 24px;
        animation: openapp-float 3s ease-in-out infinite;
    }

    @keyframes openapp-float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-20px); }
    }

    .openapp-card h1 {
        color: #9759C4;
        font-size: 32px;
        margin-bottom: 16px;
        font-weight: 700;
    }

    .openapp-card p {
        color: #9C9C9C;
        font-size: 16px;
        margin-bottom: 8px;
        line-height: 1.6;
    }

    .openapp-restaurant-name {
        font-weight: 600;
        color: #9759C4;
    }

    .openapp-fallback-btn {
        display: inline-block;
        background: #9759C4;
        color: white;
        padding: 14px 32px;
        border-radius: 12px;
        text-decoration: none;
        font-weight: 600;
        font-size: 16px;
        margin-top: 20px;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(151, 89, 196, 0.3);
        border: none;
        cursor: pointer;
    }

    .openapp-fallback-btn:hover {
        background: #7D4AA3;
        transform: translateY(-2px);
    }

    .openapp-dots {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-top: 24px;
    }

    .openapp-dot {
        width: 12px;
        height: 12px;
        background: #9759C4;
        border-radius: 50%;
        animation: openapp-bounce 1.4s ease-in-out infinite;
    }

    .openapp-dot:nth-child(2) {
        animation-delay: 0.2s;
    }

    .openapp-dot:nth-child(3) {
        animation-delay: 0.4s;
    }

    @keyframes openapp-bounce {
        0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
        40% { transform: scale(1.2); opacity: 1; }
    }

    .openapp-status {
        color: #9759C4;
        font-weight: 500;
        margin-top: 20px;
        font-size: 15px;
        min-height: 20px;
    }

    .openapp-debug {
        margin-top: 20px;
        padding: 10px;
        background: #f0f0f0;
        border-radius: 8px;
        font-size: 12px;
        color: #666;
        text-align: left;
        word-break: break-all;
        max-height: 200px;
        overflow-y: auto;
    }

    .openapp-error {
        background: #fee;
        color: #c33;
        padding: 12px;
        border-radius: 8px;
        margin-top: 16px;
    }

    .openapp-success {
        background: #efe;
        color: #3a3;
        padding: 12px;
        border-radius: 8px;
        margin-top: 16px;
    }
`;

const extractBusinessId = (loc) => {
  if (!loc) {
    return "167";
  }

  const { href, pathname, search, hash } = loc;

  console.log("🔍 Extracting business ID from:", {
    url: href,
    pathname,
    search,
    hash,
  });

  const restaurantMatch = pathname.match(/\/restaurant\/(\d+)/);
  if (restaurantMatch?.[1]) {
    console.log("✅ Found in /restaurant/ path:", restaurantMatch[1]);
    return restaurantMatch[1];
  }

  const shortMatch = pathname.match(/\/r\/(\d+)/);
  if (shortMatch?.[1]) {
    console.log("✅ Found in /r/ path:", shortMatch[1]);
    return shortMatch[1];
  }

  const params = new URLSearchParams(search);
  if (params.has("business_id")) {
    const id = params.get("business_id");
    console.log("✅ Found in query param business_id:", id);
    return id;
  }
  if (params.has("id")) {
    const id = params.get("id");
    console.log("✅ Found in query param id:", id);
    return id;
  }

  if (hash && hash.length > 1) {
    const hashValue = hash.substring(1);
    if (/^\d+$/.test(hashValue)) {
      console.log("✅ Found in hash:", hashValue);
      return hashValue;
    }
  }

  const pathSegments = pathname
    .split("/")
    .filter((segment) => segment.length > 0);
  for (const segment of pathSegments) {
    if (/^\d+$/.test(segment)) {
      console.log("✅ Found numeric segment in path:", segment);
      return segment;
    }
  }

  console.log("⚠️ No business ID found - using TEST ID: 167");
  return "167";
};

const validateBusinessId = (id) => {
  if (!id) {
    return false;
  }
  const numId = parseInt(id, 10);
  return !Number.isNaN(numId) && numId > 0;
};

const getPlatform = () => {
  if (typeof navigator === "undefined") {
    return "desktop";
  }
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) {
    return "android";
  }
  if (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) {
    return "ios";
  }
  return "desktop";
};

const buildDebugInfo = ({
  runtimeLocation,
  businessId,
  valid,
  platformType,
  deepLink,
}) => {
  if (!runtimeLocation) {
    return "";
  }

  const userAgent =
    typeof navigator !== "undefined" ? navigator.userAgent : "Unavailable";
  const intentLine =
    platformType === "android"
      ? `Intent URI: intent://restaurant/${businessId}/payment#Intent;scheme=creatoo;package=${PACKAGE_NAME};end;<br>`
      : "";

  return `
        <strong>🔍 Debug Info:</strong><br>
        Full URL: ${runtimeLocation.href}<br>
        Pathname: ${runtimeLocation.pathname}<br>
        Search: ${runtimeLocation.search}<br>
        Hash: ${runtimeLocation.hash}<br>
        <strong>Business ID: ${businessId || "NOT FOUND"}</strong><br>
        Valid: ${valid ? "✅" : "❌"}<br>
        Platform: ${platformType}<br>
        Deep Link: <strong>${deepLink}</strong><br>
        ${intentLine}
        User Agent: ${userAgent.substring(0, 60)}...
    `;
};

const Openapp = () => {
  const location = useLocation();
  const timeoutsRef = useRef([]);

  const [businessId, setBusinessId] = useState("167");
  const [isValid, setIsValid] = useState(false);
  const [platform, setPlatform] = useState("desktop");
  const [standardDeepLink, setStandardDeepLink] = useState("creatoo://open");
  const [ui, setUi] = useState({
    message: "Please wait a moment",
    status: "",
    restaurantName: "",
    success: "",
    error: "",
    showFallback: false,
    fallbackText: "Install App",
    showDots: true,
    debugHtml: "",
  });

  const scheduleTimeout = useCallback((cb, delay) => {
    if (typeof window === "undefined") {
      return undefined;
    }
    const timeoutId = window.setTimeout(cb, delay);
    timeoutsRef.current.push(timeoutId);
    return timeoutId;
  }, []);

  const clearScheduledTimeouts = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    timeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    timeoutsRef.current = [];
  }, []);

  const showPlayStoreFallback = useCallback(
    (platformType) => {
      setUi((prev) => ({
        ...prev,
        status: "📲 App not installed?",
        message: "Redirecting to Play Store...",
        showFallback: true,
        fallbackText:
          platformType === "desktop" ? "View on Play Store" : "Install App",
      }));

      if (platformType !== "desktop") {
        scheduleTimeout(() => {
          console.log("🏪 Auto-redirecting to Play Store");
          window.location.href = PLAY_STORE_URL;
        }, 1500);
      }
    },
    [scheduleTimeout],
  );

  const attemptAppOpen = useCallback(
    (id, valid, platformType, deepLink) => {
      setUi((prev) => ({
        ...prev,
        status: valid ? "✨ Opening restaurant..." : "⚠️ Opening app...",
      }));

      console.log("📱 Attempting to open app...");

      if (platformType === "android") {
        const intentUri = `intent://restaurant/${id}/payment#Intent;scheme=creatoo;package=${PACKAGE_NAME};S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end;`;
        console.log("🤖 Using Android Intent URI:", intentUri);
        window.location.href = intentUri;

        scheduleTimeout(() => {
          console.log("🔄 Backup: Trying standard deep link");
          window.location.href = deepLink;
        }, 500);
      } else if (platformType === "ios") {
        console.log("🍎 Using iOS deep link");
        if (typeof document !== "undefined") {
          const iframe = document.createElement("iframe");
          iframe.style.display = "none";
          iframe.src = deepLink;
          document.body.appendChild(iframe);
        }

        scheduleTimeout(() => {
          window.location.href = deepLink;
        }, 100);
      } else {
        console.log("💻 Desktop detected - showing Play Store link");
        showPlayStoreFallback(platformType);
        return;
      }

      scheduleTimeout(() => {
        showPlayStoreFallback(platformType);
      }, 2500);
    },
    [scheduleTimeout, showPlayStoreFallback],
  );

  useEffect(() => {
    return () => {
      clearScheduledTimeouts();
    };
  }, [clearScheduledTimeouts]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const runtimeLocation = window.location;
    const id = extractBusinessId(runtimeLocation);
    const valid = validateBusinessId(id);
    const platformType = getPlatform();
    const deepLink = valid
      ? `creatoo://restaurant/${id}/payment`
      : "creatoo://open";

    setBusinessId(id);
    setIsValid(valid);
    setPlatform(platformType);
    setStandardDeepLink(deepLink);

    setUi((prev) => ({
      ...prev,
      message:
        platformType === "desktop"
          ? "Scan with your mobile device"
          : "Please wait a moment",
      status:
        platformType === "desktop"
          ? "📱 This link works on phones"
          : prev.status,
      restaurantName: valid ? RESTAURANT_NAMES[id] || `Restaurant #${id}` : "",
      success: valid ? `✅ Restaurant ID: ${id} found!` : "",
      error: valid
        ? ""
        : "⚠️ No restaurant ID found in URL. Using default (167).",
      showDots: platformType !== "desktop",
      debugHtml: buildDebugInfo({
        runtimeLocation,
        businessId: id,
        valid,
        platformType,
        deepLink,
      }),
    }));

    if (platformType === "desktop") {
      showPlayStoreFallback(platformType);
    } else {
      scheduleTimeout(() => {
        attemptAppOpen(id, valid, platformType, deepLink);
      }, 300);
    }
  }, [
    attemptAppOpen,
    scheduleTimeout,
    showPlayStoreFallback,
    location.pathname,
    location.search,
    location.hash,
  ]);

  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") {
      return undefined;
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.log("✅ App likely opened successfully!");
        setUi((prev) => ({
          ...prev,
          status: "✅ Opening restaurant...",
        }));
      }
    };

    const handleBlur = () => {
      console.log("✅ Page lost focus - app may have opened");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  const handleFallbackClick = () => {
    if (typeof window !== "undefined") {
      window.location.href = PLAY_STORE_URL;
    }
  };

  return (
    <div className="openapp-root">
      <style>{pageStyles}</style>
      <div className="openapp-card">
        <div className="openapp-logo" role="img" aria-label="Restaurant plate">
          🍽️
        </div>
        <h1>Opening Creatoo</h1>
        <p>{ui.message}</p>
        {ui.restaurantName && (
          <p className="openapp-restaurant-name">{ui.restaurantName}</p>
        )}

        <div
          className="openapp-dots"
          style={{ display: ui.showDots ? "flex" : "none" }}
        >
          <div className="openapp-dot" />
          <div className="openapp-dot" />
          <div className="openapp-dot" />
        </div>

        <p className="openapp-status">{ui.status}</p>

        {ui.error && <div className="openapp-error">{ui.error}</div>}
        {ui.success && <div className="openapp-success">{ui.success}</div>}

        {ui.showFallback && (
          <button
            type="button"
            className="openapp-fallback-btn"
            onClick={handleFallbackClick}
          >
            {ui.fallbackText}
          </button>
        )}

        <div
          className="openapp-debug"
          dangerouslySetInnerHTML={{ __html: ui.debugHtml }}
        />
      </div>
    </div>
  );
};

export default Openapp;
