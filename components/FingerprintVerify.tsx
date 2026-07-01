"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/config";

export default function FingerprintVerify() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showPinFallback, setShowPinFallback] = useState<boolean>(false);
  const [pinDigits, setPinDigits] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const verifyFinger = async () => {
    setLoading(true);
    setErrorMsg(null);
    setUser(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/verify`);
      if (!res.ok) throw new Error("Hardware pipeline failure.");

      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        setTimeout(() => router.push("/"), 2000);
      } else {
        setErrorMsg("Fingerprint not recognized. Passkey matrix fallback engaged.");
        setShowPinFallback(true);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Biometric frame offline. Switching to secure PIN matrix.");
      setShowPinFallback(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePinPress = (digit: string) => {
    if (pinDigits.length < 6) {
      setPinDigits((prev) => prev + digit);
    }
  };

  const handlePinClear = () => {
    setPinDigits("");
  };

  const submitPinLogin = async () => {
    if (pinDigits.length !== 6) {
      setErrorMsg("PIN must be exactly 6 digits.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinDigits }),
      });

      const data = await res.json();

      if (data.success) {
        setUser(data.user);
        setErrorMsg(null);
        setTimeout(() => router.push("/"), 2000);
      } else {
        setErrorMsg(data.message || "Invalid Matrix Access PIN Code.");
        setPinDigits("");
      }
    } catch (err) {
      setErrorMsg("Failsafe network configuration exception.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-6 p-4 select-none">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-4xl font-black tracking-tight uppercase text-zinc-100">
          🔐 Reflect AI Secure Gateway
        </h1>
        <p className="text-zinc-500 text-xs font-mono uppercase tracking-[0.2em]">
          Biometric Security Shell
        </p>
      </div>

      {/* STAGE 1: SYSTEM INITIATION OVERLAY */}
      {!showPinFallback && !user && (
        <div className="flex flex-col items-center gap-6 animate-in fade-in duration-300">
          <div className="w-32 h-32 rounded-full border border-zinc-800 flex items-center justify-center bg-zinc-950/40 relative">
            <span className="text-5xl animate-pulse">🔮</span>
          </div>
          <button
            onClick={verifyFinger}
            disabled={loading}
            className={`px-12 py-5 rounded-2xl font-bold tracking-wide text-lg transition-all ${
              loading
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-white active:scale-95"
            }`}
          >
            {loading ? "Polling Biometric Scanner..." : "Place Finger & Verify"}
          </button>
        </div>
      )}

      {/* STAGE 2: 6-DIGIT SMART PIN KEYPAD MATRIX */}
      {showPinFallback && !user && (
        <div className="flex flex-col items-center gap-5 w-80 animate-in slide-in-from-bottom-8 duration-300">
          <div className="w-full bg-zinc-950 border border-zinc-900 rounded-xl p-4 text-center tracking-[0.5em] text-2xl font-mono text-zinc-200 min-h-[64px]">
            {"•".repeat(pinDigits.length)}
            <span className="text-zinc-700">{"_".repeat(6 - pinDigits.length)}</span>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                onClick={() => handlePinPress(num)}
                className="bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800/60 p-4 rounded-xl text-xl font-semibold active:bg-zinc-700/50 transition-colors"
              >
                {num}
              </button>
            ))}
            <button
              onClick={handlePinClear}
              className="bg-red-950/30 hover:bg-red-900/40 border border-red-900/30 p-4 rounded-xl text-xs font-mono uppercase text-red-400 active:scale-95 transition-all"
            >
              Clear
            </button>
            <button
              onClick={() => handlePinPress("0")}
              className="bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800/60 p-4 rounded-xl text-xl font-semibold active:bg-zinc-700/50 transition-colors"
            >
              0
            </button>
            <button
              onClick={submitPinLogin}
              disabled={loading || pinDigits.length !== 6}
              className={`p-4 rounded-xl text-xs font-mono uppercase font-bold tracking-wider transition-all ${
                pinDigits.length === 6 && !loading
                  ? "bg-green-600 hover:bg-green-500 text-white active:scale-95"
                  : "bg-zinc-900 text-zinc-600 cursor-not-allowed border border-zinc-800/40"
              }`}
            >
              Verify
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-zinc-950 border border-zinc-800/80 px-6 py-3 rounded-xl max-w-sm text-center">
          <p className="text-red-400 text-xs font-sans font-medium">❌ {errorMsg}</p>
        </div>
      )}

      {/* STAGE 3: AUTHENTICATED ENTRY PANEL */}
      {user && (
        <div className="text-center bg-zinc-900/40 border border-zinc-800/80 p-8 rounded-2xl max-w-sm w-full shadow-2xl backdrop-blur-md animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 bg-green-950 text-green-400 border border-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-2xl font-bold tracking-wide">{user.name}</h2>
          <p className="text-zinc-400 text-sm mt-1">{user.email}</p>
          <div className="mt-3 inline-block bg-zinc-800 text-[10px] text-zinc-300 font-mono px-3 py-1 rounded-full uppercase tracking-widest">
            {user.role || "Operator"}
          </div>
          <div className="mt-6 border-t border-zinc-800/60 pt-4">
            <p className="text-green-400 font-mono text-xs uppercase tracking-widest animate-pulse">
              Access Granted ✓
            </p>
          </div>
        </div>
      )}

      <button
        onClick={() => router.push("/fingerprint")}
        className="text-zinc-600 hover:text-zinc-400 text-xs font-mono tracking-widest mt-2 transition-colors"
      >
        [ Back ]
      </button>
    </div>
  );
}