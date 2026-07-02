"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/lib/config";

// Defined explicit linear steps for the hardware enrollment process
type RegStep = "setup" | "scan1_ready" | "scan1_loading" | "lift_finger" | "scan2_ready" | "scan2_loading" | "final_save" | "completed";

export default function FingerprintRegister() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [fingerId, setFingerId] = useState("");

  // Step state machine workflow management
  const [currentStep, setCurrentStep] = useState<RegStep>("setup");
  const [logMessage, setLogMessage] = useState("Provide subject metadata parameters to initialize.");

  // Execute Phase 1: First Biometric Scan Capture
  const handleFirstScan = async () => {
    if (!fingerId) {
      alert("Please assign a valid target Hardware Slot ID (1-127).");
      return;
    }

    setCurrentStep("scan1_loading");
    setLogMessage("Communicating with serial matrix... Place finger on glass.");

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      const data = await res.json();

      if (data.success) {
        setLogMessage("First pattern captured successfully. PLEASE LIFT YOUR FINGER.");
        setCurrentStep("lift_finger");
      } else {
        setLogMessage(`Capture Phase 1 Error: ${data.error || "Sensor timeout."}`);
        setCurrentStep("setup");
      }
    } catch (err) {
      console.error(err);
      setLogMessage("Hardware bridge interface connection exception.");
      setCurrentStep("setup");
    }
  };

  // Execute Phase 2: Second Biometric Scan Verification
  const handleSecondScan = async () => {
    setCurrentStep("scan2_loading");
    setLogMessage("Validating second matrix sweep... Press same finger firmly.");

    try {
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerId: parseInt(fingerId) }),
      });
      const data = await res.json();

      if (data.success) {
        setLogMessage("Templates matched and generated! Vector ready to be saved.");
        setCurrentStep("final_save");
      } else {
        setLogMessage(`Capture Phase 2 Error: ${data.error || "Verification mismatch."}`);
        setCurrentStep("lift_finger"); // Force back to lift step to recalibrate position
      }
    } catch (err) {
      console.error(err);
      setLogMessage("Hardware validation channel dropped connection.");
      setCurrentStep("lift_finger");
    }
  };

  // Final Action: Link the database record profile with the assigned slot ID
  const saveUserProfile = async () => {
    if (!name) {
      alert("Name property mapping parameter is required.");
      return;
    }

    try {
      setLogMessage("Committing biometric reference block metadata to DB...");
      const res = await fetch(`${API_BASE_URL}/api/fingerprint/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          role,
          fingerId,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setLogMessage("Profile mapping synchronized successfully.");
        setCurrentStep("completed");
        alert("Registration Complete!");
      } else {
        setLogMessage(`DB Link Error: ${data.error || "Transaction rolled back."}`);
      }
    } catch (err) {
      console.error(err);
      setLogMessage("Network transaction exception occurred.");
    }
  };

  const resetEnrollmentFlow = () => {
    setCurrentStep("setup");
    setLogMessage("Flow reset. Sensor interface ready.");
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 font-mono">
      <div className="w-[440px] bg-zinc-950 border border-zinc-800 rounded-2xl p-8 flex flex-col gap-6 relative shadow-2xl">
        
        {/* Futuristic Status Header Border */}
        <div className={`absolute top-0 left-0 right-0 h-[2px] transition-colors duration-300 ${
          currentStep === "lift_finger" ? "bg-amber-500 shadow-[0_0_10px_#f59e0b]" :
          currentStep === "final_save" ? "bg-blue-500 shadow-[0_0_10px_#3b82f6]" :
          currentStep === "completed" ? "bg-emerald-500 shadow-[0_0_10px_#10b981]" : "bg-zinc-800"
        }`} />

        <div className="text-center">
          <h1 className="text-xl font-bold tracking-widest text-zinc-100">BIOMETRIC ENROLLMENT</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">Dual-Scan Hardware Registration Protocol</p>
        </div>

        {/* INTERACTIVE HUD HARDWARE INTERFACE DISPLAY CONTAINER */}
        <div className={`border rounded-xl p-6 flex flex-col items-center justify-center min-h-[170px] text-center transition-all duration-300 ${
          currentStep === "lift_finger" ? "bg-amber-950/20 border-amber-800/60" :
          currentStep === "final_save" ? "bg-blue-950/20 border-blue-800/60" :
          currentStep === "completed" ? "bg-emerald-950/20 border-emerald-800/60" : "bg-zinc-900/40 border-zinc-800"
        }`}>
          
          {/* Active Graphic Visual Prompt */}
          <div className="text-4xl mb-3">
            {currentStep === "setup" && "📋"}
            {currentStep === "scan1_ready" && "👇"}
            {currentStep === "scan1_loading" && "⏳"}
            {currentStep === "lift_finger" && "🖐️"}
            {currentStep === "scan2_ready" && "🔄"}
            {currentStep === "scan2_loading" && "⏳"}
            {currentStep === "final_save" && "💾"}
            {currentStep === "completed" && "✅"}
          </div>

          {/* Dynamic Instructions text */}
          <div className="space-y-1">
            <h3 className={`text-xs font-bold tracking-widest uppercase ${
              currentStep === "lift_finger" ? "text-amber-400 animate-pulse" :
              currentStep === "final_save" ? "text-blue-400" :
              currentStep === "completed" ? "text-emerald-400" : "text-zinc-400"
            }`}>
              {currentStep === "setup" && "Input User Information"}
              {currentStep === "scan1_loading" && "Scanning Matrix Wave 1..."}
              {currentStep === "lift_finger" && "✋ REMOVE YOUR FINGER!"}
              {currentStep === "scan2_ready" && "👉 PLACE FINGER AGAIN"}
              {currentStep === "scan2_loading" && "Verifying Secondary Match..."}
              {currentStep === "final_save" && "Match Confirmed!"}
              {currentStep === "completed" && "Enrollment finalized"}
            </h3>
            <p className="text-[11px] text-zinc-500 px-4 mt-1 leading-relaxed">
              {currentStep === "setup" && "Fill parameters below to wake scanner hardware pipeline logs."}
              {currentStep === "lift_finger" && "Lift finger from the sensor glass completely to reset the hardware array."}
              {currentStep === "scan2_ready" && "Place the exact same finger back onto the scan lens for confirmation verification."}
              {currentStep === "final_save" && "Matrix structures check out. Ready to lock fingerprint profile configuration."}
              {currentStep === "completed" && "All records synced. Ready to receive next subject payload."}
            </p>
          </div>
        </div>

        {/* USER PROFILE PARAMETER DATA BLOCKS */}
        <div className="flex flex-col gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Subject Account Name</label>
            <input
              placeholder="Enter full name"
              value={name}
              disabled={currentStep !== "setup" && currentStep !== "final_save"}
              onChange={(e) => {
                setName(e.target.value);
                if(currentStep === "setup" && e.target.value && fingerId) setCurrentStep("scan1_ready");
              }}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-40 tracking-wide"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Hardware Slot ID</label>
              <input
                type="number"
                placeholder="1 - 127"
                value={fingerId}
                disabled={currentStep !== "setup"}
                onChange={(e) => {
                  setFingerId(e.target.value);
                  if(currentStep === "setup" && name && e.target.value) setCurrentStep("scan1_ready");
                }}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-40"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">System Node Role</label>
              <input
                placeholder="Admin / User"
                value={role}
                disabled={currentStep !== "setup" && currentStep !== "final_save"}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-40"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">Email Routing Vector</label>
            <input
              placeholder="user@domain.com"
              value={email}
              disabled={currentStep !== "setup" && currentStep !== "final_save"}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white outline-none focus:border-zinc-700 disabled:opacity-40"
            />
          </div>
        </div>

        {/* CONSOLE STATUS LOGGER COMPONENT */}
        <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-lg text-[9px] text-zinc-500 tracking-tight text-center truncate select-none">
          SYS_LOG // {logMessage}
        </div>

        {/* WORKFLOW CONTROLLERS */}
        <div className="flex flex-col gap-2">
          {/* STEP 1 CONTROLLER */}
          {(currentStep === "setup" || currentStep === "scan1_ready" || currentStep === "scan1_loading") && (
            <button
              onClick={handleFirstScan}
              disabled={currentStep !== "scan1_ready"}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 text-white disabled:text-zinc-600 p-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all border border-blue-500/10"
            >
              {currentStep === "scan1_loading" ? "Processing Capture..." : "Scan Finger (Phase 1)"}
            </button>
          )}

          {/* TRANSITION LIFT INTERMEDIARY CONTROLLER */}
          {currentStep === "lift_finger" && (
            <button
              onClick={() => setCurrentStep("scan2_ready")}
              className="w-full bg-amber-500 hover:bg-amber-400 text-black p-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse"
            >
              I Lifted My Finger 👍
            </button>
          )}

          {/* STEP 2 CONTROLLER */}
          {(currentStep === "scan2_ready" || currentStep === "scan2_loading") && (
            <button
              onClick={handleSecondScan}
              disabled={currentStep === "scan2_loading"}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl font-bold text-xs uppercase tracking-widest border border-indigo-500/10"
            >
              {currentStep === "scan2_loading" ? "Analyzing Match..." : "Keep Finger Again (Phase 2)"}
            </button>
          )}

          {/* STEP 3 FINAL SAVE CONTROLLER */}
          {currentStep === "final_save" && (
            <button
              onClick={saveUserProfile}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-xl font-bold text-xs uppercase tracking-widest border border-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            >
              Save Profile Vector
            </button>
          )}

          {/* COMPLETED RESET CONTROLLER */}
          {currentStep === "completed" && (
            <button
              onClick={resetEnrollmentFlow}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white p-3 rounded-xl font-bold text-xs uppercase tracking-widest"
            >
              Register New Subject
            </button>
          )}

          {/* BACK OUT BUTTON */}
          {currentStep !== "setup" && currentStep !== "completed" && (
            <button
              onClick={resetEnrollmentFlow}
              className="text-[10px] text-zinc-500 hover:text-zinc-300 underline uppercase tracking-widest mt-1 transition-colors mx-auto"
            >
              Cancel and Abort Flow
            </button>
          )}
        </div>

      </div>
    </div>
  );
}