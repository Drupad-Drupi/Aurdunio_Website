"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

export default function FingerprintVerify() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const verifyFinger = async () => {
    // Reset structural states prior to initiating scan sequence
    setLoading(true);
    setErrorMsg(null);
    setUser(null);

    try {
      // Corrected path to include /api/ matching the unified app.py blueprint
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/verify`);
      
      console.log("HTTP Status Code:", res.status);
      
      // Grab text payload first to prevent crashes on non-JSON exceptions
      const text = await res.text();
      console.log("Raw Response Payload:", text);

      if (!res.ok) {
        throw new Error(`Server returned error status code: ${res.status}`);
      }

      const data = JSON.parse(text);
      console.log("Parsed Response Object:", data);

      if (data.success) {
        setUser(data.user);
        alert(`Welcome ${data.user.name}`);
      } else {
        // Fallback to the explicit error message dispatched from your Flask server
        const backendMessage = data.message || "Fingerprint Not Found";
        setErrorMsg(backendMessage);
        alert(backendMessage);
      }
    } catch (err: any) {
      console.error("Fetch Exception Caught:", err);
      setErrorMsg(err.message || "Network error. Server could be down.");
      alert("Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-8 p-4">
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-4xl font-bold tracking-tight">Verify Fingerprint</h1>
        <p className="text-zinc-500 text-sm">Reflect AI Smart Mirror Biometric Login</p>
      </div>

      <button
        onClick={verifyFinger}
        disabled={loading}
        className={`px-10 py-5 rounded-xl font-semibold transition-all shadow-lg ${
          loading 
            ? "bg-zinc-700 text-zinc-400 cursor-not-allowed" 
            : "bg-green-600 hover:bg-green-500 text-white active:scale-95"
        }`}
      >
        {loading ? "Scanning Hardware..." : "Scan Finger"}
      </button>

      {/* Dynamic Error Status Box */}
      {errorMsg && (
        <div className="bg-red-950/50 border border-red-500/30 px-6 py-3 rounded-lg max-w-sm text-center">
          <p className="text-red-400 text-sm">❌ {errorMsg}</p>
        </div>
      )}

      {/* Dynamic Success User Dashboard Integration Card */}
      {user && (
        <div className="text-center bg-zinc-900/60 border border-zinc-800 p-8 rounded-2xl max-w-sm w-full shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
          <div className="w-16 h-16 bg-green-950 text-green-400 border border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          
          <h2 className="text-2xl font-bold tracking-wide">{user.name}</h2>
          <p className="text-zinc-400 text-sm mt-1">{user.email}</p>
          
          <div className="mt-4 inline-block bg-zinc-800 text-xs text-zinc-300 font-mono px-3 py-1 rounded-full uppercase tracking-wider">
            Role: {user.role || "User"}
          </div>

          <div className="mt-6 border-t border-zinc-800 pt-4">
            <p className="text-green-400 font-medium flex items-center justify-center gap-2">
              Verified Authenticated ✅
            </p>
          </div>
        </div>
      )}
    </div>
  );
}