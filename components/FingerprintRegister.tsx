"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/config";

export default function FingerprintRegister() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [fingerId, setFingerId] = useState("");
  const [isScanned, setIsScanned] = useState(false);

  const scanFinger = async () => {
    try {
      if (!fingerId) {
        alert("Please enter a valid hardware Fingerprint ID.");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });

      const data = await res.json();
      if (data.success) {
        setIsScanned(true);
        alert(`Biometric hardware assigned to slot: ${data.fingerID}`);
      } else {
        alert(data.error || "Biometric scan sequence rejected.");
      }
    } catch (err) {
      console.error(err);
      alert("Hardware loop communication connection error.");
    }
  };

  const saveUser = async () => {
    if (!name || !email || !role || !pin || !fingerId) {
      alert("Please fill out all identity profile variables.");
      return;
    }
    if (pin !== confirmPin) {
      alert("Security PIN configurations do not match.");
      return;
    }
    if (pin.length !== 6) {
      alert("The security entry PIN must be exactly 6 digits.");
      return;
    }
    if (!isScanned) {
      alert("Scan fingerprint before committing profiles to the node matrix.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, fingerId, pin }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Identity matrix committed successfully!");
        router.push("/fingerprint");
      } else {
        alert(data.error || "Database persistence fault.");
      }
    } catch (err) {
      console.error(err);
      alert("Database cluster transmission error.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-4 p-6 select-none font-sans">
      <div className="text-center mb-2">
        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-100">
          Identity Registrar
        </h1>
        <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-1">
          Reflect AI Core Provisioning Matrix
        </p>
      </div>

      <div className="space-y-3 w-96">
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white w-full focus:outline-none focus:border-zinc-600 transition-colors"
        />
        <input
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white w-full focus:outline-none focus:border-zinc-600 transition-colors"
        />
        <input
          placeholder="System Access Level / Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white w-full focus:outline-none focus:border-zinc-600 transition-colors"
        />
        <input
          type="number"
          placeholder="Fingerprint Slot Identifier (1-127)"
          value={fingerId}
          onChange={(e) => setFingerId(e.target.value)}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white w-full focus:outline-none focus:border-zinc-600 transition-colors"
        />
        <input
          type="password"
          maxLength={6}
          placeholder="Backup Security PIN (6 Digits)"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white w-full font-mono focus:outline-none focus:border-zinc-600 transition-colors"
        />
        <input
          type="password"
          maxLength={6}
          placeholder="Confirm Security PIN"
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white w-full font-mono focus:outline-none focus:border-zinc-600 transition-colors"
        />
      </div>

      <div className="flex flex-col gap-3 w-96 mt-2">
        <button
          onClick={scanFinger}
          className={`px-8 py-3.5 rounded-xl font-medium transition-all ${
            isScanned
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
              : "bg-blue-600 hover:bg-blue-500 active:scale-95 text-white"
          }`}
        >
          {isScanned ? "✓ Biometric Array Enrolled" : "Scan Peripheral Node Finger"}
        </button>

        <button
          onClick={saveUser}
          className="bg-green-600 hover:bg-green-500 active:scale-95 px-8 py-3.5 rounded-xl font-medium transition-all text-white"
        >
          Commit Profile Data
        </button>
        <button
          onClick={() => router.push("/fingerprint")}
          className="text-zinc-500 hover:text-zinc-300 text-xs font-mono tracking-wider transition-colors mt-2 text-center"
        >
          [ Cancel / Go Back ]
        </button>
      </div>
    </div>
  );
}