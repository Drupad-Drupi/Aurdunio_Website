"use client";

import { useState } from "react";
import GlassCard from "./GlassCard";
import { API_BASE_URL } from "@/lib/config";

interface AttendanceCardProps {
  onOpenRegister: () => void;
  status: string | null;
  setStatus: (status: string | null) => void;
}

export default function AttendanceCard({ onOpenRegister, status, setStatus }: AttendanceCardProps) {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Mark Attendance (Normal Scan Mode)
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

  return (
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
          onClick={onOpenRegister}
          className="px-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white text-xs py-2 rounded-lg transition"
        >
          ➕ Register
        </button>
      </div>
    </GlassCard>
  );
}