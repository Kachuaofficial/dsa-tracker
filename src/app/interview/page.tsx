"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, Play, Timer, Target as TargetIcon, CheckCircle2, RefreshCw } from "lucide-react";
import { useTrackerApp } from "@/lib/tracker-client";
import { TrackerLoadingScreen, TrackerSignedOutPrompt } from "@/components/tracker/tracker-shell";

export default function InterviewModePage() {
  const tracker = useTrackerApp();
  
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45 * 60); // 45 minutes
  const [activeProblemId, setActiveProblemId] = useState<number | null>(null);
  const [scratchpad, setScratchpad] = useState("");

  const pendingProblems = tracker.state?.problems.filter(p => p.status === "To-Do") || [];
  
  // Auto-pick a problem from "To-Do" that matches a random target, or just the first available
  const autoPickProblem = () => {
    if (pendingProblems.length === 0) return null;
    const randomIdx = Math.floor(Math.random() * pendingProblems.length);
    return pendingProblems[randomIdx];
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const activeProblem = tracker.state?.problems.find(p => p.id === activeProblemId);

  if (!tracker.isLoaded) return <TrackerLoadingScreen timedOut={tracker.clerkLoadTimedOut} />;
  if (!tracker.isSignedIn) return <TrackerSignedOutPrompt />;

  const startInterview = () => {
    if (!activeProblemId) {
      const picked = autoPickProblem();
      if (picked) setActiveProblemId(picked.id);
    }
    setScratchpad("");
    setTimeLeft(45 * 60);
    setIsActive(true);
  };

  const finishInterview = () => {
    if (activeProblemId && scratchpad.trim()) {
      // Pre-fill the problem's note with the scratchpad contents if a scratchpad was used
      const existingNote = tracker.state.problems.find(p => p.id === activeProblemId)?.note || "";
      const newNote = existingNote ? `${existingNote}\n\n### Interview Scratchpad\n${scratchpad}` : `### Interview Scratchpad\n${scratchpad}`;
      tracker.updateProblemNote(activeProblemId, newNote);
      tracker.toggleProblemStatus(activeProblemId); // Mark it as done
    }
    setIsActive(false);
    setActiveProblemId(null);
  };

  if (isActive && activeProblem) {
    return (
      <main className="flex min-h-screen flex-col bg-[#020617] text-slate-200 selection:bg-cyan-500/30">
        {/* Immersive Header */}
        <header className="flex items-center justify-between border-b border-white/5 bg-[#02040f] px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 animate-pulse">
              <Timer className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">{activeProblem.name}</h1>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{activeProblem.topic} • {activeProblem.difficulty}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <span className={`text-4xl font-mono font-bold tracking-tighter ${timeLeft < 300 ? "text-rose-500" : "text-white"}`}>
              {formatTime(timeLeft)}
            </span>
            <button
              onClick={finishInterview}
              className="rounded-xl bg-cyan-400 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
            >
              Finish & Submit
            </button>
          </div>
        </header>

        {/* Scratchpad Area */}
        <section className="flex-1 p-6 flex flex-col max-w-5xl mx-auto w-full">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-widest">Markdown Scratchpad</h2>
            <span className="text-xs text-slate-500">Ctrl+S autosaves to problem notes upon completion</span>
          </div>
          <textarea
            value={scratchpad}
            onChange={(e) => setScratchpad(e.target.value)}
            placeholder="Write your approach, pseudo-code, and space/time complexity here..."
            className="flex-1 w-full rounded-[24px] border border-white/10 bg-white/[0.02] p-6 text-sm leading-relaxed text-slate-200 outline-none focus:border-cyan-400/30 focus:bg-white/[0.04] transition-all resize-none shadow-inner font-mono"
            autoFocus
          />
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] text-slate-200 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition group">
          <ChevronLeft className="h-4 w-4 transition group-hover:-translate-x-1" /> Back to Dashboard
        </Link>

        <section className="relative overflow-hidden rounded-[40px] border border-white/10 bg-[linear-gradient(135deg,rgba(15,23,42,0.6),rgba(2,6,23,0.8))] p-8 sm:p-12 shadow-2xl backdrop-blur-3xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.1),transparent_40%)]" />
          
          <div className="relative flex flex-col items-center text-center max-w-2xl mx-auto space-y-6">
            <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 p-4 shadow-[0_0_30px_rgba(34,211,238,0.15)]">
               <TargetIcon className="h-8 w-8 text-cyan-400" />
            </div>
            
            <h1 className="text-3xl font-bold text-white sm:text-5xl tracking-tight">Deep Work Mode</h1>
            <p className="text-lg text-slate-400 leading-relaxed">
              Simulate a strict 45-minute technical interview. We'll pick a pending problem, isolate you from distractions, and provide a markdown scratchpad.
            </p>

            <div className="w-full max-w-md mt-8 space-y-4">
              <label className="block text-left text-sm font-semibold uppercase tracking-wider text-slate-500">Select Target Problem</label>
              <select
                value={activeProblemId || ""}
                onChange={(e) => setActiveProblemId(Number(e.target.value))}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-4 text-sm text-white outline-none focus:border-cyan-400/50 appearance-none shadow-inner"
              >
                <option value="">Surprise me (Random pending problem)</option>
                {pendingProblems.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.difficulty})</option>
                ))}
              </select>

              <button
                onClick={startInterview}
                disabled={pendingProblems.length === 0}
                className="w-full flex items-center justify-center gap-3 rounded-2xl bg-cyan-400 px-6 py-4 text-base font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(34,211,238,0.2)] mt-4"
              >
                {pendingProblems.length === 0 ? "No pending problems left!" : (
                  <>
                    <Play className="h-5 w-5 fill-slate-950" /> Start 45-min Session
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        <section className="grid sm:grid-cols-3 gap-6">
           <div className="rounded-3xl border border-white/5 bg-slate-900/40 p-6 flex flex-col items-center text-center gap-4">
             <Timer className="h-6 w-6 text-rose-400" />
             <h3 className="font-bold text-white">Strict Timing</h3>
             <p className="text-sm text-slate-400">Forces you to approach problems exactly as you would in a live 45-minute interview.</p>
           </div>
           <div className="rounded-3xl border border-white/5 bg-slate-900/40 p-6 flex flex-col items-center text-center gap-4">
             <CheckCircle2 className="h-6 w-6 text-emerald-400" />
             <h3 className="font-bold text-white">Auto-submit</h3>
             <p className="text-sm text-slate-400">Scratchpad notes are automatically saved to your problem, and it is marked 'Done'.</p>
           </div>
           <div className="rounded-3xl border border-white/5 bg-slate-900/40 p-6 flex flex-col items-center text-center gap-4">
             <RefreshCw className="h-6 w-6 text-blue-400" />
             <h3 className="font-bold text-white">Spaced Trigger</h3>
             <p className="text-sm text-slate-400">Successfully completed interview problems immediately enter your spaced revision cycle.</p>
           </div>
        </section>
      </div>
    </main>
  );
}
