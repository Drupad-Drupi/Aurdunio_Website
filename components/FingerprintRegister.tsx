"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");

  const scanFinger = async () => {
    try {
      if (!fingerId) {
        alert("Please enter a Fingerprint ID");
        return;
      }

      const res = await fetch(
        `${API_BASE_URL}/api/fingerprint/register-scan`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fingerId: parseInt(fingerId),
          }),
        }
      );

      const data = await res.json();

      console.log(data);

      if (data.success) {
        setFingerId(data.fingerID.toString());
        alert(`Fingerprint ID ${data.fingerID} registered`);
      } else {
        alert(data.error || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  const saveUser = async () => {
    try {
      await fetch(
        `${API_BASE_URL}/api/fingerprint/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            role,
            fingerId,
          }),
        }
      );

      alert("Fingerprint Registered");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-5">
      <h1 className="text-4xl font-bold">Register Fingerprint</h1>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="p-4 rounded-xl text-black w-96"
      />

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="p-4 rounded-xl text-black w-96"
      />

      <input
        placeholder="Role"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="p-4 rounded-xl text-black w-96"
      />

      <input
        type="number"
        placeholder="Fingerprint ID (1-127)"
        value={fingerId}
        onChange={(e) => setFingerId(e.target.value)}
        className="p-4 rounded-xl text-black w-96"
      />

      <button
        onClick={scanFinger}
        className="bg-blue-600 px-8 py-4 rounded-xl w-96 font-medium text-lg"
      >
        Scan Finger
      </button>

      <button
        onClick={saveUser}
        className="bg-green-600 px-8 py-4 rounded-xl w-96 font-medium text-lg"
      >
        Save
      </button>
    </div>
  );
}