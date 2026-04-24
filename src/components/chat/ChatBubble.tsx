import ScalesIcon from "@/components/ScalesIcon";
import { User } from "lucide-react";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content?: string;
  timestamp?: Date;
  isLoading?: boolean;
}

const formatTime = (date?: Date) => {
  if (!date) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function ChatBubble({ role, content, timestamp, isLoading }: ChatBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex w-full items-end gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-light text-white shadow-lg">
          <ScalesIcon className="h-5 w-5" />
        </div>
      )}

      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm shadow-lg ring-1 ring-black/5 transition-all animate-fade-up ${
          isUser
            ? "bg-primary text-white"
            : "bg-white/95 text-slate-900"
        }`}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary/70 animate-bounce" />
            <div className="h-2 w-2 rounded-full bg-primary/60 animate-bounce [animation-delay:120ms]" />
            <div className="h-2 w-2 rounded-full bg-primary/50 animate-bounce [animation-delay:240ms]" />
            <span className="sr-only">AI is typing</span>
          </div>
        ) : (
          <p className="leading-relaxed whitespace-pre-wrap">{content}</p>
        )}
        {!isLoading && (
          <div className={`mt-2 text-[11px] ${isUser ? "text-white/70" : "text-slate-500"}`}>
            {formatTime(timestamp)}
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
