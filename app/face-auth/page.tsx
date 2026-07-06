"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as faceapi from "face-api.js";

export default function FaceAuthPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState("Initializing System Vectors...");
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<any>(null);

  // Core orchestration refs to prevent overlapping requests and race conditions
  const isVerifying = useRef(false);
  const faceStableTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isFaceStable = useRef(false);

  // 1. Authenticate 2FA Handshake state & Load Models on mount
  useEffect(() => {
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

        // Load specific tiny models chosen for speed and efficiency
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
      if (faceStableTimeoutRef.current) clearTimeout(faceStableTimeoutRef.current);
    };
  }, []);

  // 2. Control Webcam Stream Lifecycle (Optimized camera resolution for iPad edge execution)
  const startVideo = () => {
    navigator.mediaDevices
      .getUserMedia({ 
        video: { 
          width: 320, 
          height: 240, 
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

  // Dedicated single matrix processing block
  const verifyFaceBiometrics = async (fingerId: number | string) => {
    // Problem 3 Fix: Concurrency guard immediately blocks overlapping cycles
    if (!videoRef.current || isVerifying.current) return;
    
    isVerifying.current = true;
    setStatus("Generating face matrix descriptor...");

    try {
      // Problem 5 Fix: Constrained input size to 224 for dramatic processing gains
      const detectionWithDescriptor = await faceapi
        .detectSingleFace(
          videoRef.current, 
          new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.6 })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detectionWithDescriptor) {
        setStatus("Lost face target during extraction. Retrying...");
        isVerifying.current = false;
        isFaceStable.current = false;
        return;
      }

      setStatus("Validating 2FA token with secure vault...");

      // Strict 3-second backend verification network timeout controller
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      // Problem 1 Fix: Removed API_BASE_URL prefix. Calling internal Next.js API route directly.
      const res = await fetch("/api/face/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ 
          descriptor: Array.from(detectionWithDescriptor.descriptor),
          userId: fingerId // Problem 4 Fix: Explicitly sending finger_id mapping match
        }),
      });
      
      clearTimeout(timeoutId);
      const data = await res.json();
      
      if (data.success) {
        setStatus("2FA Success! Syncing session profile...");
        stopVideo(); // Kill camera tracks instantly
        
        localStorage.removeItem("pending_2fa_user");
        localStorage.setItem("reflect_user_session", JSON.stringify(pendingUser));
        
        router.push('/'); 
      } else {
        setStatus("Biometric mismatch. Keep face steady to retry...");
        isVerifying.current = false;
        isFaceStable.current = false;
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setStatus("Verification timeout. Re-indexing canvas...");
      } else {
        console.error("Backend transmission matrix error:", err);
        setStatus("Network error. Retrying framework sync...");
      }
      isVerifying.current = false;
      isFaceStable.current = false;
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

    // Execution rate lowered down to steady 500ms intervals to manage device thermal limits
    const intervalId = setInterval(async () => {
      // Skip loop iterations if a network verification request payload is already in-flight
      if (!videoRef.current || isVerifying.current) return; 

      // Problem 5 Fix: Fast micro-inference utilizing identical 224 boundaries
      const detections = await faceapi.detectAllFaces(
        videoRef.current, 
        new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.6 })
      );

      // Simple UI overlay update (Landmarks removed for performance)
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          faceapi.draw.drawDetections(canvas, resizedDetections);
        }
      }

      // Problem 4 Fix: Extract finger_id directly from the stage 1 context
      const targetFingerId = pendingUser?.finger_id;

      if (detections.length > 0 && targetFingerId) {
        // Enforce a 1-second visual stability window before capturing descriptor matrix
        if (!isFaceStable.current) {
          isFaceStable.current = true;
          setStatus("Face targeted. Stand still for 1s...");
          
          if (faceStableTimeoutRef.current) clearTimeout(faceStableTimeoutRef.current);
          
          faceStableTimeoutRef.current = setTimeout(() => {
            verifyFaceBiometrics(targetFingerId);
          }, 1000);
        }
      } else {
        if (faceStableTimeoutRef.current) {
          clearTimeout(faceStableTimeoutRef.current);
          faceStableTimeoutRef.current = null;
        }
        isFaceStable.current = false;
        setStatus(`Awaiting validation target: ${pendingUser?.name || "Operator"}...`);
      }
    }, 500);

    return () => clearInterval(intervalId);
  };

  return (
    <div className="min-h-[100dvh] h-[100dvh] w-screen bg-black text-white flex flex-col items-center justify-center p-6 select-none relative overflow-hidden fixed inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.4)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-900 p-8 rounded-3xl backdrop-blur-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] z-10 flex flex-col gap-6 items-center">
        
        <div className="text-center flex flex-col gap-1 w-full">
          <span className="text-[10px] font-mono tracking-widest text-amber-500 uppercase">
            [ Security Stage 2: Multi-Factor Authentication ]
          </span>
          <h1 className="text-2xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase font-mono mt-1">
            Face Recognition Gate
          </h1>
          <p className="text-zinc-600 text-[10px] tracking-[0.2em] font-mono uppercase min-h-[15px]">
            {status}
          </p>
        </div>

        {authError && (
          <div className="w-full bg-red-950/20 border border-red-900/50 text-red-400 p-3 rounded-xl text-center text-xs font-mono">
            ⚠ {authError}
          </div>
        )}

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

        {pendingUser && (
          <p className="text-[10px] font-mono text-zinc-500">
            Target User: <span className="text-zinc-300 font-bold uppercase">{pendingUser.name}</span>
          </p>
        )}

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