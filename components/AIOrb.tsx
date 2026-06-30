"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { API_BASE_URL } from "@/lib/config";

export default function AIOrb() {
  const [reply, setReply] = useState(
    "Tap the orb and speak."
  );

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  if (!browserSupportsSpeechRecognition) {
    return (
      <p className="text-red-400">
        Browser does not support speech recognition.
      </p>
    );
  }

  const speak = (text: string) => {
    speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    const voices =
      speechSynthesis.getVoices();

    const female =
      voices.find(v =>
        v.name.includes(
          "Google UK English Female"
        )
      ) ||
      voices.find(v =>
        v.name.toLowerCase().includes(
          "female"
        )
      ) ||
      voices[0];

    if (female) {
      utterance.voice = female;
    }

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
        `${API_BASE_URL}/chat`,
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

      console.log(data);

      setReply(data.reply);
      speak(data.reply);
    } catch (err) {
      console.error(err);
      setReply(
        "Unable to contact Reflect AI."
      );
    }
  };

  const toggleMic = () => {
    if (!listening) {
      resetTranscript();

      SpeechRecognition.startListening({
        continuous: false,
        language: "en-US",
      });
    } else {
      SpeechRecognition.stopListening();

      setTimeout(() => {
        const text =
          transcript.trim();

        console.log(
          "Transcript:",
          text
        );

        if (text) {
          askAI(text);
        }
      }, 500);
    }
  };

  return (
    <div className="flex flex-col items-center">

      <motion.div
        onClick={toggleMic}
        className="
          relative
          w-40
          h-40
          rounded-full
          bg-cyan-500/20
          border
          border-cyan-400/50
          backdrop-blur-xl
          cursor-pointer
        "
        animate={{
          scale: listening
            ? [1, 1.12, 1]
            : [1, 1.05, 1],
        }}
        transition={{
          duration: 1.2,
          repeat: Infinity,
        }}
      >
        <motion.div
          className="
            absolute
            inset-6
            rounded-full
            bg-cyan-400/30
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

        <motion.div
          className="
            absolute
            inset-14
            rounded-full
            bg-cyan-300
          "
        />
      </motion.div>

      <p className="mt-6 text-cyan-300 uppercase">
        Reflect AI
      </p>

      <p className="text-slate-400 text-sm mt-2 text-center">
        {reply}
      </p>

      {transcript && (
        <p className="text-zinc-500 text-sm mt-2">
          You: {transcript}
        </p>
      )}
    </div>
  );
}