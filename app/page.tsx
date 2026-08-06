"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Brain,
  Lightbulb,
  Sparkles,
  ArrowRight,
  Shield,
  TrendingUp,
  Notebook,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const features = [
  {
    icon: Shield,
    title: "No Thinking, No Help",
    description:
      "Upload a photo of your notebook attempt before accessing the AI tutor. Genuine effort unlocks guidance.",
    gradient: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-400",
  },
  {
    icon: Brain,
    title: "Socratic Guide",
    description:
      "AI that asks the right questions instead of giving answers. Hints progress from gentle nudges to guided walkthroughs.",
    gradient: "from-blue-500/20 to-indigo-500/20",
    iconColor: "text-blue-400",
  },
  {
    icon: TrendingUp,
    title: "Effort Tracker",
    description:
      "A gamified meter that rewards persistence, curiosity, and self-correction — not just correct answers.",
    gradient: "from-emerald-500/20 to-teal-500/20",
    iconColor: "text-emerald-400",
  },
  {
    icon: Notebook,
    title: "Notebook First",
    description:
      "Bridges physical and digital learning. Write first, then get guided. Technology as a guide, not a shortcut.",
    gradient: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400",
  },
];

export default function Home() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleStartSession = () => {
    setIsCreating(true);
    // For now, generate a simple session ID and navigate
    const sessionId = crypto.randomUUID().slice(0, 8);
    router.push(`/session/${sessionId}?topic=${encodeURIComponent(topic || "General Problem Solving")}`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* ===== Hero Section ===== */}
      <header className="relative flex flex-col items-center justify-center px-6 pt-20 pb-16 overflow-hidden">
        {/* Background Gradient Orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-chart-2/10 rounded-full blur-[100px] -z-10" />

        {/* Logo / Title */}
        <div className="flex items-center gap-3 mb-6 animate-slide-up">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-amber-400 animate-float" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="gradient-text">GTS</span>
            </h1>
            <p className="text-xs text-muted-foreground tracking-widest uppercase">
              Guided Thinking System
            </p>
          </div>
        </div>

        {/* Hero Copy */}
        <div
          className="text-center max-w-2xl mx-auto animate-slide-up"
          style={{ animationDelay: "0.1s" }}
        >
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight mb-4">
            No thinking,{" "}
            <span className="gradient-text">no help.</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Show your work first. Then unlock an AI tutor that guides you with
            questions, not answers — rewarding persistence over perfection.
          </p>
        </div>

        {/* Session Creator */}
        <div
          className="mt-10 w-full max-w-md animate-slide-up"
          style={{ animationDelay: "0.2s" }}
        >
          <Card className="glass border-border/50">
            <CardContent className="p-6">
              <label
                htmlFor="topic-input"
                className="text-sm font-medium text-muted-foreground mb-2 block"
              >
                What are you working on?
              </label>
              <div className="flex gap-3">
                <Input
                  id="topic-input"
                  placeholder="e.g., Binary Search, Quadratic Equations..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleStartSession()}
                  className="flex-1 bg-background/50 border-border/50 placeholder:text-muted-foreground/50"
                />
                <Button
                  id="start-session-btn"
                  onClick={handleStartSession}
                  disabled={isCreating}
                  className="gap-2 bg-gradient-to-r from-primary to-chart-2 hover:opacity-90 transition-opacity text-white font-medium px-6"
                >
                  {isCreating ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Start
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground/60 mt-3 flex items-center gap-1.5">
                <Lightbulb className="w-3 h-3" />
                You&apos;ll need to show your notebook attempt before getting help.
              </p>
            </CardContent>
          </Card>
        </div>
      </header>

      {/* ===== Features Grid ===== */}
      <section className="px-6 py-16 flex-1">
        <div className="max-w-5xl mx-auto">
          <h3
            className="text-center text-sm font-medium text-muted-foreground uppercase tracking-widest mb-10 animate-slide-up"
            style={{ animationDelay: "0.3s" }}
          >
            How it works
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature, i) => (
              <Card
                key={feature.title}
                className="glass border-border/30 hover:border-border/60 transition-all duration-300 group hover:-translate-y-1 animate-slide-up"
                style={{ animationDelay: `${0.35 + i * 0.08}s` }}
              >
                <CardContent className="p-5">
                  <div
                    className={`w-10 h-10 rounded-lg bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
                  </div>
                  <h4 className="font-semibold text-sm mb-2">
                    {feature.title}
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="px-6 py-6 border-t border-border/30">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <p className="text-xs text-muted-foreground/50">
            © 2026 Guided Thinking System
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground/50">
            <Sparkles className="w-3 h-3" />
            Powered by Gemini 2.5 Pro
          </div>
        </div>
      </footer>
    </div>
  );
}
