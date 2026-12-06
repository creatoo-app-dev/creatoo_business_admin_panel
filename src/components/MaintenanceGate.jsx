import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

// TODO: REPLACE WITH YOUR SUPABASE URL AND KEY
const supabaseUrl = "https://doiaukwuqscuwlaphoov.supabase.co";
const supabaseKey = "sb_publishable_MuKrg8yIZOnGxEMsvNBXmg_SPTz4x78";
const supabase = createClient(supabaseUrl, supabaseKey);

const MaintenanceGate = ({ children, tableName }) => {
  const [maintenanceState, setMaintenanceState] = useState({
    isMaintenance: false,
    showIcon: true,
    showText: true,
    message:
      "System Maintenance in Progress.\nWe are optimizing our backend infrastructure to improve your experience. Please check back in a few minutes.",
  });

  useEffect(() => {
    // Initial fetch
    const fetchState = async () => {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select("*")
          .limit(1)
          .single();

        if (data && !error) {
          setMaintenanceState((prev) => ({
            ...prev,
            isMaintenance: data.server_sync_mode === true,
            // Fallback to true if columns don't exist yet
            showIcon: data.show_icon !== undefined ? data.show_icon : true,
            showText: data.show_text !== undefined ? data.show_text : true,
            message: data.message || prev.message,
          }));
        }
      } catch (err) {
        // Silently fail
      }
    };

    fetchState();

    // Listen for realtime updates
    const subscription = supabase
      .channel("maintenance-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: tableName },
        (payload) => {
          if (payload.new) {
            setMaintenanceState((prev) => ({
              ...prev,
              isMaintenance: payload.new.server_sync_mode === true,
              showIcon:
                payload.new.show_icon !== undefined
                  ? payload.new.show_icon
                  : true,
              showText:
                payload.new.show_text !== undefined
                  ? payload.new.show_text
                  : true,
              message: payload.new.message || prev.message,
            }));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [tableName]);

  // If not in maintenance mode, show the normal app
  if (!maintenanceState.isMaintenance) {
    return children;
  }

  // Maintenance UI
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "#120E17",
        zIndex: 9999999,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 28px",
        boxSizing: "border-box",
      }}
    >
      {maintenanceState.showIcon && (
        <div
          style={{
            width: "80px",
            height: "80px",
            backgroundColor: "#221A2D",
            borderRadius: "50%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          {/* Using a simple SVG for the wrench/settings icon to avoid external library dependencies */}
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#B181E4"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </div>
      )}

      {maintenanceState.showText && maintenanceState.message && (
        <p
          style={{
            color: "white",
            fontSize: "16px",
            fontWeight: "500",
            lineHeight: "1.5",
            textAlign: "center",
            margin: 0,
            whiteSpace: "pre-wrap",
          }}
        >
          {maintenanceState.message}
        </p>
      )}
    </div>
  );
};

export default MaintenanceGate;
