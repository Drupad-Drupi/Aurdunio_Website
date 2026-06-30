"use client";

import { useEffect, useRef, useState } from "react";

export default function VoiceWave({ listening }: { listening: boolean }) {
  const [bars, setBars] = useState<number[]>(Array(20).fill(5));

  const animationRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    // If not listening, reset the bars to baseline and don't start the mic
    if (!listening) {
      setBars(Array(20).fill(5));
      return;
    }

    let audioContext: AudioContext;
    let analyser: AnalyserNode;
    let source: MediaStreamAudioSourceNode;

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });

        streamRef.current = stream;

        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;

        source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);

        const animate = () => {
          analyser.getByteFrequencyData(data);

          const newBars = Array.from(data.slice(0, 20)).map((v) =>
            Math.max(5, v / 3)
          );

          setBars(newBars);

          animationRef.current = requestAnimationFrame(animate);
        };

        animate();
      } catch (err) {
        console.error("Mic error:", err);
      }
    };

    start();

    // Clean up when listening turns false OR the component unmounts
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      if (audioContext) {
        audioContext.close();
      }
    };
  }, [listening]);

  return (
    <div className="flex items-end justify-center gap-1 h-24 mt-6">
      {bars.map((h, i) => (
        <div
          key={i}
          className="w-2 bg-cyan-400 rounded-full transition-all duration-75 ease-out"
          style={{
            height: `${h}px`,
          }}
        />
      ))}
    </div>
  );
}