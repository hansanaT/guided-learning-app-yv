import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Session — GTS",
  description: "Guided Thinking Session — show your work and unlock AI tutoring.",
};

export default function SessionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col h-screen overflow-hidden">{children}</div>
  );
}
