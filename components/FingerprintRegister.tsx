"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

type ScanStep = "idle" | "scan1" | "remove" | "scan2" | "saving" | "success" | "error";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");
  const [password, setPassword] = useState("");

  // Biometric state tracking
  const [regStatus, setRegStatus] = useState<ScanStep>("idle");
  const [statusMessage, setStatusMessage] = useState("System Ready for Biometric Configuration");
  const [progressBar, setProgressBar] = useState("░░░░░░░░░░");
  const [percentage, setPercentage] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const startDoubleVerificationFlow = async () => {
    if (!fingerId) {
      alert("Please assign a structural Fingerprint ID target slot (1-127).");
      return;
    }

    try {
      // ── PHASE 1: INITIAL HARDWARE SCAN ──
      setRegStatus("scan1");
      setPercentage(20);
      setProgressBar("████░░░░░░");
      setStatusMessage("👉 Place your finger on the sensor matrix...");

      let res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      let data = await res.json();

      if (!data.success) throw new Error(data.error || "Primary scanner capture rejected.");

      // ── PHASE 2: MANDATORY HARDWARE DISENGAGEMENT (REMOVE FINGER) ──
      setRegStatus("remove");
      setPercentage(60);
      setProgressBar("██████░░░░");
      setStatusMessage("✋ Lift and REMOVE your finger from the sensor matrix!");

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

      // ── PHASE 3: SECOND STRUCTURAL CONFIRMATION SCAN ──
      setRegStatus("scan2");
      setPercentage(85);
      setProgressBar("████████░░");
      setStatusMessage("👉 Place the SAME finger down again to verify matches...");

      res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      data = await res.json();

      if (!data.success) throw new Error(data.error || "Secondary confirmation verification failed.");

      // ── PHASE 4: PASSING SCAN PROTOCOLS ──
      setRegStatus("saving");
      setPercentage(100);
      setProgressBar("██████████");
      setStatusMessage("✔ Scan Complete! Click 'Save Profile' to write telemetry to Cloud Database.");

    } catch (err: any) {
      console.error("Biometric initialization halted:", err);
      setRegStatus("error");
      setProgressBar("████░░░░░░");
      setStatusMessage(`❌ Error: ${err.message || "Hardware link interrupted."}`);
    }
  };

  const saveUser = async () => {
    if (regStatus !== "saving") return;
    if (!name || !password) {
      alert("Name and Fallback Password parameters required.");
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
          password
        }),
      });
      const data = await res.json();

      if (data.success) {
        setRegStatus("success");
        setStatusMessage("🎉 Reflect AI Profile Fully Synchronized.");
        alert("User Authenticator Registry Completed Successfully!");
      } else {
        alert(data.error || "Failed database write confirmation check.");
      }
    } catch (err) {
      console.error(err);
      alert("Network exception communicating with cloud endpoints.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-mono selection:bg-blue-500/30">
      <div className="w-[420px] bg-zinc-950 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden">
        
        {/* Futuristic Top Glowing Strip */}
        <div className={`absolute top-0 left-0 right-0 h-[2px] transition-colors duration-500 ${
          regStatus === "scan1" || regStatus === "scan2" ? "bg-blue-500" :
          regStatus === "remove" ? "bg-amber-500 shadow-[0_0_15px_#f59e0b]" :
          regStatus === "success" ? "bg-emerald-500 shadow-[0_0_15px_#10b981]" :
          regStatus === "error" ? "bg-red-500 shadow-[0_0_15px_#ef4444]" : "bg-zinc-800"
        }`} />

        {/* Header Branding */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold tracking-widest text-zinc-200">REFLECT AI</h1>
          <p className="text-xs text-zinc-500 uppercase tracking-wider">Biometric Security Enrollment</p>
        </div>

        {/* Interactive Futuristic Hologram Display Radar */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-6 flex flex-col items-center justify-center relative min-h-[190px]">
          {/* Dynamic Radar Ring Animation overlay */}
          {(regStatus === "scan1" || regStatus === "scan2" || regStatus === "remove") && (
            <div className={`absolute w-24 h-24 rounded-full border border-dashed animate-spin duration-1000 ${
              regStatus === "remove" ? "border-amber-500/20" : "border-blue-500/20"
            }`} />
          )}

          {/* Animated Indicator Orb */}
          <div className={`text-4xl transition-all duration-500 mb-4 ${
            regStatus === "scan1" || regStatus === "scan2" ? "animate-pulse scale-110 drop-shadow-[0_0_10px_#3b82f6]" :
            regStatus === "remove" ? "scale-105 drop-shadow-[0_0_12px_#f59e0b]" : ""
          }`}>
            {regStatus === "idle" && "🔵"}
            {(regStatus === "scan1" || regStatus === "scan2") && "🌐"}
            {regStatus === "remove" && "🟡"}
            {regStatus === "saving" && "📥"}
            {regStatus === "success" && "🟢"}
            {regStatus === "error" && "🔴"}
          </div>

          <div className="text-xs text-zinc-400 font-semibold uppercase tracking-widest mb-1">
            Scan Progress
          </div>

          <div className="font-mono text-zinc-300 text-sm tracking-widest flex items-center gap-2">
            <span>{progressBar}</span>
            <span className="font-bold text-zinc-400 w-10 text-right">{percentage}%</span>
          </div>

          <div className="w-full border-t border-zinc-800/60 my-3" />

          {/* Core Visual Action Box */}
          <div className={`text-center font-bold tracking-wider uppercase min-h-[20px] px-2 text-xs transition-colors ${
            regStatus === "scan1" || regStatus === "scan2" ? "text-blue-400" :
            regStatus === "remove" ? "text-amber-400 animate-pulse" :
            regStatus === "success" ? "text-emerald-400" :
            regStatus === "error" ? "text-red-400" : "text-zinc-500"
          }`}>
            {regStatus === "idle" && "👉 Click Button To Begin"}
            {regStatus === "scan1" && "👉 Place Finger On Matrix"}
            {regStatus === "remove" && (
              <span className="flex items-center justify-center gap-1">
                ✋ Lift Finger {countdown !== null && `(${countdown}s)`}
              </span>
            )}
            {regStatus === "scan2" && "👉 Place Finger Again"}
            {regStatus === "saving" && "⚙ Processing Signal Nodes..."}
            {regStatus === "success" && "✔ Fingerprint Fully Saved"}
            {regStatus === "error" && "⚠️ Matrix Signature Interrupted"}
          </div>
        </div>

        {/* Input Parameters Entry Gateway */}
        <div className="flex flex-col gap-3 font-mono text-sm">
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Profile Subject Name</label>
            <input
              placeholder="e.g. Drupad"
              value={name}
              disabled={regStatus !== "idle" && regStatus !== "saving"}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 transition-colors placeholder:text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Access Node Role</label>
              <input
                placeholder="Admin"
                value={role}
                disabled={regStatus !== "idle" && regStatus !== "saving"}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 placeholder:text-zinc-700 disabled:opacity-40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Hardware Slot ID</label>
              <input
                type="number"
                placeholder="1-127"
                value={fingerId}
                disabled={regStatus !== "idle" && regStatus !== "saving"}
                onChange={(e) => setFingerId(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 placeholder:text-zinc-700 disabled:opacity-40"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Email Parameter Contact</label>
            <input
              placeholder="drupad@reflect.ai"
              value={email}
              disabled={regStatus !== "idle" && regStatus !== "saving"}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 placeholder:text-zinc-700 disabled:opacity-40"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-zinc-500 tracking-wider">Fallback Security Passkey</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              disabled={regStatus !== "idle" && regStatus !== "saving"}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-600 placeholder:text-zinc-700 disabled:opacity-40"
            />
          </div>
        </div>

        {/* Real-time Logger Text Field */}
        <div className="bg-zinc-950 border border-zinc-900 p-3 rounded-lg text-[10px] text-zinc-500 tracking-tight leading-relaxed max-h-[50px] overflow-hidden text-center select-none font-mono">
          STATUS // {statusMessage}
        </div>

        {/* Action Controls Matrix */}
        <div className="flex flex-col gap-2 mt-2">
          <button
            onClick={startDoubleVerificationFlow}
            disabled={regStatus === "scan1" || regStatus === "remove" || regStatus === "scan2"}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 text-white disabled:text-zinc-700 p-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed border border-blue-500/20 disabled:border-transparent"
          >
            {regStatus === "idle" ? "Initialize Matrix Scanner" : "Recalibrate Array"}
          </button>

          <button
            onClick={saveUser}
            disabled={regStatus !== "saving"}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-900/40 text-white disabled:text-zinc-700 p-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all duration-200 border border-emerald-500/20 disabled:border-transparent disabled:cursor-not-allowed"
          >
            Save Profile Vector
          </button>
        </div>

      </div>
    </div>
  );
}