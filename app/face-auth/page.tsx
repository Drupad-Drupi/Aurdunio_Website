"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as faceapi from "face-api.js";
import { API_BASE_URL } from "@/lib/config";

export default function FaceAuthPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState("Initializing System Vectors...");
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<any>(null);

  // 1. Authenticate 2FA Handshake state & Load Models on mount
  useEffect(() => {
    // Read the pending 1st Factor session
    const storedPending = localStorage.getItem("pending_2fa_user");
    if (!storedPending) {
      setAuthError("No pending authentication session found. Returning to Stage 1 gate...");
      setTimeout(() => {
        router.push("/");
      }, 2000);
      return;
    }

    try {
      setPendingUser(JSON.parse(storedPending));
    } catch (e) {
      localStorage.removeItem("pending_2fa_user");
      router.push("/");
      return;
    }

    async function loadModelsAndStartVideo() {
      try {
        setStatus("Loading Neural Networks...");
        const MODEL_URL = "/models";

        // Load specific tiny models chosen in Step 2
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        setStatus("Accessing Camera Peripheral...");
        startVideo();
      } catch (err) {
        console.error(err);
        setAuthError("Failed to load biometrics model array.");
        setIsLoading(false);
      }
    }
    loadModelsAndStartVideo();

    return () => {
      stopVideo();
    };
  }, []);

  // 2. Control Webcam Stream Lifecycle
  const startVideo = () => {
    navigator.mediaDevices
      .getUserMedia({ 
        video: { 
          width: 640, 
          height: 480, 
          facingMode: "user" 
        } 
      })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsLoading(false);
          setStatus("2FA Face Scan Active...");
        }
      })
      .catch((err) => {
        console.error(err);
        setAuthError("Camera access denied or device offline.");
        setIsLoading(false);
      });
  };

  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  // 3. Periodic Face Detection Loop
  const handleVideoPlay = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const displaySize = { 
      width: videoRef.current.videoWidth, 
      height: videoRef.current.videoHeight 
    };
    
    faceapi.matchDimensions(canvasRef.current, displaySize);

    const intervalId = setInterval(async () => {
      if (!videoRef.current) return;

      // Detect face using the configured TinyFaceDetector options
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors();

      const resizedDetections = faceapi.resizeResults(detections, displaySize);

      // Clear layout and re-draw boxes/points safely over stream
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Render features (box indicators and landmark structures)
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
      }

      if (detections.length > 0) {
        setStatus("Face Vector Acquired. Validating 2FA token...");
        
        // Extract descriptor floating matrix
        const faceDescriptor = detections[0].descriptor;
        
        try {
          // Send face data ALONG with the target user ID to prevent spoofing other accounts
          const res = await fetch(`${API_BASE_URL}/api/face/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              descriptor: Array.from(faceDescriptor),
              userId: pendingUser?.id || pendingUser?._id
            }),
          });
          
          const data = await res.json();
          
          if (data.success) {
            setStatus("2FA Success! Syncing session profile...");
            clearInterval(intervalId);
            stopVideo();
            
            // 1. Clear out intermediate memory
            localStorage.removeItem("pending_2fa_user");
            // 2. Commit full authorization token context so home page unlocks
            localStorage.setItem("reflect_user_session", JSON.stringify(pendingUser));
            
            // 3. Boot system to core panel
            router.push('/'); 
          } else {
            setStatus("Biometric mismatch for this user. Retrying...");
          }
        } catch (err) {
          console.error("Connection matrix error with authentication backend:", err);
        }
      } else {
        setStatus(`Awaiting verification for: ${pendingUser?.name || "Operator"}...`);
      }
    }, 250); // Poll every 250ms

    return () => clearInterval(intervalId);
  };

  return (
    <div className="min-h-[100dvh] h-[100dvh] w-screen bg-black text-white flex flex-col items-center justify-center p-6 select-none relative overflow-hidden fixed inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.4)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-900 p-8 rounded-3xl backdrop-blur-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] z-10 flex flex-col gap-6 items-center">
        
        {/* Terminal Header */}
        <div className="text-center flex flex-col gap-1 w-full">
          <span className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">
            [ Security Stage 2: Multi-Factor Authentication ]
          </span>
          <h1 className="text-2xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase font-mono mt-1">
            Face Recognition Gate
          </h1>
          <p className="text-zinc-600 text-[10px] tracking-[0.2em] font-mono uppercase">
            {status}
          </p>
        </div>

        {/* Diagnostic Status Box */}
        {authError && (
          <div className="w-full bg-red-950/20 border border-red-900/50 text-red-400 p-3 rounded-xl text-center text-xs font-mono">
            ⚠ {authError}
          </div>
        )}

        {/* Video Canvas Capture Core Sandbox */}
        <div className="relative w-full aspect-video bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
          {isLoading && (
            <div className="absolute z-20 flex flex-col items-center gap-2">
              <span className="text-2xl animate-spin text-zinc-500">⏳</span>
            </div>
          )}
          
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            onPlay={handleVideoPlay}
            className="w-full h-full object-cover transform -scale-x-100"
          />
          
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none transform -scale-x-100"
          />
        </div>

        {/* Show profile details being expected by scanner */}
        {pendingUser && (
          <p className="text-[10px] font-mono text-zinc-500">
            Target User: <span className="text-zinc-300 font-bold uppercase">{pendingUser.name}</span>
          </p>
        )}

        {/* Return Button */}
        <button
          onClick={() => {
            stopVideo();
            localStorage.removeItem("pending_2fa_user");
            router.push("/");
          }}
          className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-[10px] font-mono uppercase tracking-wider text-zinc-400 hover:text-white transition-all active:scale-95 cursor-pointer"
        >
          Abort Authentication Sequence
        </button>
      </div>
    </div>
  );
}