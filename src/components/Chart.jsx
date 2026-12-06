// src/components/Chart.jsx
import React, { memo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  LabelList,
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

const ChartComponent = ({ data, options = {} }) => {
  // If data is in the format of the provided response
  if (data && data.summary) {
    const {
      premium = 0,
      elite = 0,
      core = 0,
      new: newCustomers = 0,
    } = data.summary;

    const chartData = [
      { name: "Premium", value: premium, color: "#ff6384" },
      { name: "Elite", value: elite, color: "#ffce56" },
      { name: "Core", value: core, color: "#36a2eb" },
      { name: "New", value: newCustomers, color: "#4bc0c0" },
    ];

    // Filter out tiers with 0 values for cleaner display
    const filteredData = chartData.filter((item) => item.value > 0);
    const total = filteredData.reduce((sum, item) => sum + item.value, 0);

    return (
      <ErrorBoundary>
        <div style={{ height: "300px", position: "relative" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredData}
              layout="vertical"
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis
                dataKey="name"
                type="category"
                width={80}
                tick={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(value, name, props) => [
                  `${value} (${((value / total) * 100).toFixed(1)}%)`,
                  "Count",
                ]}
              />
              <Bar dataKey="value" name="Customers" radius={[0, 4, 4, 0]}>
                {filteredData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  formatter={(value) =>
                    `${value} (${((value / total) * 100).toFixed(0)}%)`
                  }
                  style={{ fill: "#000", fontSize: 12 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ErrorBoundary>
    );
  }

  // Fallback to original implementation if data is in the old format
  if (!data || !data.labels || !data.datasets) {
    return <div>No chart data available</div>;
  }

  // Transform Chart.js data format to Recharts format
  const chartData = data.labels.map((label, index) => {
    const dataPoint = { name: label };
    data.datasets.forEach((dataset) => {
      dataPoint[dataset.label] = dataset.data[index];
    });
    return dataPoint;
  });

  // Get colors from the first dataset
  const colors = data.datasets[0]?.backgroundColor || ["#8884d8"];

  return (
    <ErrorBoundary>
      <div style={{ height: "300px", position: "relative" }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            {data.datasets.map((dataset, index) => (
              <Bar
                key={dataset.label}
                dataKey={dataset.label}
                fill={Array.isArray(colors) ? colors[index] : colors}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ErrorBoundary>
  );
};

export default memo(ChartComponent);
