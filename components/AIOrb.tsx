"use client";

import { useState } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { motion } from "framer-motion";

export default function AIOrb() {
  const [reply, setReply] = useState(
    "Tap to talk"
  );

  const {
    transcript,
    listening,
    resetTranscript,
  } = useSpeechRecognition();

  const speak = (text: string) => {
    speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    const voices =
      speechSynthesis.getVoices();

    const female =
      voices.find((v) =>
        v.name.includes(
          "Google UK English Female"
        )
      ) ||
      voices.find((v) =>
        v.name.toLowerCase().includes(
          "female"
        )
      ) ||
      voices[0];

    utterance.voice = female;
    utterance.rate = 1;
    utterance.pitch = 1.05;

    speechSynthesis.speak(utterance);
  };

  const askAI = async (
    message: string
  ) => {
    try {
      setReply("Thinking...");

      const res = await fetch(
        "https://YOUR-CLOUDFLARE-URL/chat",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            message,
          }),
        }
      );

      const data = await res.json();

      setReply(data.reply);
      speak(data.reply);
    } catch (err) {
      console.error(err);
      setReply(
        "Sorry, I am offline."
      );
    }
  };

  const startListening = () => {
    resetTranscript();

    SpeechRecognition.startListening({
      continuous: false,
      language: "en-US",
    });
  };

  const stopListening = async () => {
    SpeechRecognition.stopListening();

    setTimeout(() => {
      if (transcript.trim()) {
        askAI(transcript);
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center gap-6">

      <motion.div
        onClick={() => {
          if (listening) {
            stopListening();
          } else {
            startListening();
          }
        }}
        className="
          w-44
          h-44
          rounded-full
          cursor-pointer
          flex
          items-center
          justify-center
          bg-cyan-500/10
          border
          border-cyan-400/40
          shadow-[0_0_80px_rgba(0,255,255,0.4)]
        "
        animate={{
          scale: listening
            ? [1, 1.15, 1]
            : 1,
        }}
        transition={{
          duration: 1,
          repeat: listening
            ? Infinity
            : 0,
        }}
      >
        <div className="text-6xl">
          {listening
            ? "🎤"
            : "🤖"}
        </div>
      </motion.div>

      <div className="text-center max-w-md">
        <p className="text-zinc-300">
          {reply}
        </p>

        {transcript && (
          <p className="text-zinc-500 text-sm mt-2">
            You: {transcript}
          </p>
        )}
      </div>
    </div>
  );
}