"use client";

import { useEffect, useState } from "react";
import { Flame, Star, TrendingUp } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface EffortMeterProps {
  score: number;
  maxScore: number;
}

function getEffortLevel(score: number, maxScore: number) {
  const pct = (score / maxScore) * 100;
  if (pct >= 80) return { label: "Outstanding!", color: "bg-effort-max", textColor: "text-effort-max", icon: Star };
  if (pct >= 50) return { label: "Strong effort", color: "bg-effort-high", textColor: "text-effort-high", icon: TrendingUp };
  if (pct >= 25) return { label: "Building momentum", color: "bg-effort-mid", textColor: "text-effort-mid", icon: TrendingUp };
  return { label: "Getting started", color: "bg-effort-low", textColor: "text-effort-low", icon: Flame };
}

export function EffortMeter({ score, maxScore }: EffortMeterProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const pct = Math.min((displayScore / maxScore) * 100, 100);
  const level = getEffortLevel(displayScore, maxScore);

  // Animate score changes
  useEffect(() => {
    if (score !== displayScore) {
      const diff = score - displayScore;
      const step = diff > 0 ? 1 : -1;
      const timer = setInterval(() => {
        setDisplayScore((prev) => {
          const next = prev + step;
          if ((step > 0 && next >= score) || (step < 0 && next <= score)) {
            clearInterval(timer);
            return score;
          }
          return next;
        });
      }, 50);

      // Celebrate at milestones
      if (
        score >= maxScore * 0.25 && displayScore < maxScore * 0.25 ||
        score >= maxScore * 0.5 && displayScore < maxScore * 0.5 ||
        score >= maxScore * 0.8 && displayScore < maxScore * 0.8
      ) {
        setIsCelebrating(true);
        setTimeout(() => setIsCelebrating(false), 600);
      }

      return () => clearInterval(timer);
    }
  }, [score, displayScore, maxScore]);

  const LevelIcon = level.icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-muted/30 border border-border/20 cursor-default ${
            isCelebrating ? "animate-celebrate" : ""
          }`}
        >
          <LevelIcon className={`w-3.5 h-3.5 ${level.textColor}`} />
          {/* Progress Bar */}
          <div className="w-16 h-1.5 rounded-full bg-muted/50 overflow-hidden">
            <div
              className={`h-full rounded-full ${level.color} transition-all duration-500 ease-out`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className={`text-[10px] font-mono font-medium ${level.textColor}`}>
            {displayScore}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        <p className="font-medium">{level.label}</p>
        <p className="text-muted-foreground">
          Effort Score: {displayScore}/{maxScore}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
