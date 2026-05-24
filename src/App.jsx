import { useEffect, useState } from "react";
import SensorCard from "./SensorCard";
import "./App.css"; // Global and layout styles

const WS_URL = "wss://lora-backed.onrender.com";

export default function App() {
  const [washroom, setWashroom] = useState({});
  const [status, setStatus] = useState("connecting");

  useEffect(() => {
    let ws;

    const connect = () => {
      ws = new WebSocket(WS_URL);

      ws.onopen = () => setStatus("connected");
      
      ws.onclose = () => {
        setStatus("disconnected");
        setTimeout(connect, 3000); // Auto-reconnect loop
      };

      ws.onerror = () => {
        setStatus("error");
        ws.close();
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "all") setWashroom(msg.data.washroom || {});
          if (msg.type === "washroom") setWater(msg.data || {});
        } catch (err) {
          console.error("Payload format error:", err);
        }
      };
    };

    connect();
    return () => { if (ws) ws.close(); };
  }, []);

  return (
    <main className="washroom-page">
      <section className="washroom-shell">
        
        <header className="washroom-header">
          <p className="eyebrow">🎛️ SMART SANITATION INFRASTRUCTURE</p>
          <h1>Washroom Quality Index</h1>
          <p className="subtitle">Real-time odor tracking, gas concentrations, and hygiene telemetry.</p>
          
          <div className="status-container">
            <span className={`status-beacon ${status}`}>
              {status.toUpperCase()}
            </span>
            <span className="node-text">NODE: {WS_URL.replace("wss://", "")}</span>
          </div>
        </header>

        <section className="sensor-matrix">
          <SensorCard title="Hydrogen Sulfide" value={washroom.h2s?.value} unit="ppm" tone="danger" />
          <SensorCard title="Ammonia" value={washroom.nh3?.value} unit="ppm" tone="warning" />
          <SensorCard title="Carbon Dioxide" value={washroom.co2?.value} unit="ppm" tone="neutral" />
          <SensorCard title="Total VOCs" value={washroom.tvoc?.value} unit="index" tone="neutral" />
          <SensorCard title="Hygiene Index" value={washroom.idx?.value} unit="score" tone="success" />
        </section>

      </section>
    </main>
  );
}