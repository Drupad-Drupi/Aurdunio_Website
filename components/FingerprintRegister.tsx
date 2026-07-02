"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/lib/config";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");

  const [loading, setLoading] = useState(false);
  const [sensorStatus, setSensorStatus] = useState("Ready"); // Holds: PLACE_FINGER, REMOVE_FINGER, PLACE_AGAIN, etc.

  // Poll the backend status while scanning is active
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (loading) {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/fingerprint/status`);
          const data = await res.json();
          if (data.status) {
            setSensorStatus(data.status);
          }
        } catch (err) {
          console.error("Error fetching status:", err);
        }
      }, 4000); // Check every 400ms
    } else {
      setSensorStatus("Ready");
    }

    return () => clearInterval(intervalId);
  }, [loading]);

  const scanFinger = async () => {
    try {
      if (!fingerId) {
        alert("Please enter a Fingerprint ID");
        return;
      }

      setLoading(true);
      setSensorStatus("Initializing...");

      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success) {
        alert(`Fingerprint ID ${data.fingerID} registered successfully!`);
      } else {
        alert(data.error || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert("Server error");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-5 font-mono">
      <h1 className="text-3xl font-bold tracking-wide">Register Fingerprint</h1>

      {/* Dynamic Status HUD Display */}
      <div className={`w-96 border p-6 rounded-2xl text-center transition-all ${
        sensorStatus === "REMOVE_FINGER" ? "border-amber-500 bg-amber-950/20" :
        sensorStatus === "PLACE_AGAIN" ? "border-blue-500 bg-blue-950/20" : 
        loading ? "border-zinc-500 bg-zinc-900/40" : "border-zinc-800"
      }`}>
        <p className="text-xs text-zinc-500 uppercase tracking-widest">Scanner Status</p>
        <h2 className={`text-xl font-bold mt-2 ${
          sensorStatus === "REMOVE_FINGER" ? "text-amber-400 animate-pulse" :
          sensorStatus === "PLACE_AGAIN" ? "text-blue-400" : "text-white"
        }`}>
          {sensorStatus === "PLACE_FINGER" && "👉 PLACE FINGER"}
          {sensorStatus === "REMOVE_FINGER" && "✋ REMOVE FINGER NOW!"}
          {sensorStatus === "PLACE_AGAIN" && "🔄 KEEP FINGER AGAIN"}
          {sensorStatus === "Ready" && "Standby"}
          {!["PLACE_FINGER", "REMOVE_FINGER", "PLACE_AGAIN", "Ready"].includes(sensorStatus) && sensorStatus}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="p-4 rounded-xl text-black w-96 outline-none" />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="p-4 rounded-xl text-black w-96 outline-none" />
        <input placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} className="p-4 rounded-xl text-black w-96 outline-none" />
        <input type="number" placeholder="Fingerprint ID (1-127)" value={fingerId} onChange={(e) => setFingerId(e.target.value)} className="p-4 rounded-xl text-black w-96 outline-none" />
      </div>

      <button onClick={scanFinger} disabled={loading} className="w-96 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-800 text-white p-4 rounded-xl font-bold tracking-wider uppercase transition-all">
        {loading ? "Scanning active..." : "Scan Finger"}
      </button>
    </div>
  );
}