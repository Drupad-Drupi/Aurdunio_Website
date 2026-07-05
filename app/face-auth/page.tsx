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

  // Core orchestration refs to prevent race conditions and tracking states across intervals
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

  // 2. Control Webcam Stream Lifecycle (Step 5: Lowered camera resolution for high performance)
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

  // Dedicated single matrix processing block (Step 6 & 10)
  const verifyFaceBiometrics = async (userId: string) => {
    if (!videoRef.current || isVerifying.current) return;
    
    isVerifying.current = true;
    setStatus("Generating face matrix descriptor...");

    try {
      // Step 6: Generate descriptor exactly ONCE after stabilization is complete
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

      // Step 10: Setup a strict 3-second backend verification timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const res = await fetch(`${API_BASE_URL}/api/face/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ 
          descriptor: Array.from(detectionWithDescriptor.descriptor),
          userId: userId
        }),
      });
      
      clearTimeout(timeoutId);
      const data = await res.json();
      
      if (data.success) {
        setStatus("2FA Success! Syncing session profile...");
        stopVideo(); // Step 8: Kill camera stream lines instantly to free memory
        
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

    // Step 3: Lowered detection loop check down to a steady 500ms intervals
    const intervalId = setInterval(async () => {
      // Step 2: Skip reading if a network verification payload is already processing
      if (!videoRef.current || isVerifying.current) return; 

      // Step 4: Run rapid lightweight checks using 224 input boundaries
      const detections = await faceapi.detectAllFaces(
        videoRef.current, 
        new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.6 })
      );

      // Step 7: Drawing complex landmarks has been removed to conserve processing loops. 
      // Only the structural bounding tracking container is preserved.
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          faceapi.draw.drawDetections(canvas, resizedDetections);
        }
      }

      const targetId = pendingUser?.id || pendingUser?._id;

      if (detections.length > 0 && targetId) {
        // Step 1: Enforce a 1-second visual stability window
        if (!isFaceStable.current) {
          isFaceStable.current = true;
          setStatus("Face targeted. Stand still for 1s...");
          
          if (faceStableTimeoutRef.current) clearTimeout(faceStableTimeoutRef.current);
          
          faceStableTimeoutRef.current = setTimeout(() => {
            verifyFaceBiometrics(targetId);
          }, 1000);
        }
      } else {
        // Wipe tracking references if subject breaks alignment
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
        
        {/* Terminal Header */}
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

        {/* Diagnostic Status Box */}
        {authError && (
          <div className="w-full bg-red-950/20 border border-red-900/50 text-red-400 p-3 rounded-xl text-center text-xs font-mono">
            ⚠ {authError}
          </div>
        )}

        {/* Video Sandbox Frame */}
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

        {/* User Identity Focus */}
        {pendingUser && (
          <p className="text-[10px] font-mono text-zinc-500">
            Target User: <span className="text-zinc-300 font-bold uppercase">{pendingUser.name}</span>
          </p>
        )}

        {/* Emergency Abort Sequence */}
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