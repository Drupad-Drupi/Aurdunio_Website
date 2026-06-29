"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState(""); // 1. Added Finger ID state
  const [loading, setLoading] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 4. Enhanced Validation Check
    if (!name || !email || !role || !fingerId) {
      alert("Please fill all fields.");
      return;
    }

    setLoading(true);
    setScanStatus("Initializing sensor...");

    try {
      // Step 1: Trigger physical biometric enrollment on the ESP32
      // 5. Parsed fingerId string into integer for the hardware payload
      const scanRes = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          fingerId: parseInt(fingerId) 
        }),
      });

      const scanText = await scanRes.text();
      console.log("Hardware Registration Output:", scanText);

      if (!scanRes.ok) {
        throw new Error("Hardware communication channel failed.");
      }

      const scanData = JSON.parse(scanText);

      // Check if intermediate streaming updates are encountered
      if (scanData.status) {
        // Map firmware status signals directly into cleaner human interface terms
        const statusMap: Record<string, string> = {
          PLACE_FINGER: "👉 Place your finger on the scanner",
          REMOVE_FINGER: "🤚 Lift your finger off the scanner",
          PLACE_AGAIN: "🔄 Place the same finger again to confirm",
          SAVED: "💾 Template processed successfully",
        };
        setScanStatus(statusMap[scanData.status] || scanData.status);
      }

      // If the final response reports failure, stop the pipeline
      if (scanData.success === false) {
        throw new Error("Biometric capture failed. Please try again.");
      }

      // Step 2: Push transaction profile mapping straight to Supabase
      setScanStatus("Writing credentials to cloud...");
      
      // 5. Parsed fingerId string into integer for the database payload
      const dbRes = await fetch(`${API_BASE_URL}/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          fingerId: parseInt(fingerId), 
          name, 
          email, 
          role 
        }),
      });

      const dbData = await dbRes.json();

      if (dbData.success) {
        setScanStatus("Registration Completed 🎉");
        
        // 6. Updated template success message
        alert(`Profile successfully linked to Fingerprint ID #${fingerId}!`);
        
        // Reset inputs
        setName("");
        setEmail("");
        setRole("");
        setFingerId("");
      } else {
        throw new Error(dbData.error || "Failed to commit profile details.");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "An unexpected system error occurred.");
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
          <p className="text-zinc-500 text-sm mt-1">Provision access credentials for the Reflect AI Mirror</p>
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
              placeholder="john@reflectmirror.local"
              value={email}
              disabled={loading}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-green-500 transition-colors disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Access Role / Title</label>
            <input
              type="text"
              placeholder="Administrator"
              value={role}
              disabled={loading}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-green-500 transition-colors disabled:opacity-50"
            />
          </div>

          {/* 2. Added Fingerprint ID manual input field layout */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Fingerprint ID
            </label>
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
            {loading ? "System Busy..." : "Begin Enrollment Sequence"}
          </button>
        </form>

        {/* Real-time Hardware Steps Prompt Box */}
        {scanStatus && (
          <div className="mt-6 p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-center animate-pulse">
            <p className="text-sm text-zinc-300 font-medium font-mono">{scanStatus}</p>
          </div>
        )}
      </div>
    </div>
  );
}