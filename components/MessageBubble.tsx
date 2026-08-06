"use client";

import { BookOpen, User } from "lucide-react";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  isLatest: boolean;
}

export function MessageBubble({ role, content, isLatest }: MessageBubbleProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={`flex items-start gap-3 ${
        isAssistant ? "" : "flex-row-reverse"
      } ${isLatest ? "animate-slide-up" : ""}`}
    >
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
          isAssistant
            ? "bg-primary/20"
            : "bg-chart-2/20"
        }`}
      >
        {isAssistant ? (
          <BookOpen className="w-3.5 h-3.5 text-primary" />
        ) : (
          <User className="w-3.5 h-3.5 text-chart-2" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isAssistant
            ? "bg-muted/30 border border-border/20 rounded-tl-md no-select"
            : "bg-primary/15 border border-primary/20 rounded-tr-md"
        }`}
        onCopy={
          isAssistant
            ? (e) => {
                e.preventDefault();
              }
            : undefined
        }
        onContextMenu={
          isAssistant
            ? (e) => {
                e.preventDefault();
              }
            : undefined
        }
      >
        {/* Render content with basic markdown-like formatting */}
        <div className="whitespace-pre-wrap break-words">
          {content.split("\n").map((line, i) => {
            // Bold
            let formattedLine: React.ReactNode = line;

            // Simple bold detection: **text**
            const boldRegex = /\*\*(.*?)\*\*/g;
            const parts = line.split(boldRegex);
            if (parts.length > 1) {
              formattedLine = parts.map((part, j) =>
                j % 2 === 1 ? (
                  <strong key={j} className="font-semibold">
                    {part}
                  </strong>
                ) : (
                  <span key={j}>{part}</span>
                )
              );
            }

            // Detect code backticks: `code`
            if (typeof formattedLine === "string") {
              const codeRegex = /`(.*?)`/g;
              const codeParts = (formattedLine as string).split(codeRegex);
              if (codeParts.length > 1) {
                formattedLine = codeParts.map((part, j) =>
                  j % 2 === 1 ? (
                    <code
                      key={j}
                      className="px-1 py-0.5 rounded bg-background/50 text-xs font-mono text-primary"
                    >
                      {part}
                    </code>
                  ) : (
                    <span key={j}>{part}</span>
                  )
                );
              }
            }

            return (
              <span key={i}>
                {formattedLine}
                {i < content.split("\n").length - 1 && <br />}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
