"use client";

import { useRouter } from "next/navigation";

export default function Fingerprint() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-10">

      <h1 className="text-5xl font-bold">
        🔐 Fingerprint Setup
      </h1>

      <div className="flex gap-8">

        <button
          onClick={() =>
            router.push("/fingerprint/register")
          }
          className="
            px-12 py-8
            rounded-3xl
            bg-blue-600
            hover:bg-blue-700
            text-2xl
            shadow-lg
          "
        >
          📝 Register
        </button>

        <button
          onClick={() =>
            router.push("/fingerprint/verify")
          }
          className="
            px-12 py-8
            rounded-3xl
            bg-green-600
            hover:bg-green-700
            text-2xl
            shadow-lg
          "
        >
          🔍 Verify
        </button>

      </div>
    </div>
  );
}