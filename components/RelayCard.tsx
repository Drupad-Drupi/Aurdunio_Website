"use client";

import { useState } from "react";

export default function RelayCard() {
  const [devices, setDevices] = useState({
    light: false,
    fan: false,
    socket: false,
    spare: false,
  });

  const toggle = (device: keyof typeof devices) => {
    setDevices((prev) => ({
      ...prev,
      [device]: !prev[device],
    }));
  };

  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6 text-white shadow-lg">
      <h2 className="text-2xl font-semibold mb-4">
        ⚡ Home Automation
      </h2>

      <div className="space-y-3">

        {Object.entries(devices).map(([name, status]) => (
          <div
            key={name}
            className="flex items-center justify-between"
          >
            <span className="capitalize">
              {name}
            </span>

            <button
              onClick={() =>
                toggle(name as keyof typeof devices)
              }
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                status
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {status ? "ON" : "OFF"}
            </button>
          </div>
        ))}

      </div>
    </div>
  );
}