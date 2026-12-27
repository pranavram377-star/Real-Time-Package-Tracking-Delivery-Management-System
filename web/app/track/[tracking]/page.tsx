'use client';

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const WS = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

type PackageItem = {
  tracking_number: string; customer_name: string; origin: string; destination: string;
  status: string; latitude: number; longitude: number; updated_at: string;
};
type EventItem = { status:string; location:string; note:string; created_at:string };

export default function TrackPage({ params }: { params: { tracking: string } }) {
  const tracking = params.tracking;
  const [pkg, setPkg] = useState<PackageItem | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [live, setLive] = useState(false);

  async function load() {
    const res = await fetch(`${API}/packages/${tracking}`, { cache: "no-store" });
    if (res.ok) setPkg(await res.json());
    const ev = await fetch(`${API}/packages/${tracking}/events`, { cache: "no-store" });
    if (ev.ok) setEvents(await ev.json());
  }

  useEffect(() => {
    load();
    const ws = new WebSocket(`${WS}/ws/packages/${tracking}`);
    ws.onopen = () => setLive(true);
    ws.onclose = () => setLive(false);
    ws.onmessage = event => {
      const data = JSON.parse(event.data);
      if (data.type === "PACKAGE_UPDATED") {
        setPkg(data.package);
        load();
      }
    };
    return () => ws.close();
  }, [tracking]);

  if (!pkg) return <main className="container"><div className="card"><h1>Tracking {tracking}</h1><p>Loading package...</p></div></main>;

  return (
    <main className="container">
      <div className="header">
        <div><h1>📍 Live Package Tracking</h1><p className="muted">{tracking}</p></div>
        <span className="badge">{live ? "● LIVE" : "OFFLINE"}</span>
      </div>

      <div className="grid">
        <section className="card">
          <h2>{pkg.status}</h2>
          <p><strong>Customer:</strong> {pkg.customer_name}</p>
          <p><strong>Route:</strong> {pkg.origin} → {pkg.destination}</p>
          <p><strong>Coordinates:</strong> {pkg.latitude.toFixed(5)}, {pkg.longitude.toFixed(5)}</p>
          <p className="muted">This page updates automatically when the delivery agent changes the package status.</p>
        </section>
        <section className="card">
          <h2>Tracking Timeline</h2>
          {events.map((e, i) => (
            <div key={i} style={{padding:"10px 0", borderBottom:"1px solid #edf0f4"}}>
              <strong>{e.status}</strong><br/>
              <span>{e.location}</span><br/>
              <span className="muted">{e.note} · {new Date(e.created_at).toLocaleString()}</span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
