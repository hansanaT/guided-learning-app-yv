"use client";

import { Lock, BookOpen } from "lucide-react";

export function LockedOverlay() {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center animate-fade-in">
      {/* Frosted glass background */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-md" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-8">
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-2xl bg-muted/30 border border-border/30 flex items-center justify-center animate-lock-pulse">
            <Lock className="w-8 h-8 text-muted-foreground/60" />
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-gate-accent/20 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-gate-accent" />
          </div>
        </div>

        <h3 className="text-lg font-semibold mb-2 text-foreground/80">
          Show Your Work First
        </h3>
        <p className="text-sm text-muted-foreground max-w-[280px] leading-relaxed mb-4">
          Upload a photo of your notebook attempt to unlock the Socratic Guide.
          No thinking, no help.
        </p>

        {/* Decorative dots pattern */}
        <div className="flex items-center gap-1 mt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-muted-foreground/20"
              style={{
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
