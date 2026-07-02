"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

type ScanStep = "idle" | "scan1" | "remove" | "scan2" | "saving" | "success" | "error";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");

  // Scanner Display Engine States
  const [regStatus, setRegStatus] = useState<ScanStep>("idle");
  const [statusMessage, setStatusMessage] = useState("System Ready for Biometric Configuration");
  const [progressBar, setProgressBar] = useState("░░░░░░░░░░");
  const [percentage, setPercentage] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const startDoubleVerificationFlow = async () => {
    if (!fingerId) {
      alert("Please assign a Fingerprint ID (1-127).");
      return;
    }

    try {
      // ── STEP 1: FIRST SCAN ──
      setRegStatus("scan1");
      setPercentage(25);
      setProgressBar("███░░░░░░░");
      setStatusMessage("👉 Place your finger firmly on the sensor now...");

      let res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      let data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Primary sensor capture rejected.");
      }

      // ── STEP 2: PROMPT REMOVAL (FORCE BREAK) ──
      setRegStatus("remove");
      setPercentage(60);
      setProgressBar("██████░░░░");
      setStatusMessage("✋ Lift and REMOVE your finger from the sensor now!");

      // Enforce a physical separation timer (e.g., 3 seconds countdown)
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

      // ── STEP 3: SECOND SCAN (PLACE AGAIN) ──
      setRegStatus("scan2");
      setPercentage(85);
      setProgressBar("█████████░");
      setStatusMessage("👉 Place the SAME finger back down to verify structural match...");

      res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Secondary match verification failed.");
      }

      // ── STEP 4: SCAN COMPLETION READY TO SAVE ──
      setRegStatus("saving");
      setPercentage(100);
      setProgressBar("██████████");
      setStatusMessage("✔ Double scan verified! Click 'Save Profile' to finalize configuration.");

    } catch (err: any) {
      console.error("Biometric registration halted:", err);
      setRegStatus("error");
      setProgressBar("███░░░░░░░");
      setStatusMessage(`❌ Error: ${err.message || "Hardware link processing error."}`);
    }
  };

  const saveUser = async () => {
    if (regStatus !== "saving") return;
    if (!name) {
      alert("Subject Name is a required parameter.");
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
        }),
      });
      const data = await res.json();

      if (data.success) {
        setRegStatus("success");
        setStatusMessage("🎉 Biometric Profile Fully Saved.");
        alert("Biometric User Profile Registered Successfully!");
      } else {
        alert(data.error || "Failed database transaction validation.");
      }
    } catch (err) {
      console.error(err);
      alert("Network communication exception encountered.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-mono">
      <div className="w-[420px] bg-zinc-950 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden">
        
        {/* Dynamic Status Colored Top Bar Indicator */}
        <div className={`absolute top-0 left-0 right-0 h-[3px] transition-colors duration-500 ${
          regStatus === "scan1" || regStatus === "scan2" ? "bg-blue-500 shadow-[0_0_10px_#3b82f6]" :
          regStatus === "remove" ? "bg-amber-500 shadow-[0_0_15px_#f59e0b]" :
          regStatus === "success" ? "bg-emerald-500 shadow-[0_0_15px_#10b981]" :
          regStatus === "error" ? "bg-red-500 shadow-[0_0_15px_#ef4444]" : "bg-zinc-800"
        }`} />

        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold tracking-widest text-zinc-200">BIOMETRIC CONTROL</h1>
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Fingerprint Enrollment Gateway</p>
        </div>

        {/* Hardware Status Display HUD */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-6 flex flex-col items-center justify-center relative min-h-[190px]">
          
          {/* Circular Pulse Wave Ring Effect */}
          {(regStatus === "scan1" || regStatus === "scan2" || regStatus === "remove") && (
            <div className={`absolute w-24 h-24 rounded-full border border-dashed animate-spin duration-1000 ${
              regStatus === "remove" ? "border-amber-500/20" : "border-blue-500/20"
            }`} />
          )}

          {/* Central State Graphic Icons */}
          <div className={`text-4xl transition-all duration-500 mb-4 ${
            regStatus === "scan1" || regStatus === "scan2" ? "animate-pulse scale-110" :
            regStatus === "remove" ? "scale-105" : ""
          }`}>
            {regStatus === "idle" && "🧬"}
            {regStatus === "scan1" && "👆"}
            {regStatus === "remove" && "🖐️"}
            {regStatus === "scan2" && "👇"}
            {regStatus === "saving" && "📥"}
            {regStatus === "success" && "✅"}
            {regStatus === "error" && "⚠️"}
          </div>

          <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-widest mb-1">
            Scanner Progress Matrix
          </div>

          <div className="font-mono text-zinc-300 text-sm tracking-widest flex items-center gap-2">
            <span>{progressBar}</span>
            <span className="font-bold text-zinc-400 w-10 text-right">{percentage}%</span>
          </div>

          <div className="w-full border-t border-zinc-800/40 my-3" />

          {/* Dynamic Action Headline Text Prompt */}
          <div className={`text-center font-bold tracking-wider uppercase text-xs min-h-[20px] transition-colors ${
            regStatus === "scan1" || regStatus === "scan2" ? "text-blue-400" :
            regStatus === "remove" ? "text-amber-400 animate-pulse" :
            regStatus === "success" ? "text-emerald-400" :
            regStatus === "error" ? "text-red-400" : "text-zinc-400"
          }`}>
            {regStatus === "idle" && "Scanner Ready"}
            {regStatus === "scan1" && "👉 PLACE FINGER"}
            {regStatus === "remove" && (
              <span>✋ REMOVE FINGER {countdown !== null && `(${countdown}s)`}</span>
            )}
            {regStatus === "scan2" && "👉 KEEP FINGER AGAIN"}
            {regStatus === "saving" && "⚙ Vector Match Ready"}
            {regStatus === "success" && "🎉 Setup Completed Successfully"}
            {regStatus === "error" && "Scan Interrupted"}
          </div>
        </div>

        {/* Input Parameters Forms */}
        <div className="flex flex-col gap-3 text-sm">
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-zinc-500 tracking-wider">User Account Name</label>
            <input
              placeholder="Full Name"
              value={name}
              disabled={regStatus !== "idle" && regStatus !== "saving"}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 disabled:opacity-40 transition-all placeholder:text-zinc-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-zinc-500 tracking-wider">System Node Role</label>
              <input
                placeholder="e.g. Admin / User"
                value={role}
                disabled={regStatus !== "idle" && regStatus !== "saving"}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 disabled:opacity-40 placeholder:text-zinc-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Slot ID Assignment</label>
              <input
                type="number"
                placeholder="1-127"
                value={fingerId}
                disabled={regStatus !== "idle" && regStatus !== "saving"}
                onChange={(e) => setFingerId(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 disabled:opacity-40 placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Contact E-Mail Address</label>
            <input
              placeholder="name@domain.com"
              value={email}
              disabled={regStatus !== "idle" && regStatus !== "saving"}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 disabled:opacity-40 placeholder:text-zinc-600"
            />
          </div>
        </div>

        {/* Real-time Hardware System Log Output */}
        <div className="bg-zinc-950 border border-zinc-900/60 p-2 rounded-lg text-[10px] text-zinc-500 tracking-tight text-center select-none max-h-[50px] overflow-hidden truncate">
          LOG // {statusMessage}
        </div>

        {/* Action Triggers */}
        <div className="flex flex-col gap-2 mt-1">
          <button
            onClick={startDoubleVerificationFlow}
            disabled={regStatus === "scan1" || regStatus === "remove" || regStatus === "scan2"}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 text-white disabled:text-zinc-600 p-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed border border-blue-500/10"
          >
            {regStatus === "idle" ? "Begin Biometric Enrollment" : "Restart Verification Array"}
          </button>

          <button
            onClick={saveUser}
            disabled={regStatus !== "saving"}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-900/40 text-white disabled:text-zinc-700 p-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-200 border border-emerald-500/10 disabled:cursor-not-allowed"
          >
            Commit Data Profile
          </button>
        </div>

      </div>
    </div>
  );
}