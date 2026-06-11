"use client";

import { motion } from "framer-motion";

export default function AIOrb() {
  return (
    <div className="flex flex-col items-center justify-center">

      <motion.div
        className="
          relative
          w-40
          h-40
          rounded-full
          bg-cyan-500/20
          border border-cyan-400/50
          backdrop-blur-xl
          shadow-[0_0_50px_rgba(34,211,238,0.5)]
        "
        animate={{
          scale: [1, 1.08, 1],
          boxShadow: [
            "0 0 30px rgba(34,211,238,0.4)",
            "0 0 70px rgba(34,211,238,0.8)",
            "0 0 30px rgba(34,211,238,0.4)",
          ],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >

        {/* Inner Core */}
        <motion.div
          className="
            absolute
            inset-6
            rounded-full
            bg-cyan-400/30
            border border-cyan-300
          "
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        {/* Center */}
        <motion.div
          className="
            absolute
            inset-14
            rounded-full
            bg-cyan-300
          "
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
          }}
        />

      </motion.div>

      <p className="mt-6 text-cyan-300 tracking-[0.3em] uppercase">
        Reflect AI
      </p>

      <p className="text-slate-400 text-sm mt-2">
        Idle • Ready to Assist
      </p>

    </div>
  );
}