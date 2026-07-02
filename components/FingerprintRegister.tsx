"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

// Define strict status mapping matrix
type ScanStatus = "IDLE" | "PLACE_FINGER" | "REMOVE_FINGER" | "PLACE_AGAIN" | "CREATING_TEMPLATE" | "SUCCESS" | "ERROR";

const STATUS_DETAILS = {
  IDLE: {
    icon: "🧬",
    title: "System Standby",
    desc: "Provide registration details and initialize sensor core.",
    color: "text-zinc-400",
    progress: 0,
    progressStr: "░░░░░░░░░░"
  },
  PLACE_FINGER: {
    icon: "👆",
    title: "Place Finger",
    desc: "Touch the sensor lens firmly with steady pressure.",
    color: "text-blue-400 animate-pulse",
    progress: 20,
    progressStr: "██░░░░░░░░"
  },
  REMOVE_FINGER: {
    icon: "✋",
    title: "Remove Finger",
    desc: "Lift your finger from the sensor glass completely.",
    color: "text-amber-400 animate-pulse",
    progress: 45,
    progressStr: "█████░░░░░"
  },
  PLACE_AGAIN: {
    icon: "👆",
    title: "Place Same Finger",
    desc: "Touch the same finger down again to capture verify trace.",
    color: "text-indigo-400 animate-pulse",
    progress: 70,
    progressStr: "███████░░░"
  },
  CREATING_TEMPLATE: {
    icon: "⚙",
    title: "Processing Template",
    desc: "Generating mathematical reference vectors in memory bank...",
    color: "text-cyan-400 animate-spin",
    progress: 90,
    progressStr: "█████████░"
  },
  SUCCESS: {
    icon: "✅",
    title: "Registration Complete",
    desc: "Biometric node synchronized. Subject secure.",
    color: "text-emerald-400",
    progress: 100,
    progressStr: "██████████"
  },
  ERROR: {
    icon: "❌",
    title: "Enrollment Failed",
    desc: "Hardware channel timeout or positional structural mismatch.",
    color: "text-red-400",
    progress: 0,
    progressStr: "░░░░░░░░░░"
  }
};

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");

  // Live Stream Scanner States
  const [scanStatus, setScanStatus] = useState<ScanStatus>("IDLE");
  const [systemLog, setSystemLog] = useState("Awaiting biometric pipeline sequence initiation...");
  const [isScanning, setIsScanning] = useState(false);

  // Primary post controller handling chunked text stream response updates
  const startRegistrationPipeline = async () => {
    if (!fingerId || !name) {
      alert("Please enter Name and Finger ID");
      return;
    }

    setIsScanning(true);
    setScanStatus("IDLE");

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/fingerprint/register-scan`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fingerId: Number(fingerId),
          }),
        }
      );

      if (!res.body) {
        throw new Error("Streaming not supported");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, {
          stream: true,
        });

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;

          const data = JSON.parse(line);
          console.log(data);

          if (data.status) {
            switch (data.status) {
              case "PLACE_FINGER":
                setScanStatus("PLACE_FINGER");
                setSystemLog("Place your finger");
                break;
              case "REMOVE_FINGER":
                setScanStatus("REMOVE_FINGER");
                setSystemLog("Remove your finger");
                break;
              case "PLACE_AGAIN":
                setScanStatus("PLACE_AGAIN");
                setSystemLog("Place the same finger again");
                break;
              case "CREATING_TEMPLATE":
                setScanStatus("CREATING_TEMPLATE");
                setSystemLog("Creating template...");
                break;
            }
          }

          if (data.success) {
            setScanStatus("SUCCESS");
            setSystemLog("Fingerprint Registered");
            setFingerId(data.fingerID.toString());
            setIsScanning(false);
          }

          if (data.error) {
            setScanStatus("ERROR");
            setSystemLog(data.error);
            setIsScanning(false);
          }
        }
      }
    } catch (err) {
      console.error(err);
      setScanStatus("ERROR");
      setSystemLog("Connection lost.");
      setIsScanning(false);
    }
  };

  const saveDatabaseProfile = async () => {
    if (scanStatus !== "SUCCESS") return;

    try {
      setSystemLog("Linking fingerprint database profile mappings...");
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, fingerId }),
      });
      const data = await res.json();

      if (data.success) {
        alert("Reflect AI Profile successfully committed!");
        // Reset local form elements
        setName(""); setEmail(""); setRole(""); setFingerId("");
        setScanStatus("IDLE");
      } else {
        alert(data.error || "Failed profile structural injection.");
      }
    } catch (err) {
      console.error(err);
      alert("Database persistence link unreachable.");
    }
  };

  const activeUI = STATUS_DETAILS[scanStatus];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-mono">
      <div className="w-[420px] bg-zinc-950 border border-zinc-800 rounded-2xl p-8 flex flex-col gap-6 relative shadow-2xl overflow-hidden">
        
        {/* Decorative Futuristic Security Vector Overlay Line */}
        <div className={`absolute top-0 left-0 right-0 h-[2px] transition-colors duration-500 ${
          scanStatus === "REMOVE_FINGER" ? "bg-amber-500 shadow-[0_0_15px_#f59e0b]" :
          scanStatus === "PLACE_AGAIN" ? "bg-indigo-500 shadow-[0_0_15px_#6366f1]" :
          scanStatus === "SUCCESS" ? "bg-emerald-500 shadow-[0_0_15px_#10b981]" :
          scanStatus === "ERROR" ? "bg-red-500 shadow-[0_0_15px_#ef4444]" : "bg-zinc-800"
        }`} />

        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold tracking-widest text-zinc-200">REFLECT AI</h1>
          <p className="text-[9px] text-zinc-500 uppercase tracking-widest">Biometric Security Enrollment</p>
        </div>

        {/* FUTURISTIC SCANNER TELEMETRY DISPLAY HUD CARD */}
        <div className={`border rounded-xl p-6 flex flex-col items-center justify-center relative min-h-[190px] transition-all duration-300 ${
          scanStatus === "REMOVE_FINGER" ? "bg-amber-950/10 border-amber-800/40" :
          scanStatus === "PLACE_AGAIN" ? "bg-indigo-950/10 border-indigo-800/40" :
          scanStatus === "SUCCESS" ? "bg-emerald-950/10 border-emerald-800/40" : "bg-zinc-900/40 border-zinc-800"
        }`}>
          {/* Animated Spinner Waveform */}
          {scanStatus !== "IDLE" && scanStatus !== "SUCCESS" && scanStatus !== "ERROR" && (
            <div className="absolute w-24 h-24 rounded-full border border-dashed border-zinc-700/40 animate-spin duration-1000" />
          )}

          {/* Icon Orb Display */}
          <div className={`text-4xl mb-3 transition-transform ${activeUI.color}`}>
            {activeUI.icon}
          </div>

          {/* Action Header Title */}
          <h3 className={`text-xs font-bold tracking-widest uppercase mb-1 ${activeUI.color}`}>
            {activeUI.title}
          </h3>

          {/* Dynamic Descriptive Instructions Text */}
          <p className="text-[11px] text-zinc-500 text-center max-w-[260px] min-h-[32px] leading-relaxed">
            {activeUI.desc}
          </p>

          <div className="w-full border-t border-zinc-800/60 my-3" />

          {/* ASCII PROGRESS MATRIX ENGINE GRID */}
          <div className="w-full space-y-1">
            <div className="flex justify-between text-[10px] text-zinc-400 font-bold tracking-wider">
              <span className="font-mono text-zinc-600">{activeUI.progressStr}</span>
              <span>{activeUI.progress}%</span>
            </div>
            
            {/* Smooth Rendered Linear Bar Component */}
            <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
              <div 
                className={`h-full transition-all duration-500 ease-out ${
                  scanStatus === "REMOVE_FINGER" ? "bg-amber-500" :
                  scanStatus === "PLACE_AGAIN" ? "bg-indigo-500" :
                  scanStatus === "SUCCESS" ? "bg-emerald-500" : "bg-blue-500"
                }`}
                style={{ width: `${activeUI.progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* ENROLLMENT DATA PROFILE PARAMETERS */}
        <div className="flex flex-col gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Profile Subject Name</label>
            <input
              placeholder="e.g. Drupad"
              value={name}
              disabled={isScanning || scanStatus === "SUCCESS"}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-30 placeholder:text-zinc-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Hardware Slot ID</label>
              <input
                type="number"
                placeholder="1-127"
                value={fingerId}
                disabled={isScanning || scanStatus === "SUCCESS"}
                onChange={(e) => setFingerId(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-30 placeholder:text-zinc-700"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Access Node Role</label>
              <input
                placeholder="Admin"
                value={role}
                disabled={isScanning || scanStatus === "SUCCESS"}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-30 placeholder:text-zinc-700"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">E-Mail Identity Vector</label>
            <input
              placeholder="drupad@reflect.ai"
              value={email}
              disabled={isScanning || scanStatus === "SUCCESS"}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-30 placeholder:text-zinc-700"
            />
          </div>
        </div>

        {/* REAL-TIME SYSTEM HARDWARE LOGGER OUTPUT BOX */}
        <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-lg text-[9px] text-zinc-600 tracking-tight text-center truncate select-none">
          SYS_STREAM_LOG // {systemLog}
        </div>

        {/* WORKFLOW DISPATCH CONTROLS */}
        <div className="flex flex-col gap-2">
          <button
            onClick={startRegistrationPipeline}
            disabled={isScanning || scanStatus === "SUCCESS" || !name || !fingerId}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 text-white disabled:text-zinc-600 p-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all duration-200 border border-blue-500/10 disabled:cursor-not-allowed"
          >
            {isScanning ? "Scanner Loop Active..." : "Wake Hardware Scanner"}
          </button>

          <button
            onClick={saveDatabaseProfile}
            disabled={scanStatus !== "SUCCESS"}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-900/40 text-white disabled:text-zinc-700 p-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all duration-200 border border-emerald-500/10 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(16,185,129,0.1)]"
          >
            Commit Data Profile
          </button>

          {scanStatus !== "IDLE" && (
            <button
              onClick={() => { setScanStatus("IDLE"); setSystemLog("Flow aborted by console operator."); }}
              className="text-[10px] text-zinc-600 hover:text-zinc-400 underline uppercase tracking-widest transition-colors mt-1 mx-auto"
            >
              Reset Matrix Flow
            </button>
          )}
        </div>

      </div>
    </div>
  );
}