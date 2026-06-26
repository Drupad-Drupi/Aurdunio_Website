"use client";

import { useState } from "react";

export default function FingerprintVerify() {
  const [user, setUser] = useState<any>(
    null
  );

  const verifyFinger = async () => {
    try {
      const res = await fetch(
        "http://192.168.1.107:5000/api/fingerprint/verify"
      );

      const data = await res.json();

      if (data.success) {
        setUser(data.user);
      } else {
        alert("Fingerprint Not Found");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-8">

      <h1 className="text-4xl font-bold">
        Verify Fingerprint
      </h1>

      <button
        onClick={verifyFinger}
        className="bg-green-600 px-10 py-5 rounded-xl"
      >
        Scan Finger
      </button>

      {user && (
        <div className="text-center">
          <h2 className="text-3xl">
            {user.name}
          </h2>

          <p>{user.email}</p>
          <p>{user.role}</p>

          <p className="text-green-400">
            Verified ✅
          </p>
        </div>
      )}
    </div>
  );
}