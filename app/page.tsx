// app/page.tsx
'use client';

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as faceapi from "face-api.js";
import { API_BASE_URL } from "@/lib/config";
import SmartMirror from '@/components/SmartMirror';
import ClockCard from "../components/ClockCard";
import WeatherCard from "../components/WeatherCard";
import HealthCard from "../components/HealthCard";
import EnvironmentCard from "../components/EnvironmentCard";
import NewsCard from "../components/NewsCard";
import FaceStatusCard from "../components/FaceStatusCard";
import RelayCard from "../components/RelayCard";
import AIOrb from "../components/AIOrb";
import GlassCard from "../components/GlassCard";
import AttendanceCard from "../components/AttendanceCard";

export default function Home() {
  const router = useRouter();
  
  // ── AUTHENTICATION ENGINE SYSTEM STATE ──
  const [user, setUser] = useState<any>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [scanLoading, setScanLoading] = useState<boolean>(false);
  const [passwordLoading, setPasswordLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPasswordFallback, setShowPasswordFallback] = useState<boolean>(false);

  // ── 2FA MULTI-FACTOR ENGINE STATE ──
  const [twoFactorPending, setTwoFactorPending] = useState<boolean>(false);
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [faceStatus, setFaceStatus] = useState("Initializing Camera Vector Layer...");
  const [modelsLoaded, setModelsLoaded] = useState<boolean>(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Form Management Bindings for Inline Registration Gateway
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regRole, setRegRole] = useState("Admin");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regFingerId, setRegFingerId] = useState("");
  const [isFingerScanned, setIsFingerScanned] = useState(false);
  
  // ── NEW BIOMETRIC REGISTRATION VECTOR STATES ──
  const [regFaceDescriptor, setRegFaceDescriptor] = useState<number[] | null>(null);
  const [isFaceScanned, setIsFaceScanned] = useState(false);
  const [isRegFaceActive, setIsRegFaceActive] = useState(false);

  // Form Management Bindings for Fallback Password Security
  const [loginPassword, setLoginPassword] = useState("");

  // ── SCREEN SLEEP ENGINE STATE & TRACKERS ──
  const [sleeping, setSleeping] = useState(false);
  const lastActivity = useRef<number>(Date.now());
  const previousMotion = useRef<boolean>(false);

  // ── DASHBOARD NAVIGATION SYSTEM ──
  const [viewState, setViewState] = useState<'mirror' | 'dashboard'>('mirror');
  const touchStartY = useRef<number | null>(null);
  const dashboardContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollTopBtn, setShowScrollTopBtn] = useState(false);

  // ── GLOBAL REGISTRATION MODAL MANAGEMENT (RFID STUDENTS) ──
  const [attendanceStatus, setAttendanceStatus] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [studentRegName, setStudentRegName] = useState("");
  const [studentRegUsn, setStudentRegUsn] = useState("");
  const [regStep, setRegStep] = useState<"form" | "scanning" | "success">("form");
  const [scannedUid, setScannedUid] = useState("");

  // Pre-load faceapi neural networks silently on mount
  useEffect(() => {
    async function preloadModels() {
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Failed to preload FaceAPI configurations:", err);
      }
    }
    preloadModels();
  }, []);

  useEffect(() => {
    if (viewState === 'dashboard' && dashboardContainerRef.current) {
      dashboardContainerRef.current.scrollTop = 0;
    }
  }, [viewState]);

  useEffect(() => {
    const forceFullscreen = () => {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
                    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (isIOS) return;

      const docElm = document.documentElement;
      if (!document.fullscreenElement && !(document as any).webkitFullscreenElement && !(document as any).mozFullScreenElement) {
        if (docElm.requestFullscreen) {
          docElm.requestFullscreen().catch(() => {});
        } else if ((docElm as any).mozRequestFullScreen) {
          (docElm as any).mozRequestFullScreen();
        } else if ((docElm as any).webkitRequestFullscreen) {
          (docElm as any).webkitRequestFullscreen();
        } else if ((docElm as any).msRequestFullscreen) {
          (docElm as any).msRequestFullscreen();
        }
      }
    };

    window.addEventListener("click", forceFullscreen);
    window.addEventListener("touchstart", forceFullscreen);

    return () => {
      window.removeEventListener("click", forceFullscreen);
      window.removeEventListener("touchstart", forceFullscreen);
    };
  }, []);

  const handleDashboardScroll = () => {
    const container = dashboardContainerRef.current;
    if (!container) return;
    
    const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
    setShowScrollTopBtn(isNearBottom && container.scrollTop > 200);
  };

  const scrollToTop = () => {
    dashboardContainerRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    if (!user) return;

    const resetTimer = () => {
      lastActivity.current = Date.now();
      setSleeping(false);
    };

    const handleUserInteraction = () => {
      resetTimer();
    };

    window.addEventListener("pointerdown", handleUserInteraction);
    window.addEventListener("keydown", handleUserInteraction);
    window.addEventListener("mousemove", handleUserInteraction);

    const motionPollInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/motion`);
        const data = await res.json();
        if (data.success) {
          if (data.motion && !previousMotion.current) {
            resetTimer();
          }
          previousMotion.current = data.motion;
        }
      } catch (err) {
        console.error("PIR Sensor backend poll error:", err);
      }
    }, 1000);

    const inactivityCheckInterval = setInterval(() => {
      if (Date.now() - lastActivity.current > 30000) {
        setSleeping(true);
      }
    }, 1000);

    const handleWheel = (e: WheelEvent) => {
      if (sleeping || showRegisterModal) return;

      if (viewState === 'mirror') {
        if (e.deltaY > 30) {
          setViewState('dashboard');
          resetTimer();
        }
      } else if (viewState === 'dashboard') {
        const container = dashboardContainerRef.current;
        if (!container) return;

        if (container.scrollTop === 0 && e.deltaY < -30) {
          setViewState('mirror');
          resetTimer();
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null || sleeping || showRegisterModal) return;
      
      const currentY = e.touches[0].clientY;
      const diffY = touchStartY.current - currentY;

      if (viewState === 'mirror') {
        if (diffY > 50) {
          setViewState('dashboard');
          resetTimer();
          touchStartY.current = null;
        }
      } else if (viewState === 'dashboard') {
        const container = dashboardContainerRef.current;
        if (!container) return;

        if (container.scrollTop === 0 && diffY < -50) {
          setViewState('mirror');
          resetTimer();
          touchStartY.current = null;
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleUserInteraction);
      window.removeEventListener("keydown", handleUserInteraction);
      window.removeEventListener("mousemove", handleUserInteraction);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      clearInterval(motionPollInterval);
      clearInterval(inactivityCheckInterval);
    };
  }, [viewState, sleeping, showRegisterModal, user]);

  // ==========================================
  // TWO-FACTOR BIOMETRIC PIPELINE ACTIONS
  // ==========================================
  
  const startFaceTracking2FA = (targetUser: any) => {
    setTwoFactorPending(true);
    setPendingUser(targetUser);
    setFaceStatus("Acquiring video peripherals...");

    setTimeout(() => {
      navigator.mediaDevices
        .getUserMedia({ video: { width: 320, height: 240, facingMode: "user" } })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error(err);
          setAuthError("2FA Failed: Camera layout access denied.");
          setTwoFactorPending(false);
        });
    }, 100);
  };

  const stopFaceTracking2FA = () => {
    if (faceIntervalRef.current) clearInterval(faceIntervalRef.current);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setTwoFactorPending(false);
  };

  const handleFaceVideoPlay = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const displaySize = { 
      width: videoRef.current.videoWidth, 
      height: videoRef.current.videoHeight 
    };
    faceapi.matchDimensions(canvasRef.current, displaySize);

    faceIntervalRef.current = setInterval(async () => {
      if (!videoRef.current) return;

      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors();

      const resizedDetections = faceapi.resizeResults(detections, displaySize);
      
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        faceapi.draw.drawDetections(canvas, resizedDetections);
      }

      if (detections.length > 0) {
        setFaceStatus("Target Acquired. Processing identity verification...");
        const faceDescriptor = detections[0].descriptor;

        try {
          const res = await fetch(`${API_BASE_URL}/api/face/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              descriptor: Array.from(faceDescriptor),
              userId: pendingUser?.finger_id || pendingUser?.id || pendingUser?._id 
            }),
          });
          
          const data = await res.json();

          if (data.success) {
            setFaceStatus("Verification Success! Loading Core Systems...");
            clearInterval(faceIntervalRef.current!);
            
            if (videoRef.current && videoRef.current.srcObject) {
              (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
            }

            setUser(pendingUser);
            setTwoFactorPending(false);
            setPendingUser(null);
            lastActivity.current = Date.now();
          } else {
            // Displays real Supabase response failures explicitly on screen
            setFaceStatus(`Verification Rejected: ${data.error || data.message || "Matrix mismatch"}`);
          }
        } catch (err) {
          console.error("2FA communication link issue:", err);
          setFaceStatus("Network link error trying to verify face matrix.");
        }
      } else {
        setFaceStatus("Searching for facial matrix vectors...");
      }
    }, 400);
  };

  // ── ENROLLMENT FACE SCAN TRACKING LOOP ──
  const startRegistrationFaceTracking = () => {
    setIsRegFaceActive(true);
    setFaceStatus("Mapping Node Geometry Matrix...");

    setTimeout(() => {
      navigator.mediaDevices
        .getUserMedia({ video: { width: 320, height: 240, facingMode: "user" } })
        .then((stream) => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch((err) => {
          console.error(err);
          alert("Registration Matrix Error: Camera hardware offline.");
          setIsRegFaceActive(false);
        });
    }, 100);
  };

  const handleRegistrationFaceVideoPlay = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const displaySize = { 
      width: videoRef.current.videoWidth, 
      height: videoRef.current.videoHeight 
    };
    faceapi.matchDimensions(canvasRef.current, displaySize);

    faceIntervalRef.current = setInterval(async () => {
      if (!videoRef.current) return;

      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors();

      const resizedDetections = faceapi.resizeResults(detections, displaySize);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        faceapi.draw.drawDetections(canvas, resizedDetections);
      }

      if (detections.length > 0) {
        setFaceStatus("Face Enrolled! Core Vectors Extracted.");
        setRegFaceDescriptor(Array.from(detections[0].descriptor));
        setIsFaceScanned(true);

        clearInterval(faceIntervalRef.current!);
        if (videoRef.current && videoRef.current.srcObject) {
          (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
        }
        setIsRegFaceActive(false);
      } else {
        setFaceStatus("Analyzing coordinate paths... center your eyes on the camera.");
      }
    }, 300);
  };

  const handleVerifyFingerprint = async () => {
    setScanLoading(true);
    setAuthError(null);
    setShowPasswordFallback(false);
    setLoginPassword("");

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/verify`);
      if (!res.ok) throw new Error("Hardware scanning interface returned abnormal response.");
      
      const data = await res.json();
      if (data.success) {
        startFaceTracking2FA(data.user);
      } else {
        setAuthError(data.message || "Fingerprint array template match failed.");
        setShowPasswordFallback(true);
      }
    } catch (err) {
      setAuthError("Hardware scanning connection error. Try password fallback link.");
      setShowPasswordFallback(true);
    } finally {
      setScanLoading(false);
    }
  };

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPassword) return;
    setPasswordLoading(true);
    setAuthError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword }),
      });
      const data = await res.json();
      if (data.success) {
        startFaceTracking2FA(data.user);
      } else {
        setAuthError(data.message || "Credential authentication challenge denied.");
      }
    } catch {
      setAuthError("Network layer error contacting authorization endpoint.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleScanRegistrationFinger = async () => {
    if (!regFingerId) return alert("Please map a valid Target Slot ID mapping first.");
    setScanLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(regFingerId) }),
      });
      const data = await res.json();
      if (data.success) {
        setIsFingerScanned(true);
        alert(`Sensor matrix validation success. Enrolled to hardware target Slot ID: ${regFingerId}`);
      } else {
        alert(data.error || "Hardware registration template capture timeout.");
      }
    } catch {
      alert("Hardware communication pipe exception caught.");
    } finally {
      setScanLoading(false);
    }
  };

  const handleSaveRegisteredUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== regConfirmPassword) return alert("Security Validation failed: Passwords mismatch.");
    if (!isFingerScanned) return alert("Scan matching fingerprint template into hardware array memory first.");
    if (!isFaceScanned || !regFaceDescriptor) return alert("Please register the face matrix to map 2-Factor requirements.");

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fingerId: parseInt(regFingerId),
          name: regName,
          email: regEmail,
          role: regRole,
          password: regPassword,
          faceDescriptor: regFaceDescriptor,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Identity profile provisioning completed! Returning to core authentication gate.");
        setAuthMode('login');
        setShowPasswordFallback(false);
        setAuthError(null);
        setRegName(""); setRegEmail(""); setRegPassword(""); setRegConfirmPassword(""); setRegFingerId("");
        setIsFingerScanned(false);
        setIsFaceScanned(false);
        setRegFaceDescriptor(null);
      } else {
        alert(data.error || "Database persistence mapping failed.");
      }
    } catch {
      alert("Critical exceptions thrown handling remote account sync.");
    }
  };

  const handleRegisterFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegStep("scanning");
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/students/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: studentRegName, usn: studentRegUsn }),
      });
      const data = await res.json();
      
      if (data.success) {
        setScannedUid(data.uid);
        setRegStep("success");
        
        setTimeout(() => {
          setShowRegisterModal(false);
          setStudentRegName("");
          setStudentRegUsn("");
          setRegStep("form");
          setAttendanceStatus(`🎉 ${studentRegName} registered successfully!`);
        }, 2500);
      } else {
        alert(`Error: ${data.message || "Hardware execution failed."}`);
        setRegStep("form");
      }
    } catch {
      alert("Registration failed. Make sure backend is running.");
      setRegStep("form");
    }
  };

  const handleWakeGesture = () => {
    if (!user) return;
    setSleeping(false);
    lastActivity.current = Date.now();
  };

  const transitionConfig = {
    duration: 0.6,
    ease: [0.16, 1, 0.3, 1]
  } as const;

  // ==========================================
  // VIEW RENDER: GATEWAY INTERCEPT LAYER
  // ==========================================
  if (!user) {
    return (
      <div className="min-h-[100dvh] h-[100dvh] w-screen bg-black text-white flex flex-col items-center justify-center p-6 select-none relative overflow-hidden overscroll-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(24,24,27,0.4)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 p-8 rounded-3xl backdrop-blur-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] z-10 flex flex-col gap-6">
          <div className="text-center flex flex-col gap-1">
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent uppercase font-mono">
              Reflect Core OS
            </h1>
            <p className="text-zinc-600 text-[10px] tracking-[0.2em] font-mono uppercase">
              System Gateway Access Lock
            </p>
          </div>

          <AnimatePresence mode="wait">
            {authError && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-950/20 border border-red-900/50 text-red-400 p-3 rounded-xl text-center text-xs font-mono"
              >
                ⚠ {authError}
              </motion.div>
            )}
          </AnimatePresence>

          {/* TWO FACTOR VERIFICATION OVERLAY SCREEN INTERCEPT */}
          {twoFactorPending ? (
            <div className="flex flex-col gap-4 items-center">
              <div className="text-center">
                <span className="text-[10px] font-mono text-amber-500 uppercase tracking-widest animate-pulse">
                  [ 2FA Multi-Factor Active ]
                </span>
                <p className="text-zinc-400 font-mono text-xs mt-1 min-h-[32px] break-words max-w-[280px]">{faceStatus}</p>
              </div>

              <div className="relative w-full aspect-video bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
                {!modelsLoaded && (
                  <div className="absolute inset-0 bg-black/60 z-20 flex items-center justify-center text-xs font-mono text-zinc-500">
                    Hydrating Model Matrix Arrays...
                  </div>
                )}
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  onPlay={handleFaceVideoPlay}
                  className="w-full h-full object-cover transform -scale-x-100"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 w-full h-full pointer-events-none transform -scale-x-100"
                />
              </div>

              <p className="text-[10px] text-zinc-500 font-mono text-center">
                Operator Profile: <span className="text-zinc-300 font-bold">{pendingUser?.name}</span>
              </p>

              <button
                type="button"
                onClick={stopFaceTracking2FA}
                className="w-full py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 font-mono text-[10px] uppercase rounded-xl tracking-wider transition-all cursor-pointer"
              >
                Abort & Return to Gate
              </button>
            </div>
          ) : authMode === 'login' ? (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col items-center gap-3 py-2">
                <button
                  onClick={handleVerifyFingerprint}
                  disabled={scanLoading || passwordLoading}
                  className={`w-full py-4 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all border cursor-pointer ${
                    scanLoading 
                      ? "bg-zinc-900 text-zinc-600 border-zinc-800 cursor-not-allowed" 
                      : "bg-white text-black border-white hover:bg-zinc-200 active:scale-[0.98]"
                  }`}
                >
                  {scanLoading ? "Scanning Vector Array..." : "Scan Biometric Fingerprint"}
                </button>
              </div>

              <AnimatePresence>
                {showPasswordFallback && (
                  <motion.form 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleVerifyPassword} 
                    className="flex flex-col gap-2.5 border-t border-zinc-900 pt-4"
                  >
                    <label className="text-zinc-500 text-[10px] font-mono uppercase tracking-wider">Fallback Security Override Passkey</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full p-3 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-xl text-white text-center focus:outline-none font-mono tracking-widest text-base placeholder-zinc-700"
                    />
                    <button
                      type="submit"
                      disabled={passwordLoading || !loginPassword}
                      className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 disabled:opacity-30 transition-all font-mono font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
                    >
                      {passwordLoading ? "Verifying String..." : "Verify Passkey"}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              <button 
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                }} 
                className="text-[10px] text-zinc-500 hover:text-zinc-400 font-mono tracking-wide underline text-center mt-2 cursor-pointer bg-transparent border-0 outline-none"
              >
                No Admin Profile Mapped? Register Node Here
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveRegisteredUser} className="flex flex-col gap-3">
              <input
                type="text" placeholder="Operator Name" required value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-lg text-xs text-white focus:outline-none"
              />
              <input
                type="email" placeholder="Operator Contact Email" required value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-lg text-xs text-white focus:outline-none"
              />
              <input
                type="password" placeholder="System Security Passkey" required value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-lg text-xs text-white focus:outline-none"
              />
              <input
                type="password" placeholder="Confirm Security Passkey" required value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                className="w-full p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-lg text-xs text-white focus:outline-none"
              />
              
              {/* 1. Fingerprint Scanning Biometric Section */}
              <div className="flex gap-2 items-center">
                <input
                  type="number" min="1" max="127" placeholder="Slot ID (1-127)" required value={regFingerId}
                  onChange={(e) => setRegFingerId(e.target.value)}
                  className="flex-1 p-2.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-lg text-xs text-white focus:outline-none"
                />
                <button
                  type="button" 
                  disabled={scanLoading || !regFingerId}
                  onClick={handleScanRegistrationFinger}
                  className="px-3 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 disabled:opacity-40 rounded-lg text-[10px] font-mono uppercase font-bold tracking-wider text-zinc-300 transition-colors cursor-pointer"
                >
                  {scanLoading ? "Scanning..." : isFingerScanned ? "Finger ✓" : "Scan Finger"}
                </button>
              </div>

              {/* 2. Face Recognition Biometric Vector Section */}
              <div className="flex flex-col gap-2 mt-1 border-t border-zinc-900 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">Face Recognition Node:</span>
                  <button
                    type="button"
                    onClick={startRegistrationFaceTracking}
                    disabled={isRegFaceActive}
                    className={`px-3 py-1.5 font-mono text-[10px] uppercase rounded-lg border tracking-wider transition-all ${
                      isFaceScanned 
                        ? "bg-emerald-950/40 text-emerald-400 border-emerald-900" 
                        : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800"
                    }`}
                  >
                    {isRegFaceActive ? "Capturing..." : isFaceScanned ? "Face Scanned ✓" : "Capture Face Matrix"}
                  </button>
                </div>

                {isRegFaceActive && (
                  <div className="flex flex-col gap-2 items-center mt-1">
                    <p className="text-[9px] font-mono text-amber-500 animate-pulse text-center">{faceStatus}</p>
                    <div className="relative w-full aspect-video bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        onPlay={handleRegistrationFaceVideoPlay}
                        className="w-full h-full object-cover transform -scale-x-100"
                      />
                      <canvas
                        ref={canvasRef}
                        className="absolute top-0 left-0 w-full h-full pointer-events-none transform -scale-x-100"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-white text-black hover:bg-zinc-200 transition-colors rounded-xl font-mono font-bold text-xs uppercase tracking-wider mt-3 cursor-pointer"
              >
                Provision Identity Node
              </button>

              <button 
                type="button" 
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                  if (faceIntervalRef.current) clearInterval(faceIntervalRef.current);
                  if (videoRef.current && videoRef.current.srcObject) {
                    (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
                  }
                  setIsRegFaceActive(false);
                }} 
                className="text-[10px] text-zinc-500 hover:text-zinc-400 font-mono tracking-wide underline text-center mt-2 cursor-pointer bg-transparent border-0 outline-none"
              >
                Abort & Return to Identity Terminal
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW RENDER: UNLOCKED ENVIRONMENT LAYOUT
  // ==========================================
  return (
    <div 
      onDoubleClick={handleWakeGesture} 
      className="h-[100dvh] w-screen bg-black select-none relative overflow-hidden overscroll-none fixed inset-0"
    >
      <div className="absolute top-8 inset-x-0 mx-auto z-50 max-w-xl flex items-center justify-between drop-shadow-[0_2px_8px_rgba(0,0,0,1)] bg-zinc-950/40 backdrop-blur-md border border-zinc-900/80 px-5 py-3 rounded-2xl pointer-events-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-sm font-bold text-zinc-400">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col gap-0.5">
            <h2 className="text-sm font-bold tracking-wide text-zinc-100 font-sans">
              {user.name}
            </h2>
            <span className="text-[9px] font-mono tracking-[0.15em] text-zinc-500 uppercase">
              Context: {user.role || "Operator"}
            </span>
          </div>
        </div>
        
        <button 
          onClick={() => setUser(null)}
          className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-[10px] font-mono tracking-wider text-zinc-400 hover:text-red-400 transition-all active:scale-95 cursor-pointer"
        >
          LOCK ENGINE
        </button>
      </div>

      {sleeping && (
        <div className="fixed inset-0 bg-black z-50 cursor-none transition-opacity duration-1000 pointer-events-auto" />
      )}

      <motion.div 
        className="absolute inset-0 z-0 w-full h-full"
        animate={{
          y: viewState === 'dashboard' ? "-100%" : "0%",
          scale: viewState === 'dashboard' ? 0.95 : 1,
          opacity: viewState === 'dashboard' ? 0.2 : 1
        }}
        transition={transitionConfig}
      >
        <SmartMirror />
        
        {viewState === 'mirror' && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-zinc-500 text-xs font-mono animate-bounce flex flex-col items-center pointer-events-none">
            <span>▲</span>
            <span>SWIPE UP FOR DASHBOARD</span>
          </div>
        )}
      </motion.div>

      <motion.div
        ref={dashboardContainerRef}
        onScroll={handleDashboardScroll}
        className="absolute inset-0 z-10 w-full h-full bg-black/40 backdrop-blur-md p-8 overflow-y-auto overscroll-contain"
        initial={{ y: "100%" }}
        animate={{
          y: viewState === 'dashboard' ? "0%" : "100%"
        }}
        transition={transitionConfig}
      >
        <div className="max-w-7xl mx-auto min-h-full flex flex-col justify-center pt-28 pb-16">
          
          <div 
            onClick={() => setViewState('mirror')}
            className="cursor-pointer mx-auto mb-4 text-zinc-500 hover:text-zinc-300 text-xs font-mono flex flex-col items-center py-2"
          >
            <span>▼ SWIPE DOWN TO RETURN</span>
          </div>

          <div className="mb-6 flex flex-col items-center text-center gap-1 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
            <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              Reflect AI
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-400">
              Intelligent Mirror Core Systems OS
            </p>
          </div>

          <div className="mb-6 flex justify-center items-center drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
            <AIOrb />
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 mt-4">
            <ClockCard />
            <WeatherCard />
            <HealthCard />
            <EnvironmentCard />
            
            <AttendanceCard 
              status={attendanceStatus}
              setStatus={setAttendanceStatus}
              onOpenRegister={() => {
                setRegStep("form");
                setShowRegisterModal(true);
              }}
            />
            
            <NewsCard />
            <FaceStatusCard />
            <RelayCard />

            <GlassCard
              onClick={() => setViewState('mirror')}
              className="cursor-pointer group hover:border-zinc-500/30 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🪞</span>
                <h2 className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
                  System Mode
                </h2>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-light text-zinc-200 group-hover:text-white transition-colors">
                  Return To Mirror
                </p>
                <p className="text-xs text-zinc-500 font-sans">
                  Active Operator session: {user.name}
                </p>
              </div>
            </GlassCard>
          </div>

          <div className="mt-12 flex flex-col items-center justify-center min-h-[60px] relative">
            <AnimatePresence>
              {showScrollTopBtn ? (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  onClick={scrollToTop}
                  className="px-6 py-3 bg-zinc-900/90 border border-zinc-800 text-zinc-200 rounded-full font-mono text-xs flex items-center gap-2 hover:bg-zinc-800 transition-colors shadow-lg active:scale-95 cursor-pointer"
                >
                  <span>▲</span> SCROLL TO TOP
                </motion.button>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setViewState('mirror')}
                  className="cursor-pointer text-zinc-600 hover:text-zinc-400 text-xs font-mono flex flex-col items-center py-2"
                >
                  <span>🪞 MIRROR ENGAGED</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </motion.div>

      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overscroll-none">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 min-h-[280px] flex flex-col justify-center shadow-2xl">
            
            {regStep === "form" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-200">New Registration</h3>
                  <p className="text-xs text-zinc-500">Enter student details first.</p>
                </div>

                <form onSubmit={handleRegisterFlow} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Student Name</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={studentRegName}
                      onChange={(e) => setStudentRegName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">USN / ID Reference</label>
                    <input
                      type="text"
                      required
                      placeholder="1XX22XX000"
                      value={studentRegUsn}
                      onChange={(e) => setStudentRegUsn(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-600 rounded-lg p-2 text-sm text-white focus:outline-none placeholder-zinc-600"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRegisterModal(false)}
                      className="flex-1 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-lg py-2 text-xs transition hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-white text-black font-semibold rounded-lg py-2 text-xs transition hover:bg-zinc-200 cursor-pointer"
                    >
                      Next: Scan Card
                    </button>
                  </div>
                </form>
              </div>
            )}

            {regStep === "scanning" && (
              <div className="text-center space-y-4 py-6">
                <div className="relative mx-auto w-16 h-16 flex items-center justify-center bg-zinc-900 rounded-full border border-zinc-800">
                  <span className="text-3xl animate-pulse">📇</span>
                  <span className="absolute inset-0 rounded-full border border-blue-500 animate-ping opacity-70" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-medium text-white tracking-wide uppercase font-mono text-blue-400">
                    Waiting for Card Tap...
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-[240px] mx-auto">
                    Please place the physical RFID tag onto your card reader device now.
                  </p>
                </div>
              </div>
            )}

            {regStep === "success" && (
              <div className="text-center space-y-4 py-6 animate-fadeIn">
                <div className="mx-auto w-16 h-16 flex items-center justify-center bg-emerald-950/50 border border-emerald-500 rounded-full text-emerald-400 text-3xl">
                  ✓
                </div>
                <div className="space-y-1">
                  <h4 className="text-md font-semibold text-emerald-400">
                    Registration Successful!
                  </h4>
                  <p className="text-xs text-zinc-300 font-medium">
                    {studentRegName}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    UID Assigned: {scannedUid}
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}