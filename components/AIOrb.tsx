"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { API_BASE_URL } from "@/lib/config";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function AIOrb() {
  const [listening, setListening] = useState(false);
  const [reply, setReply] = useState("Tap the orb and speak.");
  const [transcript, setTranscript] = useState("");

  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setReply("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      console.log("Listening...");
      setListening(true);
      setReply("Listening...");
    };

    recognition.onend = () => {
      console.log("Stopped");
      setListening(false);
    };

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;

      console.log("Transcript:", text);
      setTranscript(text);
      askAI(text);
    };

    recognition.onerror = (event: any) => {
      console.log("Speech Error:", event.error);
      setListening(false);
      
      if (event.error === "not-allowed") {
        setReply("Microphone permission denied.");
      } else {
        setReply(`Mic Error: ${event.error}`);
      }
    };

    recognitionRef.current = recognition;
  }, []);

  // Speak function with native Markdown and emoji stripping
  const speak = (text: string) => {
    speechSynthesis.cancel();

    // Cleans formatting out of TTS so it sounds fluid
    const speechText = text
      .replace(/[*#`>-]/g, "") 
      .replace(/[^\p{L}\p{N}\s.,!?]/gu, "") 
      .replace(/\s+/g, " ") 
      .trim();

    const utterance = new SpeechSynthesisUtterance(speechText);
    const voices = speechSynthesis.getVoices();

    const female =
      voices.find((v) => v.name.includes("Google UK English Female")) ||
      voices.find((v) => v.name.toLowerCase().includes("female")) ||
      voices[0];

    if (female) {
      utterance.voice = female;
    }

    utterance.rate = 1;
    utterance.pitch = 1.1;

    speechSynthesis.speak(utterance);
  };

  // Ask Flask/Ollama
  const askAI = async (message: string) => {
    try {
      setReply("Thinking...");

      const res = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      console.log(data);

      const aiReply = data.reply || "Sorry, I couldn't respond.";

      // Display the original formatted text to the screen
      setReply(aiReply);

      // Speak the filtered text string
      speak(aiReply);
    } catch (err) {
      console.error(err);
      setReply("Unable to contact Reflect AI.");
    }
  };

  // Toggle microphone — Streamlined exclusively for mobile-and-desktop safety
  const toggleMic = () => {
    if (!recognitionRef.current) return;

    // Mobile Fix 1: Instantly primes/unlocks the Speech Audio context on mobile tap
    speechSynthesis.cancel();
    const silentPreroll = new SpeechSynthesisUtterance("");
    speechSynthesis.speak(silentPreroll);

    if (listening) {
      recognitionRef.current.stop();
      return;
    }

    setTranscript("");

    try {
      // Mobile Fix 2: Fire completely synchronously. 
      // Do NOT invoke navigator.mediaDevices.getUserMedia here, as it conflicts 
      // with mobile WebKit Speech engines and creates hardware blocks.
      recognitionRef.current.start();
    } catch (err) {
      console.error("Failed to start recognition:", err);
      setListening(false);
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
          border border-cyan-400/50
          backdrop-blur-xl
          shadow-[0_0_50px_rgba(34,211,238,0.5)]
          cursor-pointer
        "
        animate={{
          scale: listening ? [1, 1.15, 1] : [1, 1.05, 1],
          boxShadow: listening
            ? [
                "0 0 30px rgba(34,211,238,0.4)",
                "0 0 90px rgba(34,211,238,1)",
                "0 0 30px rgba(34,211,238,0.4)",
              ]
            : ["0 0 30px rgba(34,211,238,0.4)"],
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
        }}
      >
        <motion.div
          className="
            absolute
            inset-6
            rounded-full
            bg-cyan-400/30
            border border-cyan-300
          "
          animate={{ rotate: 360 }}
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
          animate={{
            scale: listening ? [1, 1.3, 1] : [1, 1.1, 1],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
          }}
        />
      </motion.div>

      <p className="mt-6 text-cyan-300 tracking-[0.3em] uppercase">
        Reflect AI
      </p>

      <p className="text-slate-400 text-sm mt-2 text-center whitespace-pre-line">
        {reply}
      </p>

      {transcript && (
        <p className="text-zinc-500 text-sm mt-2 text-center">
          You: {transcript}
        </p>
      )}
    </div>
  );
}