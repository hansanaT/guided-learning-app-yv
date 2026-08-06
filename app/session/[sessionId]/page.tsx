"use client";

import { useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { GateKeeper } from "@/components/GateKeeper";
import { ChatInterface } from "@/components/ChatInterface";
import { EffortMeter } from "@/components/EffortMeter";
import { LockedOverlay } from "@/components/LockedOverlay";

export default function SessionPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = params.sessionId as string;
  const topic = searchParams.get("topic") || "General Problem Solving";

  const [isVerified, setIsVerified] = useState(false);
  const [effortScore, setEffortScore] = useState(0);
  const [maxEffort] = useState(50);

  const handleVerified = useCallback(() => {
    setIsVerified(true);
  }, []);

  const handleEffortUpdate = useCallback((delta: number) => {
    setEffortScore((prev) => Math.max(0, Math.min(prev + delta, 100)));
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* ===== Top Bar ===== */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border/30 glass-strong flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </Link>
          <div className="w-px h-5 bg-border/50" />
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight">{topic}</h1>
              <p className="text-[10px] text-muted-foreground font-mono">
                Session {sessionId.slice(0, 8)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <EffortMeter score={effortScore} maxScore={maxEffort} />
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground/50">
            <Sparkles className="w-3 h-3" />
            GTS
          </div>
        </div>
      </header>

      {/* ===== Split-Screen Main Content ===== */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left Panel — The Gate */}
        <div className="w-full lg:w-[440px] xl:w-[480px] flex-shrink-0 border-r border-border/30 overflow-y-auto custom-scrollbar">
          <GateKeeper
            sessionId={sessionId}
            topic={topic}
            isVerified={isVerified}
            onVerified={handleVerified}
          />
        </div>

        {/* Right Panel — Chat Interface */}
        <div className="hidden lg:flex flex-1 flex-col relative">
          {!isVerified && <LockedOverlay />}
          <ChatInterface
            sessionId={sessionId}
            topic={topic}
            isUnlocked={isVerified}
            onEffortUpdate={handleEffortUpdate}
          />
        </div>
      </main>

      {/* ===== Mobile: Show chat as fullscreen overlay when verified ===== */}
      {isVerified && (
        <div className="lg:hidden fixed inset-0 z-40 bg-background flex flex-col">
          <header className="flex items-center justify-between px-4 py-3 border-b border-border/30 glass-strong flex-shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsVerified(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-semibold">Socratic Guide</h2>
            </div>
            <EffortMeter score={effortScore} maxScore={maxEffort} />
          </header>
          <div className="flex-1 overflow-hidden">
            <ChatInterface
              sessionId={sessionId}
              topic={topic}
              isUnlocked={true}
              onEffortUpdate={handleEffortUpdate}
            />
          </div>
        </div>
      )}
    </div>
  );
}
