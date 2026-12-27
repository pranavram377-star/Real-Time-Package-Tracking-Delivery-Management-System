'use client';

import { FormEvent, useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type PackageItem = {
  tracking_number: string;
  customer_name: string;
  origin: string;
  destination: string;
  status: string;
  latitude: number;
  longitude: number;
  updated_at: string;
};

export default function Home() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [form, setForm] = useState({ customer_name: "", customer_phone: "", origin: "Chennai", destination: "" });
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch(`${API}/packages`, { cache: "no-store" });
    if (res.ok) setPackages(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function createPackage(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`${API}/packages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      const created = await res.json();
      setMessage(`Created ${created.tracking_number}`);
      setForm({ customer_name: "", customer_phone: "", origin: "Chennai", destination: "" });
      load();
    } else setMessage("Could not create package");
  }

  return (
    <main className="container">
      <div className="header">
        <div>
          <h1>📦 PackageTrack</h1>
          <p className="muted">Real-time delivery management dashboard</p>
        </div>
        <a className="link" href="/track/PKG-DEMO">Live tracking demo →</a>
      </div>

      <div className="grid">
        <section className="card">
          <h2>Create Package</h2>
          <form onSubmit={createPackage}>
            <label>Customer name</label>
            <input required value={form.customer_name} onChange={e => setForm({...form, customer_name:e.target.value})} />
            <label>Phone</label>
            <input value={form.customer_phone} onChange={e => setForm({...form, customer_phone:e.target.value})} />
            <label>Origin</label>
            <input required value={form.origin} onChange={e => setForm({...form, origin:e.target.value})} />
            <label>Destination</label>
            <input required value={form.destination} onChange={e => setForm({...form, destination:e.target.value})} />
            <button type="submit">Create & Track</button>
          </form>
          {message && <p className="muted">{message}</p>}
        </section>

        <section className="card">
          <h2>Operations</h2>
          <p>Total packages: <strong>{packages.length}</strong></p>
          <p>Active shipments: <strong>{packages.filter(p => !["DELIVERED","CANCELLED"].includes(p.status)).length}</strong></p>
          <p>Delivered: <strong>{packages.filter(p => p.status === "DELIVERED").length}</strong></p>
        </section>
      </div>

      <section className="card" style={{marginTop:20}}>
        <h2>Packages</h2>
        <table>
          <thead><tr><th>Tracking</th><th>Customer</th><th>Route</th><th>Status</th><th>Updated</th></tr></thead>
          <tbody>
            {packages.map(p => (
              <tr key={p.tracking_number}>
                <td><a className="link" href={`/track/${p.tracking_number}`}>{p.tracking_number}</a></td>
                <td>{p.customer_name}</td>
                <td>{p.origin} → {p.destination}</td>
                <td><span className="badge">{p.status}</span></td>
                <td>{new Date(p.updated_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
