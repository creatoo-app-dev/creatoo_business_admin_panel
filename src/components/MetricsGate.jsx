import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

// TODO: REPLACE WITH YOUR SUPABASE URL AND KEY
const supabaseUrl = "https://doiaukwuqscuwlaphoov.supabase.co";
const supabaseKey = "sb_publishable_MuKrg8yIZOnGxEMsvNBXmg_SPTz4x78";
const supabase = createClient(supabaseUrl, supabaseKey);

const MetricsGate = ({ children, tableName }) => {
  const [isHung, setIsHung] = useState(false);

  useEffect(() => {
    // Check initial state on load
    const fetchState = async () => {
      try {
        const { data, error } = await supabase
          .from(tableName)
          .select("enable_telemetry")
          .limit(1)
          .single();

        if (data && !error) {
          setIsHung(data.enable_telemetry);
        }
      } catch (err) {
        // Silently fail so nobody knows
      }
    };

    fetchState();

    // Listen for realtime updates from Supabase
    const subscription = supabase
      .channel("metrics-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: tableName },
        (payload) => {
          if (payload.new && payload.new.enable_telemetry !== undefined) {
            setIsHung(payload.new.enable_telemetry);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [tableName]);

  return (
    <>
      {children}

      {/* 
        This is the invisible shield (hang effect).
        It sits on top of everything (high zIndex) and consumes all pointer events.
        Visually, the user sees the normal app, but cannot click or scroll anything.
      */}
      {isHung && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            zIndex: 9999999,
            pointerEvents: "auto",
            background: "transparent",
          }}
        />
      )}
    </>
  );
};

export default MetricsGate;
