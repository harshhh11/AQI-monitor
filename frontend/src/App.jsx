import { useEffect, useState, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

const BACKEND_URL = "http://localhost:5000";

// AQI Color & Label logic
function getAQIColor(aqi) {
  if (aqi <= 50) return { bg: "#22c55e", text: "#fff", label: "Good", emoji: "😊" };
  if (aqi <= 100) return { bg: "#eab308", text: "#000", label: "Moderate", emoji: "😐" };
  if (aqi <= 150) return { bg: "#f97316", text: "#fff", label: "Unhealthy for Sensitive Groups", emoji: "😷" };
  if (aqi <= 200) return { bg: "#ef4444", text: "#fff", label: "Unhealthy", emoji: "🤢" };
  if (aqi <= 300) return { bg: "#a855f7", text: "#fff", label: "Very Unhealthy", emoji: "☠️" };
  return { bg: "#7f1d1d", text: "#fff", label: "Hazardous", emoji: "🚨" };
}

// AQI Scale bar legend
const AQI_SCALE = [
  { range: "0–50", label: "Good", color: "#22c55e" },
  { range: "51–100", label: "Moderate", color: "#eab308" },
  { range: "101–150", label: "Sensitive", color: "#f97316" },
  { range: "151–200", label: "Unhealthy", color: "#ef4444" },
  { range: "201–300", label: "Very Unhealthy", color: "#a855f7" },
  { range: "301+", label: "Hazardous", color: "#7f1d1d" },
];

export default function App() {
  const [aqiData, setAqiData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [addingData, setAddingData] = useState(false);

  // Fetch the last 20 AQI readings from Flask
  const fetchAQI = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/aqi`);
      const json = await res.json();
      if (json.success) {
        setAqiData(json.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Failed to fetch AQI:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add a new simulated reading to Firebase via Flask
  const addReading = useCallback(async () => {
    setAddingData(true);
    try {
      await fetch(`${BACKEND_URL}/add`, { method: "POST" });
      await fetchAQI(); // Refresh data after adding
    } catch (err) {
      console.error("Failed to add reading:", err);
    } finally {
      setAddingData(false);
    }
  }, [fetchAQI]);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    fetchAQI();
    const interval = setInterval(fetchAQI, 5000);
    return () => clearInterval(interval);
  }, [fetchAQI]);

  const latest = aqiData[aqiData.length - 1];
  const aqiStyle = latest ? getAQIColor(latest.aqi) : { bg: "#334155", text: "#fff", label: "No Data", emoji: "📡" };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🌫️</span>
            <div>
              <h1>AQI Monitor</h1>
              <p>Real-Time Air Quality Dashboard</p>
            </div>
          </div>
          <div className="header-right">
            {lastUpdated && (
              <span className="last-updated">🕒 Last updated: {lastUpdated}</span>
            )}
            <div className="live-badge">
              <span className="pulse-dot" />
              LIVE
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        {loading ? (
          <div className="loading-screen">
            <div className="spinner" />
            <p>Connecting to sensor network...</p>
          </div>
        ) : (
          <>
            {/* Current AQI Card */}
            <section className="section-row">
              <div
                className="aqi-card"
                style={{ background: aqiStyle.bg, color: aqiStyle.text }}
              >
                <div className="aqi-card-top">
                  <span className="aqi-emoji">{aqiStyle.emoji}</span>
                  <div>
                    <p className="aqi-card-label">Current AQI</p>
                    <p className="aqi-card-value">{latest ? latest.aqi : "—"}</p>
                  </div>
                </div>
                <div className="aqi-status-badge">{aqiStyle.label}</div>
                <p className="aqi-time">
                  {latest ? `📍 Reading at ${latest.timestamp}` : "No readings yet"}
                </p>
              </div>

              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card">
                  <p className="stat-label">Readings Logged</p>
                  <p className="stat-value">{aqiData.length}</p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Average AQI</p>
                  <p className="stat-value">
                    {aqiData.length
                      ? Math.round(aqiData.reduce((s, r) => s + r.aqi, 0) / aqiData.length)
                      : "—"}
                  </p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Peak AQI</p>
                  <p className="stat-value">
                    {aqiData.length ? Math.max(...aqiData.map((r) => r.aqi)) : "—"}
                  </p>
                </div>
                <div className="stat-card">
                  <p className="stat-label">Min AQI</p>
                  <p className="stat-value">
                    {aqiData.length ? Math.min(...aqiData.map((r) => r.aqi)) : "—"}
                  </p>
                </div>
              </div>
            </section>

            {/* Chart */}
            <section className="chart-section">
              <div className="section-header">
                <h2>📈 AQI Over Time</h2>
                <span className="auto-refresh-note">Auto-refreshes every 5 seconds</span>
              </div>
              {aqiData.length === 0 ? (
                <div className="no-data">
                  <p>No data yet. Click "Simulate Sensor Reading" to start!</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={aqiData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="timestamp" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis domain={[0, 500]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8 }}
                      labelStyle={{ color: "#94a3b8" }}
                      itemStyle={{ color: "#38bdf8" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="aqi"
                      stroke="#38bdf8"
                      strokeWidth={2}
                      fill="url(#aqiGrad)"
                      dot={{ fill: "#38bdf8", r: 3 }}
                      activeDot={{ r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </section>

            {/* AQI Scale Legend */}
            <section className="scale-section">
              <h2>📊 AQI Scale Reference</h2>
              <div className="scale-grid">
                {AQI_SCALE.map((s) => (
                  <div key={s.range} className="scale-item" style={{ borderLeft: `4px solid ${s.color}` }}>
                    <span className="scale-range" style={{ color: s.color }}>{s.range}</span>
                    <span className="scale-label">{s.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Readings Table */}
            {aqiData.length > 0 && (
              <section className="table-section">
                <h2>🗂️ Recent Readings</h2>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Time</th>
                        <th>AQI Value</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...aqiData].reverse().map((r, i) => {
                        const s = getAQIColor(r.aqi);
                        return (
                          <tr key={i}>
                            <td>{aqiData.length - i}</td>
                            <td>{r.timestamp}</td>
                            <td><strong>{r.aqi}</strong></td>
                            <td>
                              <span className="status-pill" style={{ background: s.bg, color: s.text }}>
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Simulate Button */}
            <div className="btn-row">
              <button className="simulate-btn" onClick={addReading} disabled={addingData}>
                {addingData ? "⏳ Adding..." : "➕ Simulate Sensor Reading"}
              </button>
              <button className="refresh-btn" onClick={fetchAQI}>
                🔄 Refresh Now
              </button>
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        <p>🏫 Real-Time AQI Monitoring System | College PBL Project | Built with React + Flask + Firebase</p>
      </footer>
    </div>
  );
}
