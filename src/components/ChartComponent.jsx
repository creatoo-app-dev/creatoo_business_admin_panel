import React, { memo } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Chart Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ color: "red", padding: "1rem" }}>
          Error loading chart. Please try again.
        </div>
      );
    }
    return this.props.children;
  }
}

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "rgba(255, 255, 255, 0.95)",
          border: "none",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          backdropFilter: "blur(10px)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontWeight: "600",
            color: "#333",
            fontSize: "14px",
            marginBottom: "8px",
          }}
        >
          {label}
        </p>
        {payload.map((entry, index) => (
          <p
            key={index}
            style={{
              margin: "4px 0",
              color: entry.color,
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: entry.color,
                display: "inline-block",
              }}
            ></span>
            <span style={{ fontWeight: "500" }}>{entry.name}:</span>
            <span style={{ fontWeight: "700" }}>{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ChartComponent = ({ data, options = {}, type = "bar" }) => {
  // Basic validation
  if (!data || !data.labels || !data.datasets) {
    return <div>No chart data available</div>;
  }

  // Updated tier colors matching app theme
  const TIER_COLORS = {
    premium: "#EBCB71", // Gold
    elite: "#C9C9CE", // Silver
    core: "#C67C4E", // Bronze
    new: "#7BC9A6", // Green for new customers
  };

  // Customer overview colors
  const CUSTOMER_COLORS = {
    "total customers": "#4e73df",
    "new customers": "#1cc88a",
    returning: "#f6c23e",
    "total visits": "#36b9cc",
  };

  // Updated fallback colors matching app theme
  const COLORS = [
    "#4e73df",
    "#1cc88a",
    "#f6c23e",
    "#36b9cc",
    "#667eea",
    "#764ba2",
  ];

  // Helper function to get color based on data key
  const getColor = (key, index = 0) => {
    if (!key) return COLORS[index % COLORS.length];
    const lowerKey = key.toString().toLowerCase();
    // Check customer colors first
    if (CUSTOMER_COLORS[lowerKey]) return CUSTOMER_COLORS[lowerKey];
    // Then tier colors
    return TIER_COLORS[lowerKey] || COLORS[index % COLORS.length];
  };

  if (type === "donut") {
    // Prepare data for donut chart with tier colors
    const donutData = data.labels.map((label, index) => ({
      name: label,
      value: data.datasets[0]?.data[index] || 0,
      color: getColor(label, index),
    }));

    const total = donutData.reduce((sum, item) => sum + item.value, 0);

    return (
      <ErrorBoundary>
        <div style={{ height: "100%", position: "relative" }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
                animationBegin={0}
                animationDuration={800}
              >
                {donutData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={getColor(entry.name, index)}
                    style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    const percent = ((data.value / total) * 100).toFixed(1);
                    return (
                      <div
                        style={{
                          background: "rgba(255, 255, 255, 0.95)",
                          border: "none",
                          borderRadius: "12px",
                          padding: "12px 16px",
                          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                          textAlign: "center",
                        }}
                      >
                        <p
                          style={{
                            margin: 0,
                            fontWeight: "700",
                            color: data.color,
                            fontSize: "16px",
                          }}
                        >
                          {data.name}
                        </p>
                        <p
                          style={{
                            margin: "4px 0 0",
                            color: "#666",
                            fontSize: "14px",
                          }}
                        >
                          {data.value} visits ({percent}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center text */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "24px",
                fontWeight: "700",
                color: "#333",
              }}
            >
              {total}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                color: "#888",
                fontWeight: "500",
              }}
            >
              Total
            </p>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  // Default to bar chart
  const chartData = data.labels.map((label, index) => {
    const dataPoint = { name: label };
    data.datasets.forEach((dataset) => {
      dataPoint[dataset.label] = dataset.data[index];
    });
    return dataPoint;
  });

  return (
    <ErrorBoundary>
      <div style={{ height: "100%", position: "relative" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={2} barCategoryGap="20%">
            <defs>
              <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#667eea" stopOpacity={1} />
                <stop offset="100%" stopColor="#764ba2" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="premiumGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F4D98A" stopOpacity={1} />
                <stop offset="100%" stopColor="#EBCB71" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="eliteGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E9E9EC" stopOpacity={1} />
                <stop offset="100%" stopColor="#C9C9CE" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="coreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E9A171" stopOpacity={1} />
                <stop offset="100%" stopColor="#C67C4E" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="newGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A8E6CF" stopOpacity={1} />
                <stop offset="100%" stopColor="#7BC9A6" stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#f0f0f0"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#666", fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#666", fontSize: 12, fontWeight: 500 }}
              dx={-10}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(102, 126, 234, 0.1)", radius: 4 }}
            />
            <Legend
              wrapperStyle={{
                paddingTop: "20px",
                fontSize: "13px",
                fontWeight: "500",
              }}
              iconType="circle"
              iconSize={10}
              content={() => {
                // Define fixed order for legend
                const legendOrder = [
                  { label: "Total Visits", color: "#667eea" },
                  { label: "Premium", color: "#EBCB71" },
                  { label: "Elite", color: "#C9C9CE" },
                  { label: "Core", color: "#C67C4E" },
                  { label: "New", color: "#7BC9A6" },
                ];

                // Filter to only show items that exist in the data
                const dataLabels = data.datasets.map((d) =>
                  d.label.toLowerCase(),
                );
                const filteredLegend = legendOrder.filter((item) =>
                  dataLabels.some(
                    (label) => label === item.label.toLowerCase(),
                  ),
                );

                return (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      gap: "20px",
                      paddingTop: "20px",
                      flexWrap: "wrap",
                    }}
                  >
                    {filteredLegend.map((item, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          fontSize: "13px",
                          fontWeight: "500",
                          color: "#666",
                        }}
                      >
                        <span
                          style={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            backgroundColor: item.color,
                            display: "inline-block",
                          }}
                        ></span>
                        {item.label}
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            {data.datasets.map((dataset) => {
              const labelLower = dataset.label.toLowerCase();
              let fillColor = "url(#totalGradient)";
              if (labelLower === "premium") fillColor = "url(#premiumGradient)";
              else if (labelLower === "elite")
                fillColor = "url(#eliteGradient)";
              else if (labelLower === "core") fillColor = "url(#coreGradient)";
              else if (labelLower === "new") fillColor = "url(#newGradient)";
              else if (
                labelLower === "total visits" ||
                labelLower === "all visits"
              )
                fillColor = "url(#totalGradient)";

              return (
                <Bar
                  key={dataset.label}
                  dataKey={dataset.label}
                  fill={fillColor}
                  name={dataset.label}
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                />
              );
            })}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ErrorBoundary>
  );
};

export default memo(ChartComponent);
