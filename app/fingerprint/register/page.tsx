// app/fingerprint/register/page.tsx
"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

// Enforces a strict network drop rule if your hardware server hangs
const fetchWithTimeout = async (resource: string, options: any = {}, timeout = 12000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(resource, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

interface RegisterPageProps {
  faceDescriptor?: number[]; // Receives the 128 floating-point vector matrix array from face-api tracker
}

export default function RegisterPage({ faceDescriptor }: RegisterPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !role || !fingerId) {
      alert("Please fill all form values to establish credentials.");
      return;
    }

    setLoading(true);
    setScanStatus("Initializing sensor periphery...");

    try {
      // STEP 1: Interact with Flask server for physical finger biometric template creation
      const scanRes = await fetchWithTimeout(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      }, 15000); // 15 Second absolute timeout block for Flask hardware task

      const scanText = await scanRes.text();
      if (!scanRes.ok) throw new Error("Hardware communication channel failed or dropped.");

      const scanData = JSON.parse(scanText);

      if (scanData.status) {
        const statusMap: Record<string, string> = {
          PLACE_FINGER: "Place your finger firmly on the biometric glass",
          REMOVE_FINGER: "Lift your finger clear from the sensor platform",
          PLACE_AGAIN: "Re-apply the target sensor area to verify accuracy",
          SAVED: "Fingerprint matrix processed successfully!",
        };
        setScanStatus(statusMap[scanData.status] || scanData.status);
      }

      if (scanData.success === false) {
        throw new Error(scanData.error || "Biometric validation capture rejected. Try again.");
      }

      // STEP 2: Commit metadata and face metrics straight to Supabase via Next.js api wrapper route
      setScanStatus("Writing structural identity map to database collection...");

      // Point directly to our resolved local Next.js api endpoint subdirectory path
      const dbRes = await fetch(`/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fingerId: parseInt(fingerId),
          name,
          email,
          role,
          faceDescriptor: faceDescriptor || null,
        }),
      });

      const dbData = await dbRes.json();

      if (dbData.success) {
        setScanStatus("Registration Completed Successfully ✅");
        alert(`Account successfully provisioned for ID Slot #${fingerId}!`);
        
        // Clean form states
        setName("");
        setEmail("");
        setRole("");
        setFingerId("");
      } else {
        throw new Error(dbData.error || "Database row commitment rejected.");
      }
    } catch (err: any) {
      console.error(err);
      if (err.name === 'AbortError') {
        alert("The hardware server took too long to respond. Task aborted safely.");
      } else {
        alert(err.message || "An unexpected system execution fault occurred.");
      }
    } finally {
      setLoading(false);
      setTimeout(() => setScanStatus(null), 4000);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900/60 border border-zinc-800 p-8 rounded-2xl shadow-2xl backdrop-blur-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Register Biometrics</h1>
          <p className="text-zinc-500 text-sm mt-1">Provision core system identities for the Reflect AI platform</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              disabled={loading}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-green-500 transition-colors disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              placeholder="john@reflect.local"
              value={email}
              disabled={loading}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-green-500 transition-colors disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Access Role</label>
            <input
              type="text"
              placeholder="Administrator"
              value={role}
              disabled={loading}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-green-500 transition-colors disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Fingerprint Slot Hardware ID</label>
            <input
              type="number"
              placeholder="1-127"
              value={fingerId}
              disabled={loading}
              onChange={(e) => setFingerId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-green-500 transition-colors disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-semibold py-4 rounded-xl mt-4 transition-all ${
              loading
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-500 active:scale-[0.98]"
            }`}
          >
            {loading ? "System Engaged..." : "Begin Enrollment Sequence"}
          </button>
        </form>

        {scanStatus && (
          <div className="mt-6 p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-center animate-pulse">
            <p className="text-sm text-zinc-300 font-medium font-mono">{scanStatus}</p>
          </div>
        )}
      </div>
    </div>
  );
}