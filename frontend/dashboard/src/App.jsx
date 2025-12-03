import React, { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip
);

// services we are simulating in load-generator
const SERVICES = ["user-service", "auth-service", "payment-service"];

function App() {
  const [service, setService] = useState("user-service");
  const [points, setPoints] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/api/v1/aggregates/${service}?limit=30`
        );
        // newest first from backend -> reverse for left-to-right time
        setPoints(res.data.slice().reverse());
      } catch (e) {
        console.error("fetch error", e);
      }
    };

    fetchData();
    const id = setInterval(fetchData, 5000);
    return () => clearInterval(id);
  }, [service]); // refetch when service changes

  const labels = points.map((p) =>
    new Date(p.windowStart).toLocaleTimeString()
  );

 const data = {
  labels,
  datasets: [
    {
      label: "p95 latency (ms)",
      data: points.map((p) => p.p95),
      yAxisID: "y",
      tension: 0.3,
      borderColor: "#3b82f6",         // bright blue
      backgroundColor: "rgba(59,130,246,0.3)",
      pointRadius: 2,
    },
    {
      label: "QPS",
      data: points.map((p) => p.qps),
      yAxisID: "y1",
      tension: 0.3,
      borderColor: "#22c55e",         // bright green
      backgroundColor: "rgba(34,197,94,0.3)",
      pointRadius: 2,
    },
  ],
};


  const options = {
    responsive: true,
    interaction: { mode: "index", intersect: false },
    scales: {
  y: {
    type: "linear",
    position: "left",
    grid: { color: "rgba(255,255,255,0.05)" },
    title: { display: true, text: "Latency (ms)", color: "#e5e7eb" },
    ticks: { color: "#e5e7eb" },
  },
  y1: {
    type: "linear",
    position: "right",
    grid: { drawOnChartArea: false, color: "rgba(255,255,255,0.05)" },
    title: { display: true, text: "QPS", color: "#e5e7eb" },
    ticks: { color: "#e5e7eb" },
  },
  x: {
    ticks: { color: "#e5e7eb" },
    grid: { color: "rgba(255,255,255,0.05)" },
  }
}

  };

  const latest = points.length ? points[points.length - 1] : null;

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "20px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        background: "#0f172a",
        color: "#e5e7eb",
      }}
    >
      <h1 style={{ marginBottom: "8px" }}>Real-Time Monitoring Dashboard</h1>
      <p style={{ marginTop: 0, marginBottom: "16px", opacity: 0.8 }}>
        Kafka → Python analytics → TimescaleDB → Spring Boot → React
      </p>

      {/* Top controls + summary */}
      <div
        style={{
          display: "flex",
          gap: "16px",
          alignItems: "center",
          marginBottom: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <label style={{ fontSize: "0.85rem", opacity: 0.8 }}>
            Service
          </label>
          <br />
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            style={{
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid #334155",
              background: "#020617",
              color: "#e5e7eb",
            }}
          >
            {SERVICES.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>
        </div>

        {latest && (
          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              fontSize: "0.9rem",
            }}
          >
            <div
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                background: "#0b1120",
                border: "1px solid #1e293b",
              }}
            >
              <div style={{ opacity: 0.7 }}>p95 latency</div>
              <div style={{ fontSize: "1.1rem" }}>
                {latest.p95?.toFixed(1)} ms
              </div>
            </div>
            <div
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                background: "#0b1120",
                border: "1px solid #1e293b",
              }}
            >
              <div style={{ opacity: 0.7 }}>QPS</div>
              <div style={{ fontSize: "1.1rem" }}>
                {latest.qps?.toFixed(2)}
              </div>
            </div>
            <div
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                background: "#0b1120",
                border: "1px solid #1e293b",
              }}
            >
              <div style={{ opacity: 0.7 }}>Error rate</div>
              <div style={{ fontSize: "1.1rem" }}>
                {(latest.errorRate * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main chart */}
      <div
        style={{
          background: "#020617",
          borderRadius: "12px",
          padding: "16px",
          border: "1px solid #1e293b",
        }}
      >
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

export default App;
