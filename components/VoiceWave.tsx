"use client";

import { motion } from "framer-motion";

const bars = [1, 2, 3, 4, 5, 6, 7];

export default function VoiceWave() {
  return (
    <div className="flex items-end justify-center gap-2 h-20">
      {bars.map((bar) => (
        <motion.div
          key={bar}
          className="w-2 rounded-full bg-cyan-400"
          animate={{
            height: [20, 60, 30, 80, 25, 50, 20],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: bar * 0.1,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}