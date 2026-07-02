"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");
  const [password, setPassword] = useState("");

  // UI state engine tracking the step of the double-scan process
  const [regStatus, setRegStatus] = useState<"idle" | "scan1" | "remove" | "scan2" | "saving" | "success">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);

  const startDoubleVerificationFlow = async () => {
    if (!fingerId) {
      alert("Please enter a Fingerprint ID");
      return;
    }

    try {
      // ── STEP 1: INITIAL BIOMETRIC CAPTURE ──
      setRegStatus("scan1");
      setStatusMessage("👉 Place your finger on the sensor for the FIRST scan...");

      let res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      let data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "First hardware scan step failed.");
      }

      // ── STEP 2: MANDATORY SEPARATION (REMOVE FINGER) ──
      setRegStatus("remove");
      setStatusMessage("☝️ Lift and REMOVE your finger from the sensor now!");
      
      // Visual countdown so the user physically moves their finger away before the next API loop
      let secondsLeft = 3;
      setCountdown(secondsLeft);
      
      await new Promise<void>((resolve) => {
        const interval = setInterval(() => {
          secondsLeft -= 1;
          setCountdown(secondsLeft);
          if (secondsLeft <= 0) {
            clearInterval(interval);
            setCountdown(null);
            resolve();
          }
        }, 1000);
      });

      // ── STEP 3: SECOND CONFIRMATION SCAN ──
      setRegStatus("scan2");
      setStatusMessage("👉 Place the SAME finger back down to verify structural match...");

      res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Second confirmation scan failed to complete match.");
      }

      // ── STEP 4: SCAN CONFIRMED ──
      setRegStatus("saving");
      setStatusMessage("✅ Double check scan successful! Please click 'Save Profile' to finalize.");

    } catch (err: any) {
      console.error("Enrollment flow halted:", err);
      alert(err.message || "Biometric validation interrupted. Please try again.");
      setRegStatus("idle");
      setStatusMessage("");
      setCountdown(null);
    }
  };

  const saveUser = async () => {
    if (regStatus !== "saving") {
      alert("Please complete the double verification scan before saving.");
      return;
    }
    if (!name || !password) {
      alert("Name and Passkey Password are required fields.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          role,
          fingerId,
          password // Maps onto password_hash implicitly inside your backend
        }),
      });
      const data = await res.json();

      if (data.success) {
        setRegStatus("success");
        setStatusMessage("🎉 Biometric profile fully saved into the system cloud.");
        alert("Fingerprint Registered Successfully!");
      } else {
        alert(data.error || "Could not write registration profile to database.");
      }
    } catch (err) {
      console.error(err);
      alert("Network server error saving the user profile data.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-5 p-6">
      <h1 className="text-4xl font-bold tracking-wide">Register Fingerprint</h1>
      <p className="text-zinc-500 text-sm">Frontend Double-Scan Protocol Gateway</p>

      <div className="flex flex-col gap-3 w-96">
        <input
          placeholder="Full Name"
          value={name}
          disabled={regStatus !== "idle" && regStatus !== "saving"}
          onChange={(e) => setName(e.target.value)}
          className="p-4 rounded-xl text-black w-full disabled:bg-zinc-800 disabled:text-zinc-500"
        />

        <input
          placeholder="Email Address"
          value={email}
          disabled={regStatus !== "idle" && regStatus !== "saving"}
          onChange={(e) => setEmail(e.target.value)}
          className="p-4 rounded-xl text-black w-full disabled:bg-zinc-800 disabled:text-zinc-500"
        />

        <input
          placeholder="System Role (e.g., Admin)"
          value={role}
          disabled={regStatus !== "idle" && regStatus !== "saving"}
          onChange={(e) => setRole(e.target.value)}
          className="p-4 rounded-xl text-black w-full disabled:bg-zinc-800 disabled:text-zinc-500"
        />

        <input
          type="password"
          placeholder="Fallback Authentication Passkey"
          value={password}
          disabled={regStatus !== "idle" && regStatus !== "saving"}
          onChange={(e) => setPassword(e.target.value)}
          className="p-4 rounded-xl text-black w-full disabled:bg-zinc-800 disabled:text-zinc-500"
        />

        <input
          type="number"
          placeholder="Fingerprint ID Slot (1-127)"
          value={fingerId}
          disabled={regStatus !== "idle" && regStatus !== "saving"}
          onChange={(e) => setFingerId(e.target.value)}
          className="p-4 rounded-xl text-black w-full disabled:bg-zinc-800 disabled:text-zinc-500"
        />
      </div>

      {/* Dynamic Status Progress Box */}
      {regStatus !== "idle" && (
        <div className={`w-96 p-5 rounded-xl text-center font-mono text-sm border flex flex-col items-center justify-center gap-2 ${
          regStatus === "remove" ? "bg-amber-950/40 border-amber-500 text-amber-400 animate-pulse" :
          regStatus === "success" ? "bg-emerald-950/40 border-emerald-500 text-emerald-400" :
          regStatus === "saving" ? "bg-blue-950/40 border-blue-500 text-blue-400" :
          "bg-zinc-900 border-zinc-700 text-zinc-300"
        }`}>
          <span>{statusMessage}</span>
          {countdown !== null && (
            <span className="text-3xl font-bold mt-1 text-amber-500">{countdown}s</span>
          )}
        </div>
      )}

      <button
        onClick={startDoubleVerificationFlow}
        disabled={regStatus === "scan1" || regStatus === "remove" || regStatus === "scan2"}
        className="bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:cursor-not-allowed px-8 py-4 rounded-xl w-96 font-medium text-lg transition-all active:scale-95"
      >
        {regStatus === "idle" ? "Start Biometric Scan" : "Restart Verification Flow"}
      </button>

      <button
        onClick={saveUser}
        disabled={regStatus !== "saving"}
        className="bg-green-600 hover:bg-green-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed px-8 py-4 rounded-xl w-96 font-medium text-lg transition-colors"
      >
        Save Profile
      </button>
    </div>
  );
}