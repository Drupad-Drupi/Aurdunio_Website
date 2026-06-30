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
  const [regUid, setRegUid] = useState("");
  const [regName, setRegName] = useState("");
  const [regUsn, setRegUsn] = useState("");

  // 1. Mark Attendance (Scan Mode)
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
        setStatus(`❌ ${data.message}`);
        // If backend returns card not registered, capture a hypothetical flow 
        // Or you can have a manual registration trigger
      }
    } catch (err) {
      setStatus("❌ Connection to server failed.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Register Student Form Handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Registering student...");
    
    try {
      // Direct call to database via backend logic or endpoint
      const res = await fetch(`${API_BASE_URL}/api/students/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rfid_uid: regUid, name: regName, usn: regUsn }),
      });
      
      const data = await res.json();
      if (data.success) {
        setStatus("🎉 Student Registered Successfully!");
        setShowRegisterModal(false);
        setRegName("");
        setRegUsn("");
        setRegUid("");
      } else {
        setStatus(`❌ ${data.message}`);
      }
    } catch (err) {
      setStatus("❌ Registration request failed.");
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
            onClick={() => setShowRegisterModal(true)}
            className="px-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white text-xs py-2 rounded-lg transition"
            title="Register New Student"
          >
            ➕ Register
          </button>
        </div>
      </GlassCard>

      {/* Modern Dashboard Overlay Modal for Student Registration */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-zinc-200">New Registration</h3>
              <p className="text-xs text-zinc-500">Add an identity node to your core server.</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">RFID UID (Hex)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 43A2F1C9"
                  value={regUid}
                  onChange={(e) => setRegUid(e.target.value.toUpperCase())}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600 font-mono"
                />
              </div>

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
                  Save Entity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}