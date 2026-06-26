"use client";

import { useState } from "react";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] =
    useState("");

  const scanFinger = async () => {
    try {
      const res = await fetch(
        "http://192.168.1.107:5000/api/fingerprint/register-scan"
      );

      const data = await res.json();

      if (data.success) {
        setFingerId(data.fingerID);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveUser = async () => {
    try {
      await fetch(
        "http://192.168.1.107:5000/api/fingerprint/register",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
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

      <h1 className="text-4xl font-bold">
        Register Fingerprint
      </h1>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) =>
          setName(e.target.value)
        }
        className="p-4 rounded-xl text-black w-96"
      />

      <input
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
        className="p-4 rounded-xl text-black w-96"
      />

      <input
        placeholder="Role"
        value={role}
        onChange={(e) =>
          setRole(e.target.value)
        }
        className="p-4 rounded-xl text-black w-96"
      />

      <button
        onClick={scanFinger}
        className="bg-blue-600 px-8 py-4 rounded-xl"
      >
        Scan Finger
      </button>

      <input
        value={fingerId}
        readOnly
        placeholder="Fingerprint ID"
        className="p-4 rounded-xl text-black w-96"
      />

      <button
        onClick={saveUser}
        className="bg-green-600 px-8 py-4 rounded-xl"
      >
        Save
      </button>
    </div>
  );
}