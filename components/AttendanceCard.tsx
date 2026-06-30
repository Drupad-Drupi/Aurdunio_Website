"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";
import { API_BASE_URL } from "@/lib/config";

export default function AttendanceCard() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  
  // Registration Form States
  const [regName, setRegName] = useState("");
  const [regUsn, setRegUsn] = useState("");
  const [regStep, setRegStep] = useState<"form" | "scanning" | "success">("form");
  const [scannedUid, setScannedUid] = useState("");

  // 1. Mark Attendance (Normal Scan Mode)
  const scanCard = async () => {
    setLoading(true);
    setStatus("Scanning card... please tap on device");
    setStudent(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance`, {
        method: "POST",
      });
      const data = await res.json();

      if (data.success) {
        setStudent(data.student);
        setStatus("✅ Attendance successfully recorded!");
      } else {
        setStatus(`❌ ${data.message || "An unexpected error occurred."}`);
      }
    } catch (err) {
      setStatus("❌ Connection to server failed.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Multi-step Inverted Registration Flow
  const handleRegisterFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Switch to step 2: Prompt user to place card on hardware reader
    setRegStep("scanning");
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/students/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, usn: regUsn }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setScannedUid(data.uid);
        // Switch to step 3: Show crisp success animation state
        setRegStep("success");
        
        // Auto-close modal after 2.5 seconds so user can see it succeeded
        setTimeout(() => {
          setShowRegisterModal(false);
          setRegName("");
          setRegUsn("");
          setRegStep("form");
          setStatus(`🎉 ${regName} registered successfully!`);
        }, 2500);

      } else {
        alert(`Error: ${data.message || "Hardware execution failed."}`);
        setRegStep("form"); // Bounce back to form if scanner timed out
      }
    } catch (err) {
      alert("Registration failed. Make sure backend is running.");
      setRegStep("form");
    }
  };

  return (
    <>
      <GlassCard className="flex flex-col justify-between p-6 min-h-[220px]">
        {/* Card Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">📇</span>
            <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              RFID Attendance System
            </h2>
          </div>
          {loading && (
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          )}
        </div>

        {/* Dynamic Display Area */}
        <div className="my-3 space-y-2">
          {student ? (
            <div className="border-l-2 border-emerald-500 pl-3 py-1">
              <p className="text-lg font-medium text-white">{student.name}</p>
              <p className="text-xs text-zinc-400 font-mono">USN: {student.usn || "N/A"}</p>
            </div>
          ) : (
            <p className="text-xs text-zinc-500 italic">
              {status || "System ready. Initialize standard scanning or register assets."}
            </p>
          )}
        </div>

        {/* Action Button Segment */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={scanCard}
            disabled={loading}
            className="flex-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/50 text-zinc-200 hover:text-white text-xs font-mono py-2 rounded-lg transition duration-200 disabled:opacity-50"
          >
            {loading ? "SCANNING..." : "⚡ SCAN CARD"}
          </button>
          
          <button
            onClick={() => {
              setRegStep("form");
              setShowRegisterModal(true);
            }}
            className="px-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white text-xs py-2 rounded-lg transition"
          >
            ➕ Register
          </button>
        </div>
      </GlassCard>

      {/* Modern Multi-Step Dashboard Overlay Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 min-h-[280px] flex flex-col justify-center">
            
            {/* STEP 1: INPUT DETAILS FORM */}
            {regStep === "form" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-200">New Registration</h3>
                  <p className="text-xs text-zinc-500">Enter student details first.</p>
                </div>

                <form onSubmit={handleRegisterFlow} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Student Name</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">USN / ID Reference</label>
                    <input
                      type="text"
                      required
                      placeholder="1XX22XX000"
                      value={regUsn}
                      onChange={(e) => setRegUsn(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRegisterModal(false)}
                      className="flex-1 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-lg py-2 text-xs transition hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-white text-black font-semibold rounded-lg py-2 text-xs transition hover:bg-zinc-200"
                    >
                      Next: Scan Card
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 2: SCANNING LIVE STATE */}
            {regStep === "scanning" && (
              <div className="text-center space-y-4 py-6">
                <div className="relative mx-auto w-16 h-16 flex items-center justify-center bg-zinc-900 rounded-full border border-zinc-800">
                  <span className="text-3xl animate-pulse">📇</span>
                  <span className="absolute inset-0 rounded-full border border-blue-500 animate-ping opacity-70" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-medium text-white tracking-wide uppercase font-mono text-blue-400">
                    Waiting for Card Tap...
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-[240px] mx-auto">
                    Please place the physical RFID tag onto your card reader device now.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 3: REGISTRATION SUCCESS STATE */}
            {regStep === "success" && (
              <div className="text-center space-y-4 py-6 animate-fadeIn">
                <div className="mx-auto w-16 h-16 flex items-center justify-center bg-emerald-950/50 border border-emerald-500 rounded-full text-emerald-400 text-3xl">
                  ✓
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-semibold text-emerald-400">
                    Registration Successful!
                  </h4>
                  <p className="text-xs text-zinc-300 font-medium">
                    {regName}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    UID Assigned: {scannedUid}
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}