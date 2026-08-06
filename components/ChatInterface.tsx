"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import {
  Send,
  Loader2,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageBubble } from "@/components/MessageBubble";

interface ChatInterfaceProps {
  sessionId: string;
  topic: string;
  isUnlocked: boolean;
  onEffortUpdate: (delta: number) => void;
}

export function ChatInterface({
  sessionId,
  topic,
  isUnlocked,
  onEffortUpdate,
}: ChatInterfaceProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [inputValue, setInputValue] = useState("");

  const {
    messages,
    sendMessage,
    status,
    error,
  } = useChat({
    id: sessionId,
  });

  // Parse effort data from the hidden comment block in assistant messages
  const processedEffortRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (status !== "ready") return;

    // Check the latest assistant message for effort data
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg || lastMsg.role !== "assistant") return;
    if (processedEffortRef.current.has(lastMsg.id)) return;

    const text = getMessageText(lastMsg);
    const effortMatch = text.match(/<!--EFFORT:(.*?)-->/);
    if (effortMatch) {
      try {
        const effortData = JSON.parse(effortMatch[1]);
        if (typeof effortData.delta === "number") {
          onEffortUpdate(effortData.delta);
        }
      } catch {
        // Malformed effort data — ignore
      }
      processedEffortRef.current.add(lastMsg.id);
    }
  }, [messages, status, onEffortUpdate]);

  const isStreaming = status === "streaming" || status === "submitted";

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const text = inputValue.trim();
      if (!text || isStreaming) return;

      setInputValue("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
      await sendMessage(
        { text },
        {
          body: { sessionId, topic },
        }
      );
    },
    [inputValue, isStreaming, sendMessage, sessionId, topic]
  );

  // Handle Ctrl/Cmd + Enter to submit
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  // Anti-copy measures on the chat container
  const handleCopy = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  // Extract text content from UIMessage parts (raw, including effort comment)
  const getMessageText = (message: UIMessage): string => {
    return message.parts
      .filter(
        (part): part is { type: "text"; text: string } => part.type === "text"
      )
      .map((part) => part.text)
      .join("");
  };

  // Strip the hidden effort comment for display purposes
  const getDisplayText = (message: UIMessage): string => {
    return getMessageText(message)
      .replace(/<!--EFFORT:.*?-->/g, "")
      .trimEnd();
  };

  if (!isUnlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center opacity-30">
        <BookOpen className="w-12 h-12 mb-4 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Upload your notebook attempt to unlock the Socratic Guide
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-fade-in">
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-border/20 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-effort-max animate-pulse" />
          <span className="text-xs font-medium">Socratic Guide</span>
          <span className="text-[10px] text-muted-foreground">
            — Hints, not answers
          </span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div
          ref={scrollRef}
          className="p-4 space-y-4"
          onCopy={handleCopy}
          onContextMenu={handleContextMenu}
        >
          {/* Welcome Message */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center animate-slide-up">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-chart-2/20 flex items-center justify-center mb-4">
                <BookOpen className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-base font-semibold mb-1">
                Welcome to your guided session
              </h3>
              <p className="text-xs text-muted-foreground max-w-[300px] leading-relaxed mb-6">
                I&apos;m your Socratic Guide. I&apos;ll help you think through{" "}
                <span className="text-foreground font-medium">{topic}</span>{" "}
                with questions and hints — never direct answers.
              </p>
              <div className="space-y-2 text-left">
                {[
                  "What concept are you stuck on?",
                  "Walk me through what you've tried so far.",
                  "What part of the problem confuses you most?",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInputValue(prompt)}
                    className="block w-full text-left px-3 py-2 rounded-lg border border-border/30 text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all"
                  >
                    &quot;{prompt}&quot;
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message List */}
          {messages.map((message, i) => (
            <MessageBubble
              key={message.id}
              role={message.role as "user" | "assistant"}
              content={getDisplayText(message)}
              isLatest={i === messages.length - 1}
            />
          ))}

          {/* Typing Indicator */}
          {isStreaming &&
            messages.length > 0 &&
            (() => {
              const lastMsg = messages[messages.length - 1];
              const lastText = getDisplayText(lastMsg);
              if (lastMsg.role === "assistant" && lastText.length === 0) {
                return (
                  <div className="flex items-start gap-3 animate-fade-in">
                    <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="px-3 py-2 rounded-xl bg-muted/30 border border-border/20">
                      <div className="flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing-dot-1" />
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing-dot-2" />
                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing-dot-3" />
                      </div>
                    </div>
                  </div>
                );
              }
              return null;
            })()}

          {/* Error State */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive animate-slide-up">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <p>Connection error. Please try sending your message again.</p>
            </div>
          )}
        </div>
      </div>

      {/* Anti-copy Reminder */}
      <div className="px-4 py-1.5 border-t border-border/10 flex-shrink-0">
        <p className="text-[10px] text-muted-foreground/40 text-center">
          ✍️ Write solutions in your notebook — copy-paste is disabled for your
          learning benefit
        </p>
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border/30 flex-shrink-0">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              id="chat-input"
              placeholder="Describe what you've tried or what confuses you..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isStreaming}
              rows={1}
              className="resize-none min-h-[40px] max-h-[120px] text-sm bg-muted/30 border-border/30 placeholder:text-muted-foreground/40 pr-2"
              style={{
                height: "auto",
                minHeight: "40px",
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height =
                  Math.min(target.scrollHeight, 120) + "px";
              }}
            />
          </div>
          <Button
            id="send-message-btn"
            type="submit"
            size="icon"
            disabled={isStreaming || !inputValue.trim()}
            className="h-10 w-10 bg-primary hover:bg-primary/90 text-primary-foreground flex-shrink-0"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground/30 mt-1.5">
          ⌘/Ctrl + Enter to send
        </p>
      </form>
    </div>
  );
}
