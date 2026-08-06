"use client";

import { useState, useRef, useCallback } from "react";
import {
  Upload,
  Camera,
  CheckCircle2,
  XCircle,
  Loader2,
  ImageIcon,
  Notebook,
  Pencil,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GateKeeperProps {
  sessionId: string;
  topic: string;
  isVerified: boolean;
  onVerified: () => void;
}

type VerificationState =
  | "idle"
  | "uploading"
  | "analyzing"
  | "verified"
  | "rejected";

export function GateKeeper({
  sessionId,
  topic,
  isVerified,
  onVerified,
}: GateKeeperProps) {
  const [state, setState] = useState<VerificationState>(
    isVerified ? "verified" : "idle"
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setFeedbackMessage("Please upload an image file (JPG, PNG, etc.)");
        setState("rejected");
        return;
      }

      // Show preview
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setState("uploading");

      // Create form data and send to server action
      const formData = new FormData();
      formData.append("image", file);
      formData.append("sessionId", sessionId);

      try {
        setState("analyzing");

        const response = await fetch("/api/verify", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (result.isGenuineAttempt) {
          setState("verified");
          setFeedbackMessage(result.feedbackMessage);
          // Small delay for the animation
          setTimeout(() => {
            onVerified();
          }, 1200);
        } else {
          setState("rejected");
          setFeedbackMessage(
            result.feedbackMessage ||
              "We couldn't detect a genuine attempt. Try showing more of your work!"
          );
        }
      } catch {
        setState("rejected");
        setFeedbackMessage(
          "Something went wrong during verification. Please try again."
        );
      }
    },
    [sessionId, onVerified]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const resetState = () => {
    setState("idle");
    setPreviewUrl(null);
    setFeedbackMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex flex-col h-full p-5 notebook-bg">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-gate-accent/20 flex items-center justify-center">
            <Notebook className="w-4 h-4 text-gate-accent" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Show Your Work</h2>
            <p className="text-[10px] text-muted-foreground">
              Step 1 of 2 — The Gate
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mt-3">
          Take a photo of your notebook showing your attempt at solving{" "}
          <span className="text-foreground font-medium">{topic}</span>. It
          doesn&apos;t need to be correct — just genuine.
        </p>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center gap-2 mb-6">
        <Badge
          variant={state === "idle" ? "default" : "secondary"}
          className="text-[10px] gap-1"
        >
          <Pencil className="w-2.5 h-2.5" />
          1. Attempt in notebook
        </Badge>
        <div className="w-4 h-px bg-border/50" />
        <Badge
          variant={
            state === "uploading" || state === "analyzing"
              ? "default"
              : "secondary"
          }
          className="text-[10px] gap-1"
        >
          <Camera className="w-2.5 h-2.5" />
          2. Upload photo
        </Badge>
        <div className="w-4 h-px bg-border/50" />
        <Badge
          variant={state === "verified" ? "default" : "secondary"}
          className="text-[10px] gap-1"
        >
          <Sparkles className="w-2.5 h-2.5" />
          3. Get guided
        </Badge>
      </div>

      {/* Upload Area */}
      {state !== "verified" && (
        <Card
          className={`flex-1 border-2 border-dashed transition-all duration-300 cursor-pointer group ${
            isDragging
              ? "border-primary bg-primary/5 scale-[1.01]"
              : state === "rejected"
              ? "border-destructive/50 bg-destructive/5"
              : "border-border/50 hover:border-primary/50 hover:bg-primary/3"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() =>
            state === "idle" || state === "rejected"
              ? fileInputRef.current?.click()
              : undefined
          }
        >
          <CardContent className="flex flex-col items-center justify-center h-full p-6 min-h-[300px]">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileInput}
              id="notebook-upload"
            />

            {/* Idle State */}
            {state === "idle" && !previewUrl && (
              <div className="text-center animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <p className="text-sm font-medium mb-1">
                  Drop your notebook photo here
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  or click to browse · JPG, PNG, HEIC
                </p>
                <div className="flex gap-2 justify-center">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs gap-1.5"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Upload Photo
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs gap-1.5"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Take Photo
                  </Button>
                </div>
              </div>
            )}

            {/* Preview + Analyzing */}
            {previewUrl && state !== "idle" && (
              <div className="w-full animate-scale-in">
                <div className="relative rounded-xl overflow-hidden mb-4 border border-border/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Your notebook attempt"
                    className={`w-full max-h-[250px] object-contain bg-black/20 ${
                      state === "analyzing" ? "opacity-70" : ""
                    }`}
                  />
                  {state === "analyzing" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                      <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
                      <p className="text-xs text-white/90 font-medium">
                        Analyzing your work...
                      </p>
                      <p className="text-[10px] text-white/60 mt-1">
                        Checking for genuine effort
                      </p>
                    </div>
                  )}
                  {state !== "analyzing" && state !== "uploading" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        resetState();
                      }}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70 transition-colors"
                    >
                      <X className="w-3.5 h-3.5 text-white" />
                    </button>
                  )}
                </div>

                {state === "uploading" && (
                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Uploading...
                  </div>
                )}
              </div>
            )}

            {/* Rejected Feedback */}
            {state === "rejected" && (
              <div className="text-center mt-3 animate-slide-up">
                <div className="flex items-center justify-center gap-2 text-destructive mb-2">
                  <XCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    Not quite — try again!
                  </span>
                </div>
                <p className="text-xs text-muted-foreground max-w-[280px] mx-auto mb-3">
                  {feedbackMessage}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    resetState();
                  }}
                >
                  Upload a different photo
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Verified State */}
      {state === "verified" && (
        <Card className="flex-1 border-effort-max/30 bg-effort-max/5 animate-scale-in">
          <CardContent className="flex flex-col items-center justify-center h-full p-6 min-h-[300px]">
            <div className="w-16 h-16 rounded-2xl bg-effort-max/20 flex items-center justify-center mb-4 animate-celebrate">
              <CheckCircle2 className="w-8 h-8 text-effort-max" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Great effort! ⭐</h3>
            <p className="text-sm text-muted-foreground text-center max-w-[280px] mb-2">
              {feedbackMessage || "Your genuine attempt has been verified."}
            </p>
            <p className="text-xs text-effort-max font-medium">
              The Socratic Guide is now unlocked →
            </p>
            {previewUrl && (
              <div className="mt-4 rounded-lg overflow-hidden border border-border/20 opacity-60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Verified notebook attempt"
                  className="w-32 h-24 object-cover"
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Encouragement Banner */}
      {(state === "idle" || state === "rejected") && (
        <div className="mt-4 p-3 rounded-lg bg-muted/30 border border-border/20">
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            💡 <strong>Tip:</strong> Even a few lines of thinking counts! Write
            down what you know, what confuses you, or sketch a rough diagram.
            The goal is to start thinking before getting help.
          </p>
        </div>
      )}
    </div>
  );
}
