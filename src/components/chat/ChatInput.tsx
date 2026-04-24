import { Paperclip, Mic, Send } from "lucide-react";
import { KeyboardEvent } from "react";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  loading?: boolean;
}

export default function ChatInput({ value, onChange, onSend, loading }: ChatInputProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div className="rounded-2xl bg-white/95 p-3 shadow-[0_25px_60px_-20px_rgba(15,23,42,0.45)] ring-1 ring-primary/10 backdrop-blur">
      <div className="flex items-end gap-3">
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-primary/40 hover:text-primary"
          aria-label="Attach a file"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Type your legal question..."
          className="min-h-[44px] flex-1 resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-inner focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/20"
        />

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-primary/40 hover:text-primary"
          aria-label="Voice input"
        >
          <Mic className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onSend}
          disabled={loading}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </div>
    </div>
  );
}
